// Run against the actual spatial WASM, surface and period modules. The
// geometry checks complement visual review and do not establish authenticity.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {decodeElevation} from '../src/jerusalem/elevation.ts'
import {createSpatial} from '../src/jerusalem/spatial.ts'
import {reconstruct} from '../src/jerusalem/reconstruction.ts'
import {terrainGround} from '../src/jerusalem/terrain.ts'
import {threshold} from '../src/jerusalem/fabric.ts'

const root=new URL('../',import.meta.url)
const read=file=>readFileSync(new URL(file,root))
const elev=decodeElevation(read('public/survey/jerusalem/dem.bin').buffer)
const spatial=await createSpatial(read('public/engine/geography.wasm'))
const directory=new URL('src/jerusalem/periods/',root)
const all=await Promise.all(readdirSync(directory).filter(n=>n.endsWith('.ts'))
  .map(async n=>(await import(new URL(n,directory))).default))
const years=process.argv.slice(2).map(Number)
for(const y of years)assert.ok(all.some(p=>p.year===y),'No reconstruction for '+y)
const chosen=all.filter(p=>!years.length||years.includes(p.year)).sort((a,b)=>a.year-b.year)
assert.ok(chosen.length)
// Paths, lanes, streets, ballast, sleepers and rail heads, in metres.
// Each triangle must stay at one of these heights across its full extent.
const levels=[.055,.065,.075,.085,.145,.215]
let total=0,samples=0,worst=0
for(const p of chosen){
  const start=performance.now()
  const {snapshot,groups}=reconstruct(p,elev,spatial)
  const built=performance.now()-start
  assert.equal(snapshot.year,p.year)
  assert.equal(snapshot.sites,p.landmarks.length)
  assert.equal(snapshot.grove.observed,0)
  assert.ok(snapshot.blocks.length>0)
  const g=terrainGround(snapshot.land)
  let down=0,up=0,houses=0
  for(const group of groups)for(const h of group.houses){
    houses++
    const c=Math.cos(h.yaw),s=Math.sin(h.yaw)
    const sample=(x,z)=>g(h.x+x*c+z*s,h.z+z*c-x*s)-h.y
    const a=h.w*.5,b=h.d*.5
    if(h.use!=='ruin'){
      const sill=sample(threshold(h,p.style),b+.19)
      assert.ok(sill<=.076&&sill>=-.671,p.year+' entrance '+h.seed)
    }
    // Independently sample the perimeter more densely than the placement
    // algorithm. Interpolate triangle heights from the worker payload.
    for(let k=0;k<32;k++){
      const f=k/16-1
      const A=sample(a*f,-b),B=sample(a,b*f),C=sample(-a*f,b),D=sample(-a,-b*f)
      down=Math.max(down,-A,-B,-C,-D)
      up=Math.max(up,A,B,C,D)
    }
    assert.ok(down<3.15&&up<1.95,p.year+' footprint '+h.seed+' at '+h.x+','+h.z+' spans '+down+'/'+up)
  }
  assert.equal(houses,snapshot.houses)
  const plants=snapshot.grove.items
  for(let i=0;i<plants.length;i+=8){
    assert.ok(Math.abs(g(plants[i],plants[i+2])-plants[i+1]-.12)<.01,p.year+' vegetation '+i)
  }
  let bytes=0
  for(const b of snapshot.blocks){
    assert.ok(Number.isFinite(b.x+b.y+b.z+b.r)&&b.r>0&&b.indices.length%3===0)
    assert.ok(b.paving>=0&&b.paving<=b.indices.length)
    bytes+=b.vertices.byteLength+b.indices.byteLength
    // Indices after the solid portion are the streets and railway strips.
    // Read the actual packed geometry including the stitched terrain rings.
    // Check the inside of each face, not only its snapped end points.
    const v=b.vertices
    for(let i=b.paving;i<b.indices.length;i+=3){
      const a=b.indices[i]*6,b1=b.indices[i+1]*6,c=b.indices[i+2]*6
      const left=v[a+1]-g(v[a],v[a+2])
      const expected=levels.find(h=>Math.abs(left-h)<.002)
      if(expected===undefined)throw Error(p.year+' unexpected road height '+left+' m at '+v[a]+','+v[a+2])
      for(let k=0;k<4;k++){
        const s=k===0?1/3:k===1?0:.5,t=k===0?1/3:k===2?0:.5,u=1-s-t
        const x=v[a]*s+v[b1]*t+v[c]*u
        const y=v[a+1]*s+v[b1+1]*t+v[c+1]*u
        const z=v[a+2]*s+v[b1+2]*t+v[c+2]*u
        const err=Math.abs(y-g(x,z)-expected)
        if(!(err<.002))throw Error(p.year+' road at '+x+','+z+' off surface by '+err+' m')
        samples++
        worst=Math.max(worst,err)
      }
    }
  }
  total+=houses
  console.log([p.year,p.id,p.landmarks.length+' sites',houses+' houses',
    'slope −'+down.toFixed(2)+' to +'+up.toFixed(2)+' m',
    plants.length/8+' plants',(bytes/1048576).toFixed(1)+' MiB mesh',Math.round(built)+' ms'].join(' · '))
}
console.log('Checked '+total.toLocaleString('en')+' footprints across '+chosen.length+' dated scenes.')
console.log('Checked '+samples.toLocaleString('en')+' road and rail points. Largest height error '+(1000*worst).toFixed(3)+' mm.')
