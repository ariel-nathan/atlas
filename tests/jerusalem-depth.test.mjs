import test from 'node:test'
import assert from 'node:assert/strict'
import {add,mul,project} from '../src/math.ts'
import {MeshBuilder,VERTEX_STRIDE} from '../src/mesh.ts'
import {viewAt} from '../src/jerusalem/projection.ts'
import {trace} from '../src/jerusalem/streets.ts'
import railway from '../src/jerusalem/periods/railway.ts'
import clocktower from '../src/jerusalem/periods/clocktower.ts'

// Emulate the vertex stage with single-precision roundoff at each operation.
function clip(v,world){
  const f=Math.fround
  const p=world.map((x,i)=>f(f(x)-f(v.eye[i])))
  return [0,1,2,3].map(row=>{
    let value=v.eyeVP[row+12]
    for(let i=0;i<3;i++)value=f(value+f(p[i]*v.eyeVP[row+4*i]))
    return value
  })
}
function depth(v,p){
  const [,,z,w]=clip(v,p)
  return Math.fround(z/w)
}

test('reversed depth preserves raised dial layers along the Jaffa Gate orbit',()=>{
  const pivot=[-323.4,34,46.8]
  for(const aspect of [.8,16/9])for(const d of [42.5,76,180])for(let i=0;i<=24;i++){
    const v=viewAt(pivot,d,-1.04-i*.055,.17,aspect,35.231,31.777)
    const front=depth(v,add(pivot,mul(v.forward,-.01)))
    const back=depth(v,pivot)
    assert.ok(1>front&&front>back&&back>0)
    // Inverse mapping used by the contact-shadow pass.
    const reconstructed=(v.near*v.far)/(v.near*(1-back)+v.far*back)
    assert.ok(Math.abs(d-reconstructed)<.00015)
    const marker=add(pivot,[2,4,-3])
    const [x,y,,w]=clip(v,marker)
    const pin=project(v.vp,...marker,1920,1080)
    assert.ok(Math.abs(pin.x-(1+x/w)*960)<.01)
    assert.ok(Math.abs(pin.y-(1-y/w)*540)<.01)
  }
})

test('street, city, and orbital views share near = 1 and far = 0',()=>{
  for(const d of [2.4,44,1250,15000,800000,15000000]){
    const v=viewAt([0,0,0],d,.24,1.44,1.2,35.231,31.777,1080)
    const sample=r=>depth(v,add(v.eye,mul(v.forward,r)))
    assert.ok(Math.abs(sample(v.near)-1)<.0001)
    assert.ok(Math.abs(sample(v.far))<.000001)
    assert.ok(sample(v.near*1.01)>sample(d)&&sample(d)>sample(.99*v.far))
  }
})

test('the outer jamb stands proud of the return wall in both gate models',()=>{
  for(const era of [railway,clocktower]){
    const m=new MeshBuilder()
    era.landmarks.find(l=>l.id===era.id+'-jaffa').build(m)
    const {vertices:v}=m.build()
    // Undo the 45° turn. Sample the lower course at either edge of the
    // former 20 cm overlap, away from the threshold and applied ornaments.
    const zs=[]
    for(let i=0;i<v.length;i+=VERTEX_STRIDE){
      const x=(v[i]-v[i+2])*Math.SQRT1_2
      const z=(v[i]+v[i+2]-8.3)*Math.SQRT1_2
      if(v[i+1]<0&&Math.abs(z+5.9)<.05&&v[i+9]===14){
        if(Math.abs(x+3.2)<.001)zs[0]=z
        if(Math.abs(x+3)<.001)zs[1]=z
      }
    }
    assert.ok(zs[1]-zs[0]>.015&&zs[1]-zs[0]<.04,era.id+' jamb and return '+zs)
  }
})

test('successive wall sections meet on shared edges without a lap or gap',()=>{
  const m=new MeshBuilder()
  trace(m,{name:'edge',points:[[0,0],[16,0]],width:2,height:5,kind:'wall'},x=>x*.02,1912)
  const {vertices:v}=m.build()
  const edges=new Set()
  for(let i=0;i<v.length;i+=VERTEX_STRIDE){
    if(v[i+1]<0&&Math.abs(v[i+2]-1)<.001&&v[i]>0&&v[i]<16)edges.add(v[i])
  }
  assert.deepEqual([...edges].sort((a,b)=>a-b),[4,8,12])
})

test('intersecting traces with different finishes have distinct surface heights',()=>{
  const levels=['path','lane','street','rail'].map(kind=>{
    const m=new MeshBuilder()
    trace(m,{name:kind,points:[[3,0],[7,0]],width:2,kind},()=>1,1912)
    return m.build().vertices[1]
  })
  for(let i=1;i<levels.length;i++)assert.ok(levels[i]-levels[i-1]>.005)
})
