import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBuilder,VERTEX_STRIDE as stride} from '../src/mesh.ts'
import {makeTerrain,terrainGround} from '../src/jerusalem/terrain.ts'
import {trace} from '../src/jerusalem/streets.ts'
import {drape} from '../src/jerusalem/drape.ts'

// Deliberately rough. A chord between two verges would sink below a crest.
const ground=terrainGround(makeTerrain((x,z)=>8*Math.sin(.27*x+.43*z)*Math.cos(.38*z-.21*x),8000))
function check(m,lift){
  const {vertices:v,indices:f}=m.build()
  let area=0,error=0
  assert.ok(f.length>0)
  for(let i=0;i<f.length;i+=3){
    const a=f[i]*stride,b=f[i+1]*stride,c=f[i+2]*stride
    const signed=(v[b+2]-v[a+2])*(v[c]-v[a])-(v[b]-v[a])*(v[c+2]-v[a+2])
    assert.ok(signed>0&&v[a+4]>0,'An upward facing triangle must cover a nonzero area')
    area+=signed/2
    for(const [s,t] of [[1/3,1/3],[.5,0],[0,.5],[.11,.77]]){
      const interp=j=>v[a+j]*s+v[b+j]*t+v[c+j]*(1-s-t)
      const y=ground(interp(0),interp(2))
      error=Math.max(error,Math.abs(interp(1)-y-lift))
    }
  }
  assert.ok(error<.001,'Worst deviation from the sampled ground was '+error+' m')
  return area
}

test('Diagonal paving crosses every side and stitch of every city ring',()=>{
  for(const r of [320,800,1600,3840]){
    for(const direction of [1,-1])for(const vertical of [true,false]){
      const m=new MeshBuilder()
      const corners=[[-55,-14], [55,39], [59,31], [-51,-22]]
      drape(m,corners.map(([x,z])=>vertical?[direction*r+x,z]:[-z,direction*r+x]),ground,.065,0xb5a894)
      const area=check(m,.065)
      assert.ok(Math.abs(area-(110*8+53*4))<.05,r+' '+area)
    }
  }
})

test('Long roads, narrow paths, exact grid lines and mitre extensions conserve plan area',()=>{
  for(const [w,s,t] of [[4,[0,0],[0,80]],[2,[320,310],[407,190]],[.44,[7456,221],[7851,-155]],
      [10,[3790,3900],[3920,3780]],[7,[-803,-803],[-757,-707]],[5,[300,320],[449,320]]]){
    const m=new MeshBuilder()
    trace(m,{name:'Test',kind:'street',points:[s,t],width:w},ground,740)
    const total=(Math.hypot(s[0]-t[0],s[1]-t[1])+2*Math.min(.4,.09*w))*w
    // A street sits 1 cm above lanes and 2 cm above footpaths at crossings.
    assert.ok(Math.abs(check(m,.075)-total)<.15)
  }
})

test('Single level crossings stay small even across a long stretch of countryside',()=>{
  const m=new MeshBuilder()
  trace(m,{name:'Test',kind:'path',points:[[5200,400],[6200,0]],width:2},ground,1541)
  check(m,.055)
  assert.ok(m.vertexCount<620,m.vertexCount)
})
