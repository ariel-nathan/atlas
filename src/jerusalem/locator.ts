import type {Plan, Point, Road} from './types.ts'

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
type Grid={columns:Map<number,Map<number,Shape[]>>,large:Shape[]}
const detail:Record<Layer,number>={green:0,plaza:1,buildings:2,wall:0,minor:1,street:0,avenue:0,walk:1,steps:1}
type View={x:number,z:number,span:number,yaw:number}

function roadLayer({kind,width}:Road):Layer{
  if(kind==='city_wall')return 'wall'
  if(kind==='steps')return 'steps'
  if(['footway','path','cycleway','bridleway'].includes(kind))return 'walk'
  if(['service','track'].includes(kind))return 'minor'
  if(['primary','secondary','trunk','motorway'].includes(kind)||width>=10)return 'avenue'
  return width<3&&kind!=='pedestrian'?'minor':'street'
}

function trace(points:Point[]){
  // The SVG holds decimetres. Integer path data keeps the strings short.
  let path=''
  for(let i=0;i<points.length;i++){
    path+=(i?'L':'M')+Math.round(points[i][0]*10)+' '+Math.round(points[i][1]*10)
  }
  return path
}

// Plans are immutable snapshots. Keep the cells and the last set of paths
// across panel openings, without retaining a retired date or any UI nodes.
const indexes=new WeakMap<Plan,ReturnType<typeof buildIndex>>()
function indexPlan(plan:Plan){
  let index=indexes.get(plan)
  if(!index){index=buildIndex(plan);indexes.set(plan,index)}
  return index
}

function buildIndex(plan:Plan){
  // Keep the fine detail in separate grids so regional views never walk
  // through all the buildings and small paths under the viewport.
  const grids=new Map<Layer,Grid>()
  for(const layer of Object.keys(paint) as Layer[])grids.set(layer,{columns:new Map(),large:[]})
  function add(shape:Shape,layer:Layer){
    const points=shape.points
    let west=Infinity,north=Infinity,east=-Infinity,south=-Infinity
    for(let k=0;k<points.length;k++){
      const x=points[k][0],z=points[k][1]
      west=Math.min(west,x);east=Math.max(east,x)
      north=Math.min(north,z);south=Math.max(south,z)
    }
    if(points.length<2||!Number.isFinite(west+north+east+south))return
    const {columns,large}=grids.get(layer)!
    const x0=Math.floor(west/CELL),x1=Math.floor(east/CELL)
    const z0=Math.floor(north/CELL),z1=Math.floor(south/CELL)
    // An unusually long crossing road should not occupy thousands of bins.
    if((x1-x0+1)*(z1-z0+1)>64){large.push(shape);return}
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
  const greens=new Set(['park','garden','recreation_ground','forest','grass','orchard','meadow',
    'vineyard','flowerbed','wood','scrub','grassland','heath'])
  const roads=plan.roads.length,areas=roads+plan.areas.length,total=areas+plan.buildings.length
  let cursor=0
  function advance(end:number){
    for(;cursor<end;cursor++){
      if(cursor<roads){
        const road=plan.roads[cursor]
        add(road,roadLayer(road))
      }else if(cursor<areas){
        const area=plan.areas[cursor-roads]
        if(greens.has(area.kind))add(area,'green')
        else if(area.kind==='plaza')add(area,'plaza')
      }else add(plan.buildings[cursor-areas],'buildings')
    }
  }

  // Small reconstructions are immediately drawable. The modern survey gets
  // short turns so interaction and scene rendering can proceed during indexing.
  if(total<=1024)advance(total)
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
    const deadline=performance.now()+2,stop=Math.min(total,cursor+8192)
    do advance(Math.min(cursor+128,stop))
    while(cursor<stop&&performance.now()<deadline)
    if(cursor<total){schedule();return}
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
    if(cursor<total)return
    const level=span<=1000 ? 2 : historical||span<=2200 ? 1 : 0
    const dx=span/2+25,dz=span*HEIGHT/(2*WIDTH)+25
    const x0=Math.floor((x-dx)/CELL),x1=Math.floor((x+dx)/CELL)
    const z0=Math.floor((z-dz)/CELL),z1=Math.floor((z+dz)/CELL)
    const key=[level,x0,x1,z0,z1].join('/')
    if(previous===key)return cached
    const result=new Map<Layer,string>()
    for(const [layer,{columns,large}] of grids){
      if(detail[layer]>level)continue
      const visible=new Set(large)
      for(let i=x0;i<=x1;i++){
        const column=columns.get(i)
        if(!column)continue
        for(let j=z0;j<=z1;j++)for(const shape of column.get(j)??[])visible.add(shape)
      }
      let path=''
      for(const shape of visible){
        path+=trace(shape.points)
        if('fill' in paint[layer]){
          path+='Z'
          for(const hole of shape.holes??[])if(hole.length>=3)path+=trace(hole)+'Z'
        }
      }
      result.set(layer,path)
    }
    previous=key
    cached=result
    return result
  }
  return {paths,subscribe,unsubscribe,get ready(){return cursor===total}}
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
 * Reuse the same Plan when reopening, and a new one when changing geometry. */
export function createLocator(plan:Plan,navigate:(x:number,z:number)=>void,{historical=false}:{historical?:boolean}={}){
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
    index.subscribe(ready)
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
