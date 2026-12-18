import {SURVEY_RADIUS, surveySource} from './map.ts'
import type {Plan, Point} from './types.ts'

const WIDTH=300, HEIGHT=160, CELL=200, INTERVAL=200
const ink='#101e23', ivory='#f5efdd', gold='#ffda88'
const paint={
  green:{fill:'#29463e'}, plaza:{fill:'#625744'},
  buildings:{fill:'#384344',stroke:'#54605c','stroke-width':.55,'fill-rule':'evenodd'},
  wall:{stroke:'#b89773','stroke-width':4.3,'stroke-linecap':'butt'},
  minor:{stroke:'#a0aba5','stroke-width':1.15},
  street:{stroke:'#cdcbb9','stroke-width':2.0},
  avenue:{stroke:ivory,'stroke-width':3.8},
  walk:{stroke:'#cbc9b6','stroke-width':1.15},
  steps:{stroke:ivory,'stroke-width':2.4,'stroke-dasharray':'0.85 1.8','stroke-linecap':'butt'},
}
type Layer=keyof typeof paint
type Shape={points:Point[],holes?:Point[][]}
type Source=Plan|ArrayBuffer
type Feature=Shape|number // A decoded shape or a byte offset into JLM1.
type Grid={columns:Map<number,Map<number,Shape[]>>,large:Feature[],packed?:ReturnType<typeof packedGrid>}
type SurveySource=ReturnType<typeof surveySource>
type Reader=ReturnType<SurveySource['open']>
const detail:Record<Layer,number>={green:0,plaza:1,buildings:2,wall:0,minor:1,street:0,avenue:0,walk:1,steps:1}
type View={x:number,z:number,span:number,yaw:number}

function roadLayer(kind:string,width:number):Layer{
  if(kind==='city_wall')return 'wall'
  if(kind==='steps')return 'steps'
  if(['footway','path','cycleway','bridleway'].includes(kind))return 'walk'
  if(['service','track'].includes(kind))return 'minor'
  if(['primary','secondary','trunk','motorway'].includes(kind)||width>=10)return 'avenue'
  return width<3&&kind!=='pedestrian'?'minor':'street'
}

const greens=new Set(['park','garden','recreation_ground','forest','grass','orchard','meadow',
  'vineyard','flowerbed','wood','scrub','grassland','heath'])
function areaLayer(kind:string){
  return greens.has(kind)?'green':kind==='plaza'?'plaza':undefined
}

function trace(shape:Feature,layer:Layer,reader?:Reader){
  // Both sources use the same integer decimetres, including negative half steps.
  let path=''
  function emit(x:number,z:number,i:number){
    path+=(i?'L':'M')+Math.round(x*10)+' '+Math.round(z*10)
  }
  function line(points:Point[]){
    for(let i=0;i<points.length;i++)emit(points[i][0],points[i][1],i)
  }
  const polygon='fill' in paint[layer]
  if(typeof shape==='number'){
    const section=layer==='buildings'?'buildings':polygon?'areas':'roads'
    const cursor=reader!
    const {count,holes}=cursor.record(section,shape)
    cursor.points(count,emit)
    if(polygon)path+='Z'
    for(let i=0;i<holes;i++){cursor.points(cursor.hole(),emit);path+='Z'}
  }else{
    line(shape.points)
    if(polygon){
      path+='Z'
      for(const hole of shape.holes??[])if(hole.length>=3){line(hole);path+='Z'}
    }
  }
  return path
}

// Plans are immutable snapshots. Keep the cells and the last set of paths
// across panel openings, without retaining a retired date or any UI nodes.
const indexes=new WeakMap<Source,ReturnType<typeof buildIndex>>()
function indexPlan(plan:Source){
  let index=indexes.get(plan)
  if(!index){index=buildIndex(plan);indexes.set(plan,index)}
  return index
}

// JLM1 coordinates are validated to ±8 km. One pair of head/tail indices
// per cell is enough to link its records in file order. This avoids thousands
// of independent JS arrays and preserves SVG order even across cell borders.
function packedGrid(){
  const radius=Math.ceil(SURVEY_RADIUS/CELL),side=2*radius+1
  const heads=new Uint32Array(side*side),tails=new Uint32Array(side*side)
  let links=new Uint32Array(1024),next=2 // [file offset, next link], 0 = end
  function add(x:number,z:number,offset:number){
    if(next===links.length){
      const grown=new Uint32Array(next*2)
      grown.set(links)
      links=grown
    }
    const cell=(x+radius)*side+z+radius
    if(tails[cell])links[tails[cell]+1]=next
    else heads[cell]=next
    links[next]=offset
    tails[cell]=next
    next+=2
  }
  function collect(x:number,z:number,visible:Set<Feature>){
    if(Math.abs(x)>radius||Math.abs(z)>radius)return
    const cell=(x+radius)*side+z+radius
    for(let p=heads[cell];p;p=links[p+1])visible.add(links[p])
  }
  return {add,collect}
}

function buildIndex(plan:Source){
  // Keep the fine detail in separate grids so regional views never walk
  // through all the buildings and small paths under the viewport.
  const grids=new Map<Layer,Grid>()
  for(const layer of Object.keys(paint) as Layer[]){
    const packed=plan instanceof ArrayBuffer?packedGrid():undefined
    grids.set(layer,{columns:new Map(),large:[],packed})
  }
  let west=0,north=0,east=0,south=0
  function include(x:number,z:number,i:number){
    if(i===0){west=east=x;north=south=z;return}
    west=Math.min(west,x);east=Math.max(east,x)
    north=Math.min(north,z);south=Math.max(south,z)
  }
  function place(shape:Feature,layer:Layer){
    const {columns,large,packed}=grids.get(layer)!
    const x0=Math.floor(west/CELL),x1=Math.floor(east/CELL)
    const z0=Math.floor(north/CELL),z1=Math.floor(south/CELL)
    // An unusually long crossing road should not occupy thousands of bins.
    if((x1-x0+1)*(z1-z0+1)>64){large.push(shape);return}
    if(typeof shape==='number'){
      for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++)packed!.add(i,j,shape)
      return
    }
    for(let i=x0;i<=x1;i++){
      let column=columns.get(i)
      if(!column){column=new Map();columns.set(i,column)}
      for(let j=z0;j<=z1;j++){
        const bucket=column.get(j)
        if(bucket)bucket.push(shape)
        else column.set(j,[shape])
      }
    }
  }
  function add(shape:Shape,layer:Layer){
    const points=shape.points
    for(let i=0;i<points.length;i++)include(points[i][0],points[i][1],i)
    if(points.length>=2&&Number.isFinite(west+north+east+south))place(shape,layer)
  }

  let source:SurveySource|undefined
  let reader:Reader|undefined
  let cursor=0,failed=false
  function scanPlan(plan:Plan,deadline:number){
    const roads=plan.roads.length,areas=roads+plan.areas.length,total=areas+plan.buildings.length
    const stop=Math.min(total,cursor+8192)
    do{
      const end=Math.min(cursor+128,stop)
      for(;cursor<end;cursor++){
        if(cursor<roads){
          const road=plan.roads[cursor]
          add(road,roadLayer(road.kind,road.width))
        }else if(cursor<areas){
          const area=plan.areas[cursor-roads],layer=areaLayer(area.kind)
          if(layer)add(area,layer)
        }else add(plan.buildings[cursor-areas],'buildings')
      }
    }while(cursor<stop&&performance.now()<deadline)
    return cursor===total
  }

  // The phone already has the survey bytes for the city worker. Index just
  // the offsets, never a second full plan. The three sections are disjoint
  // by layer, so file order preserves exactly the decoded plan's draw order.
  function skip(){}
  function scanBytes(bytes:ArrayBuffer,deadline:number){
    if(!reader){
      source??=surveySource(bytes)
      for(let i=0;i<8;i++){
        if(source.verify(32768)){reader=source.open();break}
        if(performance.now()>=deadline)return false
      }
      if(!reader)return false
    }
    const {buildings,roads,areas}=reader.counts,total=buildings+roads+areas
    const stop=Math.min(total,cursor+4096)
    do{
      const end=Math.min(cursor+128,stop)
      for(;cursor<end;cursor++){
        const section=cursor<buildings?'buildings':cursor<buildings+roads?'roads':'areas'
        const {offset,kind,size,count,holes}=reader.record(section)
        reader.points(count,include)
        for(let i=0;i<holes;i++)reader.points(reader.hole(),skip)
        const layer=section==='buildings'?'buildings':section==='roads'?roadLayer(kind,size):areaLayer(kind)
        if(layer)place(offset,layer)
      }
    }while(cursor<stop&&performance.now()<deadline)
    if(cursor<total)return false
    reader.finish()
    return true
  }

  // Small reconstructions are immediately drawable. The modern survey gets
  // short turns so interaction and scene rendering can proceed during indexing.
  let complete=!(plan instanceof ArrayBuffer)&&plan.roads.length+plan.areas.length+plan.buildings.length<=1024&&
    scanPlan(plan,Infinity)
  const waiting=new Set<()=>void>()
  const {scheduler}=globalThis as {scheduler?:{postTask?(fn:()=>void):Promise<void>}}
  let scheduled=false
  function schedule(){
    scheduled=true
    if(scheduler?.postTask)void scheduler.postTask(batch)
    else setTimeout(batch,1)
  }
  function batch(){
    scheduled=false
    if(!waiting.size)return
    const deadline=performance.now()+2
    if(plan instanceof ArrayBuffer){
      try{complete=scanBytes(plan,deadline)}
      catch{
        failed=true
        grids.clear()
      }
    }else complete=scanPlan(plan,deadline)
    if(!complete&&!failed){schedule();return}
    for(const ready of waiting)ready()
    waiting.clear()
  }
  function subscribe(ready:()=>void){
    waiting.add(ready)
    if(!scheduled)schedule()
  }
  function unsubscribe(ready:()=>void){waiting.delete(ready)}

  let previous='',cached=new Map<Layer,string>()
  function paths({x,z,span}:View,historical:boolean){
    if(!complete)return
    const level=span<=1000 ? 2 : historical||span<=2200 ? 1 : 0
    const dx=span/2+25,dz=span*HEIGHT/(2*WIDTH)+25
    const x0=Math.floor((x-dx)/CELL),x1=Math.floor((x+dx)/CELL)
    const z0=Math.floor((z-dz)/CELL),z1=Math.floor((z+dz)/CELL)
    const key=[level,x0,x1,z0,z1].join('/')
    if(previous===key)return cached
    const result=new Map<Layer,string>()
    for(const [layer,{columns,large,packed}] of grids){
      if(detail[layer]>level)continue
      const visible=new Set(large)
      for(let i=x0;i<=x1;i++){
        if(packed){
          for(let j=z0;j<=z1;j++)packed.collect(i,j,visible)
          continue
        }
        const column=columns.get(i)
        if(!column)continue
        for(let j=z0;j<=z1;j++)for(const shape of column.get(j)??[])visible.add(shape)
      }
      // Store one string per layer, not a chain retaining every coordinate.
      const pieces:string[]=[]
      for(const shape of visible)pieces.push(trace(shape,layer,reader))
      result.set(layer,pieces.join(''))
    }
    previous=key
    cached=result
    return result
  }
  return {paths,subscribe,unsubscribe,get ready(){return complete},get failed(){return failed}}
}

function svg<K extends keyof SVGElementTagNameMap>(parent:Element,tag:K,attrs:Record<string,string|number>){
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [name,value] of Object.entries(attrs))el.setAttribute(name,String(value))
  parent.append(el)
  return el
}

function ruler(span:number){
  return [1000,500,200,100,50].find(m=>m<=span*.22)??50
}

/** Mount in the Jerusalem sidebar and feed the camera target in tangent
 * metres. Positive yaw places the eye east of south, looking west of north.
 * Reuse the same Plan or immutable JLM1 buffer when reopening. Keep the
 * buffer attached for the lifetime of the locator. */
export function createLocator(plan:Plan|ArrayBuffer,navigate:(x:number,z:number)=>void,{historical=false}:{historical?:boolean}={}){
  let index:ReturnType<typeof indexPlan>|undefined=indexPlan(plan)
  const name=historical?'Jerusalem reconstruction map':'Jerusalem street map'
  const element=document.createElement('div')
  element.className='jerusalem-locator'
  const style=document.createElement('style')
  style.textContent=`
    .jerusalem-locator{position:relative;width:100%;min-width:0;container-type:inline-size;background:${ink};
      border-radius:9px;overflow:hidden;box-shadow:inset 0 0 0 1px #fcf5e329;pointer-events:auto}
    .jerusalem-locator>button{display:block;width:100%;height:auto;border:0;padding:0;margin:0;
      background:transparent;border-radius:inherit;cursor:crosshair;touch-action:manipulation}
    .jerusalem-locator>button>svg{display:block;width:100%;height:auto;overflow:hidden}
    .jerusalem-locator>button:focus-visible,.jerusalem-locator>a:focus-visible{
      outline:2px solid ${gold};outline-offset:-2px}
    .jerusalem-locator>button:focus-visible::after{content:'← ↑ ↓ →   Move';position:absolute;left:2px;top:2px;
      background:${ink}ed;color:${ivory};padding:5px 9px;font-size:11px;border-radius:7px 0 6px 0}
    @container (max-width:260px){.jerusalem-locator>a>span{display:none}}`
  const button=document.createElement('button')
  button.type='button'
  button.disabled=true
  button.title='Select a point or use the arrow keys to move. Enter moves forward.'
  button.setAttribute('aria-label',name)
  button.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown ArrowLeft ArrowRight')
  let credit:HTMLElement
  if(historical){
    credit=document.createElement('span')
    credit.textContent='Historical reconstruction'
  }else{
    const link=document.createElement('a')
    link.href='https://www.openstreetmap.org/copyright'
    link.target='_blank'
    link.rel='noopener noreferrer'
    link.setAttribute('aria-label','© OpenStreetMap contributors')
    link.textContent='© OpenStreetMap'
    const who=document.createElement('span')
    who.textContent=' contributors'
    link.append(who)
    credit=link
  }
  credit.style.cssText=`position:absolute;bottom:0;right:0;margin:0;padding:5px 8px;line-height:14px;
    max-width:70%;border-top-left-radius:6px;font-size:11px;color:${ivory};background:${ink}ed`
  if(historical)credit.style.pointerEvents='none'
  element.append(style,button,credit)
  const map=svg(button,'svg',{viewBox:`0 0 ${WIDTH} ${HEIGHT}`,'aria-hidden':'true',focusable:'false'})
  const world=svg(map,'g',{fill:'none','stroke-linecap':'round','stroke-linejoin':'round'})
  const layers=new Map<Layer,SVGPathElement>()
  for(const layer of Object.keys(paint) as Layer[]){
    layers.set(layer,svg(world,'path',{'vector-effect':'non-scaling-stroke',...paint[layer]}))
  }
  const marks=svg(map,'g',{fill:ivory,stroke:ink,'stroke-width':3,'stroke-linejoin':'round',
    'font-family':'Inter,system-ui,sans-serif','font-size':11,'font-weight':600,'paint-order':'stroke'})
  svg(marks,'text',{x:281,y:18,'text-anchor':'middle'}).textContent='N'
  svg(marks,'path',{d:'M281 22L286 36L281 33L276 36Z'})
  const bar=svg(marks,'g',{transform:'translate(12 148)'})
  const label=svg(bar,'text',{x:0,y:-8})
  const halo=svg(bar,'path',{fill:'none','stroke-width':4})
  const line=svg(bar,'path',{fill:'none',stroke:ivory,'stroke-width':1.5})
  const marker=svg(map,'g',{fill:gold,stroke:ink,'stroke-width':2,'stroke-linejoin':'round'})
  svg(marker,'path',{d:'M0 0L-15 -21Q0 -31 15 -21Z','fill-opacity':.2,stroke:'none'})
  svg(marker,'path',{d:'M0 -17L7 -2L0 -5L-7 -2Z'})
  svg(marker,'circle',{r:5})

  let shown:View|undefined,pending:View|undefined,timer:ReturnType<typeof setTimeout>|undefined
  let next=0,disposed=false
  let displayed:Map<Layer,string>|undefined
  function streets(view:View){
    const geometry=index?.paths(view,historical)
    if(!geometry||geometry===displayed)return
    for(const [layer,path] of layers)path.setAttribute('d',geometry.get(layer)??'')
    displayed=geometry
  }
  function draw(view:View){
    const {x,z,span,yaw}=view
    if(x!==shown?.x||z!==shown.z||span!==shown.span){
      streets(view)
      world.setAttribute('transform',`translate(150 80) scale(${WIDTH/(span*10)}) translate(${-x*10} ${-z*10})`)
    }
    const angle=-yaw*180/Math.PI
    marker.setAttribute('transform',`translate(150 80) rotate(${angle})`)
    const m=ruler(span)
    if(span!==shown?.span){
      const weight=Math.max(historical ? .8 : 0,(250/span)**.36)
      for(const [layer,path] of layers){
        const style=paint[layer]
        if('stroke-width' in style)path.setAttribute('stroke-width',String(Math.max(.5,style['stroke-width']*weight)))
      }
      const n=m*WIDTH/span
      const d=`M0 -5V0H${n}V-5M${n/2} 0V-3`
      halo.setAttribute('d',d)
      line.setAttribute('d',d)
      label.textContent=m===1000?'1 km':m+' m'
    }
    const heading=['north','northeast','east','southeast','south','southwest','west','northwest'][(Math.round(angle/45)%8+8)%8]
    button.setAttribute('aria-label',`${name}, north up. Facing ${heading}. Arrow keys move ${m/5} metres. Enter moves forward.`)
    button.disabled=false
    shown=view
  }

  // Keep the last pose even if the host stops sending frames mid-interval.
  function flush(){
    timer=undefined
    if(!pending||disposed)return
    const now=performance.now()
    if(now<next){timer=setTimeout(flush,Math.ceil(next-now));return}
    next=now+INTERVAL
    draw(pending)
    pending=undefined
  }
  function update(x:number,z:number,range:number,yaw:number){
    if(disposed||![x,z,range,yaw].every(Number.isFinite))return
    const span=Math.max(250,Math.min(5000,2*range))
    if(shown&&x===shown.x&&z===shown.z&&span===shown.span&&yaw===shown.yaw){pending=undefined;return}
    pending={x,z,span,yaw}
    if(timer===undefined)flush()
  }
  function click(e:MouseEvent){
    if(!shown)return
    const {x,z,span,yaw}=shown
    if(e.detail===0){
      const step=ruler(span)/5
      navigate(x-step*Math.sin(yaw),z-step*Math.cos(yaw))
      return
    }
    const box=map.getBoundingClientRect()
    if(!box.width||!box.height)return
    const u=(e.clientX-box.left)/box.width,v=(e.clientY-box.top)/box.height
    if(u>=0&&u<=1&&v>=0&&v<=1)navigate(x+(u-.5)*span,z+(v-.5)*span*HEIGHT/WIDTH)
  }
  function keydown(e:KeyboardEvent){
    if(!shown||e.metaKey||e.ctrlKey||e.altKey)return
    if(e.key===' '||e.key==='Enter'){e.stopPropagation();return}
    const offsets:Record<string,Point>={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}
    const offset=offsets[e.key]
    if(!offset)return
    e.preventDefault()
    e.stopPropagation()
    const step=ruler(shown.span)/5
    navigate(shown.x+offset[0]*step,shown.z+offset[1]*step)
  }
  let loading:HTMLElement|undefined
  function ready(){
    if(index?.failed&&loading){loading.textContent='Streets unavailable';return}
    loading?.remove()
    // Fill the already displayed pose without delaying a queued camera update.
    if(shown)streets(shown)
  }
  if(!index.ready){
    loading=document.createElement('span')
    loading.setAttribute('role','status')
    loading.textContent='Loading streets…'
    loading.style.cssText=`position:absolute;left:50%;top:20%;transform:translateX(-50%);
      color:${ivory};font-size:11px;pointer-events:none`
    element.append(loading)
    if(index.failed)ready()
    else index.subscribe(ready)
  }
  button.addEventListener('click',click)
  button.addEventListener('keydown',keydown)
  function dispose(){
    disposed=true
    clearTimeout(timer)
    pending=undefined
    button.removeEventListener('click',click)
    button.removeEventListener('keydown',keydown)
    index?.unsubscribe(ready)
    index=undefined
    displayed=undefined
    element.remove()
  }
  return {element,update,dispose}
}
