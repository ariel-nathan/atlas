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
let total=0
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
  }
  total+=houses
  console.log([p.year,p.id,p.landmarks.length+' sites',houses+' houses',
    'slope −'+down.toFixed(2)+' to +'+up.toFixed(2)+' m',
    plants.length/8+' plants',(bytes/1048576).toFixed(1)+' MiB mesh',Math.round(built)+' ms'].join(' · '))
}
console.log('Checked '+total.toLocaleString('en')+' footprints across '+chosen.length+' dated scenes.')
