import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBuilder} from '../src/mesh.ts'
import {renderRiwaq} from '../src/jerusalem/riwaq.ts'
import {passageWalk} from '../src/jerusalem/cotton.ts'

const yaw=Math.atan2(1.35,7.46),cs=Math.cos(yaw),sn=Math.sin(yaw)
const cx=307.11,cz=-110.54,origin=[299.65-46.83*Math.cos(.100585),-109.19+46.83*Math.sin(.100585)]
function mesh(){
  const m=new MeshBuilder()
  m.material=8
  renderRiwaq(m,...origin)
  assert.equal(m.material,8)
  return m.build()
}
const body=mesh(),v=body.vertices,I=body.indices
const points=Array.from({length:v.length/10},(_,i)=>{
  const x=v[i*10]-cx,z=v[i*10+2]-cz
  return [-x*sn-z*cs,v[i*10+1]+11,x*cs-z*sn]
})

test('The galleries retain their mapped frontage and stay in the market batch',()=>{
  assert.deepEqual(mesh(),body)
  assert.ok(v.every(Number.isFinite)&&v.length/10<54000)
  assert.ok(I.every(k=>k<points.length))
  let reach=0,min=Infinity,max=-Infinity
  for(let i=0;i<points.length;i++){
    const [x]=points[i]
    min=Math.min(min,x);max=Math.max(max,x)
    const j=i*10
    reach=Math.max(reach,Math.hypot(v[j]-origin[0],v[j+2]-origin[1]))
    assert.ok(Math.abs(1-Math.hypot(...v.subarray(j+3,j+6)))<.00001)
  }
  assert.ok(reach<145)
  assert.ok(Math.abs(min+38.74)<.24&&Math.abs(max-125.38)<.24)
  for(let i=0;i<I.length;i+=3){
    const [x,y,z]=points[I[i]],[a,b,c]=points[I[i+1]],[d,e,f]=points[I[i+2]]
    const u=[a-x,b-y,c-z],w=[d-x,e-y,f-z]
    assert.ok(Math.hypot(u[0]*w[1]-u[1]*w[0],u[0]*w[2]-u[2]*w[0],u[1]*w[2]-u[2]*w[1])>1e-7,'collapsed triangle at '+i)
  }
})

// Elevations where a vertical line meets the actual geometry. Skip
// vertical faces and points exactly on triangle edges.
function upward(x,z){
  const hits=[]
  for(let i=0;i<I.length;i+=3){
    const a=points[I[i]],b=points[I[i+1]],c=points[I[i+2]]
    const u=b[0]-a[0],w=b[2]-a[2],s=c[0]-a[0],t=c[2]-a[2]
    const d=u*t-w*s
    if(Math.abs(d)<1e-8)continue
    const k=((x-a[0])*t-(z-a[2])*s)/d,h=((z-a[2])*u-(x-a[0])*w)/d
    if(k>0&&h>0&&k+h<1)hits.push(a[1]+k*(b[1]-a[1])+h*(c[1]-a[1]))
  }
  return hits
}
test('The groin vaults leave full headroom along the portico and through both neighbouring openings',()=>{
  for(const [lo,hi] of [[8.38,125.21],[-21,-8.36]]){
    for(let x=lo;x<hi;x+=.677){
      const s=upward(x,-3.92)
      const h=Math.min(...s.filter(v=>v>.2))
      assert.ok(s.some(y=>Math.abs(y-.045)<.001))
      assert.ok(h>4.9&&h<5.1,'unexpected soffit near '+x+': '+h)
      const dx=cx-x*sn-3.92*cs-origin[0],dz=cz-x*cs+3.92*sn-origin[1]
      assert.ok(Math.abs(passageWalk(dx,dz,-18)-(-11+.045))<.001)
    }
  }
  for(const x of [46.79,-18.25]){
    for(const side of [-.93,.025,.93])for(let z=-7.4;z<0;z+=.311){
      const s=upward(x+side,z)
      assert.ok(s.some(y=>y>.04&&y<.05))
      assert.ok(Math.min(...s.filter(y=>y>.2))>2.45)
    }
  }
  // The Iron Gate is three metres across and five metres high.
  const head=(x)=>Math.min(...upward(46.79+x,-6.75).filter(y=>y>.2))
  assert.ok(Math.abs(head(.006)-5.04)<.005)
  assert.ok(head(1.49)>3)
  assert.ok(head(1.51)<2.3)
})
