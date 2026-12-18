import type {Ground,Plan} from './types.ts'
import type {Footprint} from './registration.ts'
import {inside} from './registration.ts'
import {field,EXTENT} from './cover.ts'

export type Grove={items:Float32Array,observed:number,order?:import('./grove-layout.ts').GroveOrder}
const kind:Record<string,number>={
  garden:1,park:2,wood:3,forest:3,orchard:4,grove:4,meadow:5,scrub:6,grassland:5
}
const probability=[0,.18,.119,.23,.163,.005,.025]
function random(seed:number){
  let h=Math.imul(seed^(seed>>>16),0x7feb352d)
  h=Math.imul(h^(h>>>15),0x846ca68b)
  return ((h^(h>>>16))>>>0)*2.3283064365386963e-10
}

// A cultivated pose uses the 24-bit raster address followed by its 3-bit
// land class. The following range addresses a background clump and one of
// its ten possible members. Both passes emit codes in ascending order.
const width=4096,cell=EXTENT*2/width
const side=134,background=width*width*8
type Place=(x:number,z:number,type:number,seed:number,shrink:number,code:number)=>void

function cultivated(key:number,type:number,place:Place){
  const col=key%width,row=Math.floor(key/width)
  const dx=(col-width*.5)*cell,dz=(row-width*.5)*cell
  const r2=dx*dx+dz*dz
  const rate=probability[type]*(r2<1300**2?1:r2<2350**2?.54:r2<4000**2?.17:.045)
  const orchard=type===4
  if(orchard&&(col%2||row%2))return false
  if(random(key)>rate*(orchard?4:1))return false
  const jitter=orchard?.14:.81
  const x=dx+cell*(.5+(random(key+458)-.5)*jitter)
  const z=dz+cell*(.5+(random(key-1865)-.5)*jitter)
  place(x,z,type,key,1,key*8+type)
  return true
}

function clump(id:number){
  const i=id%side-side/2,j=Math.floor(id/side)-side/2
  const key=3303479+Math.imul(i+192*j,27457)
  const east=(i+random(key))*72,south=(j+random(key+1))*72
  const radial=Math.hypot(east,south)
  const near=Math.min(1,Math.max(0,(4740-radial)/2800))
  const wet=Math.min(1,Math.max(0,.57-(east+south*.22)/8700))
  if(random(key+2)>=near*(.36+wet*.49))return
  const size=3+Math.floor(random(key+3)*8)
  const spread=10+random(key+4)*24
  return {id,key,east,south,wet,size,spread}
}

function member(c:NonNullable<ReturnType<typeof clump>>,k:number,place:Place){
  const seed=c.key+17*k+8
  const x=c.east+c.spread*(random(seed)-random(seed+1))
  const z=c.south+c.spread*(random(seed+2)-random(seed+3))
  const tree=random(seed+6)<c.wet*.24
  place(x,z,tree?4:6,seed+7,tree?.72:.46+.54*random(seed+5),background+16*c.id+k)
}

function pose(out:number[]|Float32Array,at:number,ground:Ground,x:number,z:number,type:number,seed:number,shrink:number){
  const r=random(seed+3771)
  const varietal=type===4?0:type===6?4:type===3?(r<.3?3:r<.68?2:r<.79?1:0):r<.28?1:r<.5?2:r<.72?0:r<.94?3:4
  const yaw=random(seed-10427)*Math.PI*2
  const scale=(.68+random(seed+19253)*.63)*shrink*(type===3?1.13:1)
  out[at]=x;out[at+1]=ground(x,z)-.12;out[at+2]=z;out[at+3]=yaw
  out[at+4]=scale;out[at+5]=0;out[at+6]=0;out[at+7]=varietal
}

function invalid():never{throw Error('Invalid historical planting recipe')}

/** Replay accepted seeds on this date's terrain. Buildings, exclusion zones
 * and road margins were already tested by the writer. No raster is needed. */
export function replant(codes:Uint32Array,ground:Ground):Grove{
  if(!(codes instanceof Uint32Array)||codes.length>(width-2)**2+side*side*10)invalid()
  const items=new Float32Array(codes.length*8)
  let at=0,previous=-1,current:ReturnType<typeof clump>
  const place:Place=(x,z,type,seed,shrink)=>{
    pose(items,at,ground,x,z,type,seed,shrink)
    at+=8
  }
  for(let i=0;i<codes.length;i++){
    const code=codes[i]
    if(code<=previous)invalid()
    if(code<background){
      const key=code>>>3,type=code&7,col=key%width,row=Math.floor(key/width)
      if((previous>>3)===key||!col||col>=width-1||!row||row>=width-1||
        !type||type>6||!cultivated(key,type,place))invalid()
    }else{
      const id=(code-background)>>>4,k=code&15
      if(id>=side*side)invalid()
      if(id!==current?.id)current=clump(id)
      if(!current||k>=current.size)invalid()
      member(current,k,place)
    }
    previous=code
  }
  return {items,observed:0}
}

/** Retain individually mapped tree points. In areas mapped as vegetation
 * add deterministic clumps, with spacing reduced away from the detail area.
 * The fill is illustrative. Never use this output to count historical trees. */
export function planting(plan:Plan,sites:Footprint[],ground:Ground,historical=false,record?:number[]):Grove{
  if(historical&&record&&plan.trees.length)throw Error('Historical planting recipes cannot encode surveyed trees')
  const {grid,paint}=field(width)
  // In past scenes byte zero means unknown land. Keep a distinct byte for
  // places explicitly reserved by the author, including open ground.
  const cleared=historical?7:0
  const pixel=(v:number)=>Math.floor(v/cell+width/2)
  for(const area of plan.areas){
    const cover=kind[area.kind]
    if(cover)paint(area.points,cover)
  }
  for(const area of plan.areas){
    if(!kind[area.kind]&&(historical||area.kind!=='field'))paint(area.points,cleared)
  }
  for(const building of plan.buildings)paint(building.points,cleared)
  function clear(x:number,z:number,r:number){
    const i=pixel(x),j=pixel(z),a=Math.ceil(r/cell-.27)
    if(i<a||j<a||i>=width-a||j>=width-a)return
    const k=i+j*width
    for(let d=-a;d<=a;d++)grid.fill(cleared,k+d*width-a,k+d*width+a+1)
  }
  for(const road of plan.roads){
    for(let j=1;j<road.points.length;j++){
      const [x,z]=road.points[j-1],[u,v]=road.points[j]
      const n=Math.ceil(Math.hypot(u-x,v-z)/cell)
      for(let i=0;i<n;i++)clear(x+(u-x)*i/n,z+(v-z)*i/n,road.width/2+.35)
    }
  }
  for(const s of sites)if(s.hull.length>2)paint(s.hull,cleared)
  // The low court stairs and the path beyond the gate sit outside the
  // vertical building mask. Only clear generated trees, not surveyed ones.
  if(!historical&&sites.some(s=>s.id==='suq-al-qattanin')){
    paint([[301,-126],[334,-132],[339,-102],[306,-94]],cleared)
    paint([[272,-235],[293,-239],[324,-75],[303,-70]],cleared)
    paint([[304,-152],[316,-156],[324,-124],[309,-121]],cleared)
  }
  const out:number[]=[]
  const add:Place=(x,z,type,seed,shrink,code)=>{
    if(code>=background){
      const n=pixel(x)+width*pixel(z)
      // Keep a complete cell of clearance around rasterised margins. Claim
      // the cell even when a landmark exclusion below hides the plant.
      if(grid[n]||grid[n-1]||grid[n+1]||
        grid[n-width-1]||grid[n-width]||grid[n-width+1]||
        grid[n+width-1]||grid[n+width]||grid[n+width+1])return
      grid[n]=cleared
    }
    if(sites.some(q=>(x-q.x)**2+(z-q.z)**2<(q.clear+1)**2))return
    pose(out,out.length,ground,x,z,type,seed,shrink)
    if(historical)record?.push(code)
  }
  let observed=0
  for(const [x,z] of plan.trees){
    // Trees embedded in detailed garden models already have a canopy.
    if(sites.some(q=>(x-q.x)**2+(z-q.z)**2<(q.clear+1)**2||Math.abs(x-q.x)<q.reach&&Math.abs(z-q.z)<q.reach&&inside(x,z,q.hull)))continue
    observed++
    pose(out,out.length,ground,x,z,1,Math.floor(x*9527+z*571),1)
    clear(x,z,3.4)
  }
  for(let row=1;row<width-1;row++)for(let col=1;col<width-1;col++){
    const key=col+row*width
    const type=grid[key]
    if(!type||type===7||!cultivated(key,type,add))continue
    if(type!==6){
      if(grid[key+1])grid[key+1]=cleared
      if(grid[key+width])grid[key+width]=cleared
    }
  }
  if(historical){
    // Scrub outside known plots. Stable positions across years keep a
    // date comparison from looking like vegetation flicker. This is low
    // background cover, not an inventory of species or of past terracing.
    for(let id=0;id<side*side;id++){
      const c=clump(id)
      if(c)for(let k=0;k<c.size;k++)member(c,k,add)
    }
  }
  return {items:new Float32Array(out),observed}
}
