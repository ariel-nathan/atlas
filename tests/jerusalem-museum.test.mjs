import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {MeshBuilder,VERTEX_STRIDE as stride} from '../src/mesh.ts'
import {ground} from '../tools/jerusalem-alignment.mjs'
import district from '../src/jerusalem/districts/museum.ts'

// Survey controls © OpenStreetMap contributors, ODbL 1.0, 15 Dec 2026.
// The specific ways and the projection are in docs/research/jerusalem-museum.md.
const issue=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0035.json',import.meta.url)))
const [museum,shrine]=district.landmarks
const near=(a,b,t=.01)=>assert.ok(Math.abs(a-b)<t,`${a} should be within ${t} of ${b}`)

function model(stop){
  const [x,z]=ground(stop.lon,stop.lat)
  const m=new MeshBuilder()
  m.material=3
  m.push(x+2661,0,z-394.1)
  stop.build(m)
  assert.equal(m.material,3)
  const mesh=m.build()
  m.pop()
  m.box(0,0,0,2,2,2,0)
  assert.deepEqual([...m.build().vertices.slice(mesh.vertices.length,mesh.vertices.length+3)],[-1,-1,1])
  return mesh
}
const halls=model(museum),lid=model(shrine)

function bounds({vertices:v},match=()=>true){
  const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity]
  let n=0
  for(let i=0;i<v.length;i+=stride){
    if(!match(v[i],v[i+1],v[i+2],v[i+9],v[i+6]))continue
    for(let j=0;j<3;j++){
      low[j]=Math.min(low[j],v[i+j])
      high[j]=Math.max(high[j],v[i+j])
    }
    n++
  }
  return {low,high,n}
}

// Return the actual upper surface at this plan position, including any
// obscuring tree, roof or stray surface. North is negative Z.
function upper({vertices:v,indices:q},x,z){
  let y=-Infinity
  for(let i=0;i<q.length;i+=3){
    const a=q[i]*stride,b=q[i+1]*stride,c=q[i+2]*stride
    if(v[a+4]<=0)continue
    const u=v[b]-v[a],w=v[b+2]-v[a+2],r=v[c]-v[a],s=v[c+2]-v[a+2]
    const det=u*s-w*r
    if(det>=-1e-9)continue
    const dx=x-v[a],dz=z-v[a+2]
    const l=(dx*s-dz*r)/det,k=(dz*u-dx*w)/det
    if(l>=-1e-6&&k>=-1e-6&&l+k<=1.000001)y=Math.max(y,v[a+1]*(1-l-k)+v[b+1]*l+v[c+1]*k)
  }
  return y
}

test('the two WGS 84 stops retain the 1965 and 1980 locations and fit the December claim',()=>{
  assert.equal(district.issue,issue.id)
  assert.equal(district.id,issue.owner)
  assert.deepEqual([issue.from,issue.until],['2026-12-01','2027-01-01'])
  assert.deepEqual([museum.id,shrine.id],['israel-museum','shrine-of-the-book'])
  assert.ok(district.summary.length<=240)
  for(const [l,x,z] of [[shrine,-2661,394.1],[museum,-2543.69,537.53]]){
    const [a,b]=ground(l.lon,l.lat)
    near(a,x)
    near(b,z)
  }
  const [[w,s,e,n]]=issue.bounds
  const [west,north]=ground(w,n), [east,south]=ground(e,s)
  for(const mesh of [halls,lid]){
    const {low,high}=bounds(mesh)
    assert.ok(low[0]-2661>west&&high[0]-2661<east&&low[2]+394.1>north&&high[2]+394.1<south)
    assert.ok(low[1]<-.75&&high[1]<21)
  }
})

test('both indexed meshes are reproducible and have matching outward face normals',()=>{
  for(const [stop,mesh,cap] of [[museum,halls,76000],[shrine,lid,20000]]){
    assert.deepEqual(mesh,model(stop))
    const {vertices:v,indices:q}=mesh
    assert.ok(v.every(Number.isFinite))
    assert.ok(q instanceof Uint32Array&&q.length/3<cap&&q.length/3>cap/2)
    const colours=new Set()
    for(let j=0;j<v.length;j+=stride){
      near(Math.hypot(v[j+3],v[j+4],v[j+5]),1,.00001)
      colours.add(v[j+6]+v[j+7]*256+v[j+8]*65536)
    }
    assert.ok(colours.size>=30)
    for(let i=0;i<q.length;i+=3){
      const a=q[i]*stride,b=q[i+1]*stride,c=q[i+2]*stride
      assert.ok(Math.max(a,b,c)<v.length)
      const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
      const u=v[c]-v[a],w=v[c+1]-v[a+1],t=v[c+2]-v[a+2]
      const nx=y*t-z*w,ny=z*u-x*t,nz=x*w-y*u
      const area=Math.hypot(nx,ny,nz)
      assert.ok(area>1e-6)
      assert.ok(nx*v[a+3]+ny*v[a+4]+nz*v[a+5]>.999*area)
    }
  }
})

test('158934535, the double-curved lid, clear aperture, square water and complete basalt slab',()=>{
  const shell=bounds(lid,(x,y,z,mat,red)=>y>4.52&&red>.9&&Math.hypot(x,z)<11)
  near(shell.high[0]-shell.low[0],21.56)
  near(shell.high[2]-shell.low[2],21.56)
  near(shell.high[1],12.602)
  const rim=bounds(lid,(x,y,z)=>y>12.59&&Math.hypot(x,z)<1)
  near(rim.high[0]-rim.low[0],1.905)
  near(upper(lid,0,0),12.2155)
  near(upper(lid,1.35,0),12.602)
  const water=bounds(lid,(_x,_y,_z,mat)=>mat===15)
  near(water.high[0]-water.low[0],29.708)
  near(water.high[2]-water.low[2],29.708)
  near(upper(lid,13.45,13.45),4.512)
  const wall=bounds(lid,(x,y,z,mat,red)=>x>21.9&&x<23.8&&red<.25)
  near((wall.high[0]+wall.low[0])/2,22.86,.03)
  near(wall.high[2]-wall.low[2],18.2,.03)
  near(wall.high[1]-wall.low[1],12.19,.05)
  near(upper(lid,17.2,0),4.3,.002)
  near(upper(lid,17.2,.56),4.315,.002)
  near(upper(lid,29,0),.18)
  assert.equal(upper(halls,0,0),-Infinity)
})

test('136009895 steps and local part heights 704246007, 704246008 and 704246009',()=>{
  for(const [x0,z0,x1,z1,h] of [[132,88.3,144,100.5,10],[139,100.5,149.7,112,9],
    [127.5,105.8,139,117.3,10]]){
    const part=bounds(halls,(x,y,z)=>x>x0+.01&&x<x1-.01&&z>z0+.01&&z<z1-.01)
    near(part.high[1]-7.3,h)
    assert.ok(upper(halls,(x0+x1)/2,(z0+z1)/2)>7.3+h-.24)
  }
  for(const [x,z] of [[111,11],[155,26],[93,57],[100,116],[117.3,143.43],
    [160,270],[148,283],[52,205],[79,298],[33,307]]){
    assert.ok(upper(halls,x,z)>11,`gallery roof expected at ${x},${z}`)
  }
  for(const [x,z] of [[85,141],[106,38],[90,99],[118,166],[72,191],[47,265],[66,297]]){
    assert.ok(upper(halls,x,z)<11.2,`open setback expected at ${x},${z}`)
  }
})

test('136009906, the 2010 screen spacing, the climb and the garden terraces',()=>{
  for(const [x,z] of [[89,-40],[123,-55],[126,-36],[96,140]])assert.ok(upper(halls,x,z)>6.9)
  near(upper(halls,67,-38),1.8,.05)
  near(upper(halls,81,7),4.3,.05)
  const levels=[]
  for(let j=0;j<=120;j++)levels.push(upper(halls,75.3,32+.99*j))
  for(let j=1;j<levels.length;j++)assert.ok(levels[j]>=levels[j-1]-.05)
  near(levels.at(-1),10.4,.05)
  near(upper(halls,91,170),10.4,.05)
  const glazing=bounds(halls,(x,y,z,mat)=>mat===15&&x<71)
  near(glazing.high[2]-glazing.low[2],111.9)
  assert.ok(glazing.low[0]>67&&glazing.high[0]<71)
  // Each selected blade has two lower return heights. Compare every other value.
  const pitchAt=(z,x)=>{
    const v=halls.vertices, rows=new Set()
    for(let i=0;i<v.length;i+=stride){
      if(Math.abs(v[i]-x)<.03&&Math.abs(v[i+2]-z)<.03&&Math.abs(v[i+6]-180/255)<.001){
        rows.add(v[i+1])
      }
    }
    const a=[...rows].sort((a,b)=>a-b)
    assert.ok(a.length>20)
    return a[2]-a[0]
  }
  near(pitchAt(152.204,87.3),.224)
  near(pitchAt(127.8,86.796),.448)
  const west=[-47,-25,-6,14,36,55].map(x=>upper(halls,x,124))
  for(let j=1;j<west.length;j++)assert.ok(west[j]>west[j-1]+.95)
})

test('the southeast corner clears way 44307892 and the two retained neighbouring buildings',()=>{
  const v=halls.vertices
  const road=[[170.2,237.5],[168,243.5],[164.9,270.8],[160.8,279.9],[157.4,284.5],[137.5,299.1],[111.7,314.9]]
  let min=Infinity
  for(let i=0;i<v.length;i+=stride){
    const x=v[i],z=v[i+2]
    assert.ok(z<313.5&&x<180.1) // 216664148 to the south and 216664421 to the east.
    if(x<95||z<223)continue
    for(let j=1;j<road.length;j++){
      const [a,b]=road[j-1],dx=road[j][0]-a,dz=road[j][1]-b
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
      min=Math.min(min,Math.hypot(x-a-dx*t,z-b-dz*t))
    }
  }
  assert.ok(min>2.3&&min<2.5)
})

test('a 43 degree orbit lens frames the principal forms at both recommended stops',()=>{
  // Integration uses separate lifts and pitches, both measured at the stop.
  function frame(stop,pitch,lift,points){
    const [x0,z0]=ground(stop.lon,stop.lat)
    const sin=Math.sin(stop.yaw), cos=Math.cos(stop.yaw)
    for(const [x,y,z] of points){
      const dx=x-2661-x0,dy=y-lift,dz=z+394.1-z0
      const side=dx*cos-dz*sin, along=dx*sin+dz*cos
      const rise=dy*Math.cos(pitch)-along*Math.sin(pitch)
      const depth=stop.range-dy*Math.sin(pitch)-along*Math.cos(pitch)
      const half=depth*Math.tan(21.5*Math.PI/180)
      assert.ok(Math.abs(side)<half*1.6&&Math.abs(rise)<half,`outside frame at ${x},${y},${z}`)
    }
  }
  frame(museum,.45,13,[[111,8,-62],[0,12,0],[150,15,273],[33,11,307],
    [97,18,139],[-55,3,133],[69,8,95]])
  frame(shrine,.39,8.2,[[0,12.61,0],[22.9,12.4,-9],[22.9,12.4,9],
    [-14.9,4.5,-14.9],[14.9,4.5,-14.9],[-14.9,4.5,14.9],[14.9,4.5,14.9]])
})
