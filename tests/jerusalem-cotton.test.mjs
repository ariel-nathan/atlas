import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {modern,stops} from '../src/jerusalem/modern.ts'
import {mark,level} from '../src/jerusalem/registration.ts'
import {decodeElevation} from '../src/jerusalem/elevation.ts'
import {terrainGround,makeTerrain} from '../src/jerusalem/terrain.ts'
import {passageWalk} from '../src/jerusalem/cotton.ts'

const raw=decodeElevation(readFileSync('public/survey/jerusalem/dem.bin').buffer)
const sites=mark(modern,raw),hall=sites.find(s=>s.id==='suq-al-qattanin')
const ground=terrainGround(makeTerrain(level(sites,raw),8000))
const {indices,vertices:v}=hall.mesh
const c=Math.cos(.100585),s=Math.sin(.100585),axis=Math.atan2(1.35,7.46)
const east=Math.cos(axis),north=Math.sin(axis),mouth=46.83
const street=(u,v=0)=>[u*c-v*s,-u*s-v*c]
const gate=(u,v=0)=>[mouth*c+u*east-v*north,-mouth*s-u*north-v*east]
const close=(a,b,tolerance=.002)=>assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b)
const lane=-11-21*.3048,foot=-11-13.5*.3048,top=-11-6.75*.3048,step=13.5*.3048/20
const centre=-11-14.15*.3048
const real=(x,z)=>ground(hall.x+x,hall.z+z)
const walk=([x,z])=>passageWalk(x,z,real(x,z))

// Intersect true mesh triangles with a vertical ray. The window includes
// hidden structure above the paving, the level at the feet and eye height.
function hits([x,z]){
  const found=[]
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i]*10,b=indices[i+1]*10,c=indices[i+2]*10
    const u=v[b]-v[a],w=v[b+2]-v[a+2],U=v[c]-v[a],W=v[c+2]-v[a+2]
    const det=u*W-w*U
    if(Math.abs(det)<1e-10)continue
    const tx=x-v[a],tz=z-v[a+2]
    const f=(tx*W-tz*U)/det,g=(tz*u-tx*w)/det
    if(f<0||g<0||f+g>1)continue
    found.push(hall.y+v[a+1]+f*(v[b+1]-v[a+1])+g*(v[c+1]-v[a+1]))
  }
  return found
}
function check(pt,y){
  const above=hits(pt).filter(t=>t>=y-.004)
  close(Math.min(...above),y,.003)
  assert.equal(above.filter(t=>t>y+.008&&t<y+2.45).length,0,'blocked aisle at '+pt)
  close(walk(pt),y,.003)
  assert.ok(real(...pt)<=y+.00005,'terrain breaks through at '+pt)
}
test('The gate continues through the wall beyond the covered street, aligned with both map controls',()=>{
  const point=stops(sites).find(s=>s.id==='cotton-gate')
  for(const [p,x,z] of [[gate(0),299.65,-109.19],[gate(Math.hypot(7.46,1.35)),307.11,-110.54]]){
    close(hall.x+p[0],x,.12);close(hall.z+p[1],z,.12)
  }
  close(point.x,307.11);close(point.z,-110.54)
  close(walk(street(0)),centre)
  close(walk(street(-47.25+.002)),lane+.72)
  close(walk(street(39.62)),foot)
  close(walk(gate(3)),top)
  close(walk(gate(16)),-11+.021)
})

test('Four steps at al-Wad, ten within and ten returning on three sides in the court',()=>{
  for(const side of [-1.22,.025,1.22]){
    for(let i=0;i<4;i++)check(street(-47.25-(3.5-i)*.36,side),lane+.18*(i+1))
    for(let i=0;i<10;i++)check(street(39.63+(i+.5)*.496,side),foot+step*(i+1))
    for(const d of [.5,2.3,3.1,5.25,7.51,8.55])check(gate(d,side),top)
    for(const d of [.04,.17,.21,.23,.29])check(gate(d,side*1.91),top)
    for(let i=0;i<10;i++){
      const y=top+step*(i+1)+(i===9?.021:0)
      const pt=gate(8.79+(i+.5)*.438,side)
      check(pt,y)
      for(const sign of [-1,1])check(gate(8.19+side*.2,sign*(3.85+(i+.5)*.383)),y)
    }
  }
})

test('The real terrain stays below the street, gate and three flights of return treads',()=>{
  for(const [frame,start,end,span] of [[street,-48.68,-47.26,2.2],[street,-47.24,39.62,7],
    [street,39.64,46.81,2.57],[gate,.001,7.55,3.35],[gate,7.59,19.45,13.73]]){
    for(let d=start;d<end;d+=.1)for(let j=-span;j<span;j+=.1){
      const pt=frame(d,j)
      assert.ok(real(...pt)<=walk(pt)+.00005,'exposed at '+pt)
    }
  }
})

test('A 2.5 by 4 m rectangular opening separates the shop walk from the court',()=>{
  for(const x of [-1.239,-.49,.49,1.239]){
    const h=hits(gate(2.93,x)).filter(a=>a>top+.02)
    close(Math.min(...h),top+4)
  }
  for(const x of [-1.261,1.261]){
    const h=hits(gate(2.93,x))
    // Both the top and base of the jamb intersect. The lintel also
    // overlaps its upper face by two centimetres.
    assert.ok(h.some(v=>Math.abs(v-(top+4.02))<.002))
    assert.ok(h.some(v=>Math.abs(v-(top-.04))<.002))
  }
})
