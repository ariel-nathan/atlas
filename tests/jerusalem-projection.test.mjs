import test from 'node:test'
import assert from 'node:assert/strict'
import {project,unproject,viewAt} from '../src/jerusalem/projection.ts'
import {project as screen,dot,norm,sub} from '../src/math.ts'

test('Jerusalem local frame round trips from building to distant regional coverage',()=>{
  for (const [lng,lat,h] of [[35.231,31.777,750],[35.2275435,31.7766282,781],[34.1,30.09,-375],[35.235297,31.778018,739]]) {
    const p=project(lng,lat,h)
    const q=unproject(...p)
    assert.ok(Math.abs(q.lat-lat)<1e-10&&Math.abs(q.lon-lng)<1e-10&&Math.abs(h-q.height)<1e-6)
  }
  const east=project(35.232,31.777), north=project(35.231,31.778)
  assert.ok(Math.abs(east[0]-94.72)<.1)
  assert.ok(Math.abs(north[2]+110.9)<.1)
  assert.deepEqual(project(35.231,31.777),[0,0,0])
})

test('globe and tangent projection keep one aim at every scale and yaw',()=>{
  for(let d=2;d<28000000;d*=1.2)for(const a of [0,.57,2.3,5.8]){
    const v=viewAt([402,3,-112],d,a,1.09,1.5,15,56)
    const p=screen(v.vp,...v.target,1440,960)
    assert.ok(Math.abs(p.x-720)<.1&&Math.abs(p.y-480)<.1)
    assert.ok(Math.abs(dot(norm(sub(v.planetTarget,v.planetEye)),v.planetUp))<1e-8)
    assert.ok(Math.abs(Math.hypot(...sub(v.target,v.eye))-d)<1e-6)
  }
})

test('orbital projection preserves the aim and frames the ellipsoid above the timeline across screens',()=>{
  for(const [width,height] of [[320,640],[390,844],[660,380],[900,700],[1280,800],[1920,1080],[3440,1440]]){
    const r=6378137,d=15e6
    const v=viewAt([0,0,0],d,0,1.565,width/height,35.231,31.777,height)
    const target=screen(v.vp,...v.target,width,height)
    assert.ok(Math.abs(target.x-width/2)<.1)
    assert.ok(Math.abs(target.y-(1-v.screenShift)*height/2)<.1)
    const radius=height*.5*r/Math.sqrt(d*(d+2*r))/Math.tan(v.fov*.5)
    assert.ok(target.x-radius>40)
    assert.ok(target.y-radius>54)
    assert.ok(height-target.y-radius>Math.min(173,height*.34))
    const survey=viewAt([0,0,0],860000,0,1.565,width/height,35.231,31.777,height)
    assert.equal(survey.screenShift,0)
    assert.equal(survey.fov,43*(Math.PI/180))
  }
})
