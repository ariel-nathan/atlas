import {strict as assert} from 'node:assert'
import {readdirSync} from 'node:fs'
import test from 'node:test'
import {inside,edgeDistance} from '../src/jerusalem/registration.ts'

// A path can clip a corner even when its centreline misses and both
// endpoints are on dry ground. Test capsules against the complete ring.
const side=([x,z],[u,v],[i,j])=>(u-x)*(j-z)-(i-x)*(v-z)
function distance(a,b,ring){
  if(inside(...a,ring)||inside(...b,ring))return 0
  let d=Math.min(edgeDistance(...a,ring),edgeDistance(...b,ring))
  for(let i=0;i<ring.length;i++){
    const p=ring[i],q=ring[(i+1)%ring.length]
    if(side(a,b,p)*side(a,b,q)<0&&side(p,q,a)*side(p,q,b)<0)return 0
    d=Math.min(d,edgeDistance(...p,[a,b]))
  }
  return d
}
const elevated=[
  [30,'Hinnom catchment','Lower aqueduct · Hinnom crossing'],
  [1490,'Upper reach of Birkat al-Sultan','Western end of the channel'],
  [1490,'Upper reach of Birkat al-Sultan','Eastern end of the channel']
]
test('All time slices keep the full widths of paths and walls out of pools',async()=>{
  const crossings=[]
  for(const file of readdirSync(new URL('../src/jerusalem/periods/',import.meta.url)).sort()){
    if(!file.endsWith('.ts'))continue
    const {default:{year,zones,routes}}=await import('../src/jerusalem/periods/'+file)
    for(const {points:pool,name} of zones.filter(z=>z.use==='water')){
      for(const r of routes){
        let gap=Infinity
        for(let i=1;i<r.points.length;i++){
          gap=Math.min(gap,distance(r.points[i-1],r.points[i],pool)-r.width/2)
        }
        if(gap>=-1e-3)continue
        const id=[year,name,r.name]
        assert.ok(r.kind==='aqueduct'&&r.height>1,`${id.join(' / ')} overlaps by ${-gap} m`)
        crossings.push(id)
      }
    }
  }
  assert.deepEqual(crossings.sort(),elevated.sort())
})
