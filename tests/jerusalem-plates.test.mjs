import {strict as assert} from 'node:assert'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {gridCoordinates} from '../src/jerusalem/relief.ts'
import {unproject} from '../src/jerusalem/projection.ts'
import {ORIGIN} from '../src/jerusalem/types.ts'

// Separate numerical precision in the GPU imagery registration from the
// much larger uncertainties in source maps and present-day control points.
test('Local survey UVs retain millimetre precision in the four map footprints',()=>{
  const vertices=[]
  for(let x=-4300;x<=4300;x+=83.25)for(let z=-3900;z<=3900;z+=121.75){
    vertices.push(x,Math.round(90*Math.sin(x/2500)+65*Math.cos(z/378)),z,0,1,0,0,0)
  }
  const v=new Float32Array(vertices),g=gridCoordinates(v)
  const f=Math.fround
  for(const tag of ['1865','1945','1865-wide','1945-wide']){
    const {north,south,east,west}=JSON.parse(readFileSync('public/survey/jerusalem/archive/'+tag+'.json'))
    let delta=0,total=0
    for(let i=0;i<v.length;i+=8){
      const {lat,lon}=unproject(v[i],v[i+1],v[i+2])
      if(lat>north||lat<south||lon<west||lon>east)continue
      const u=f(f(g[i/2+2]-f(west-ORIGIN.lon))*f(1/(east-west)))
      const t=f(f(g[i/2+3]-f(north-ORIGIN.lat))*f(1/(south-north)))
      const gap=111320*Math.hypot(west+u*(east-west)-lon,north+t*(south-north)-lat)
      delta=Math.max(delta,gap);total++
    }
    assert.ok(total>200)
    assert.ok(delta<.002,tag+' numerical error '+delta+' metres')
  }
})
