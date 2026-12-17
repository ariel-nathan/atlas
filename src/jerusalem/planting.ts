import type {Ground,Plan} from './types.ts'
import type {Footprint} from './registration.ts'
import {inside} from './registration.ts'
import {field,EXTENT} from './cover.ts'

export type Grove={items:Float32Array,observed:number}
const kind:Record<string,number>={
  garden:1,park:2,wood:3,forest:3,orchard:4,grove:4,meadow:5,scrub:6,grassland:5
}
const probability=[0,.18,.119,.23,.163,.005,.025]
function random(seed:number){
  let h=Math.imul(seed^(seed>>>16),0x7feb352d)
  h=Math.imul(h^(h>>>15),0x846ca68b)
  return ((h^(h>>>16))>>>0)*2.3283064365386963e-10
}

/** Retain individually mapped tree points. In areas mapped as vegetation
 * add deterministic clumps, with spacing reduced away from the detail area.
 * The fill is illustrative. Never use this output to count historical trees. */
export function planting(plan:Plan,sites:Footprint[],ground:Ground,historical=false):Grove{
  const {width,grid,paint}=field(4096)
  // In past scenes byte zero means unknown land. Keep a distinct byte for
  // places explicitly reserved by the author, including open ground.
  const cleared=historical?7:0
  const cell=EXTENT*2/width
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
  function add(x:number,z:number,type:number,seed:number,observed=false,shrink=1){
    if(!observed&&sites.some(q=>(x-q.x)**2+(z-q.z)**2<(q.clear+1)**2))return
    const r=random(seed+3771)
    const varietal=type===4?0:type===6?4:type===3?(r<.3?3:r<.68?2:r<.79?1:0):r<.28?1:r<.5?2:r<.72?0:r<.94?3:4
    const yaw=random(seed-10427)*Math.PI*2
    const scale=(.68+random(seed+19253)*.63)*shrink*(type===3?1.13:1)
    out.push(x,ground(x,z)-.12,z,yaw,scale,0,0,varietal)
  }
  let observed=0
  for(const [x,z] of plan.trees){
    // Trees embedded in detailed garden models already have a canopy.
    if(sites.some(q=>(x-q.x)**2+(z-q.z)**2<(q.clear+1)**2||Math.abs(x-q.x)<q.reach&&Math.abs(z-q.z)<q.reach&&inside(x,z,q.hull)))continue
    observed++
    add(x,z,1,Math.floor(x*9527+z*571),true)
    clear(x,z,3.4)
  }
  for(let row=1;row<width-1;row++)for(let col=1;col<width-1;col++){
    const key=col+row*width
    const type=grid[key]
    if(!type||type===7)continue
    const dx=(col-width*.5)*cell,dz=(row-width*.5)*cell
    const r2=dx*dx+dz*dz
    const rate=probability[type]*(r2<1300**2?1:r2<2350**2?.54:r2<4000**2?.17:.045)
    const orchard=type===4
    if(orchard&&(col%2||row%2))continue
    if(random(key)>rate*(orchard?4:1))continue
    const jitter=orchard?.14:.81
    const x=dx+cell*(.5+(random(key+458)-.5)*jitter)
    const z=dz+cell*(.5+(random(key-1865)-.5)*jitter)
    add(x,z,type,key)
    if(type!==6){
      if(grid[key+1])grid[key+1]=cleared
      if(grid[key+width])grid[key+width]=cleared
    }
  }
  if(historical){
    // Scrub outside known plots. Stable positions across years keep a
    // date comparison from looking like vegetation flicker. This is low
    // background cover, not an inventory of species or of past terracing.
    const stride=72
    for(let j=-67;j<67;j++)for(let i=-67;i<67;i++){
      const key=3303479+Math.imul(i+192*j,27457)
      const east=(i+random(key))*stride,south=(j+random(key+1))*stride
      const radial=Math.hypot(east,south)
      const near=Math.min(1,Math.max(0,(4740-radial)/2800))
      const wet=Math.min(1,Math.max(0,.57-(east+south*.22)/8700))
      if(random(key+2)>=near*(.36+wet*.49))continue
      const size=3+Math.floor(random(key+3)*8)
      const spread=10+random(key+4)*24
      for(let k=0;k<size;k++){
        const seed=key+17*k+8
        const x=east+spread*(random(seed)-random(seed+1))
        const z=south+spread*(random(seed+2)-random(seed+3))
        const n=pixel(x)+width*pixel(z)
        // Keep a complete cell of clearance from the rasterised margins,
        // including narrow paths and the banks of the reservoirs.
        if(grid[n]||grid[n-1]||grid[n+1]||
          grid[n-width-1]||grid[n-width]||grid[n-width+1]||
          grid[n+width-1]||grid[n+width]||grid[n+width+1])continue
        const tree=random(seed+6)<wet*.24
        add(x,z,tree?4:6,seed+7,false,tree?.72:.46+.54*random(seed+5))
        grid[n]=cleared
      }
    }
  }
  return {items:new Float32Array(out),observed}
}
