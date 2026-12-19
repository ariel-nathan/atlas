import test from 'node:test'
import assert from 'node:assert/strict'
import {CameraDrag} from '../src/jerusalem/gestures.ts'

function capture(){
  const calls=[]
  const camera={
    pan:(x,y,touch)=>calls.push(['pan',x,y,touch]),
    rotate:(yaw,pitch)=>calls.push(['turn',yaw,pitch]),
    zoom:factor=>calls.push(['zoom',factor])
  }
  return {calls,camera}
}
const point=(x,y)=>({x,y})
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b)

test('a little finger movement still permits a tap, then pan consumes the entire drag',()=>{
  const {camera,calls}=capture()
  const drag=new CameraDrag(camera,true,false,point(100,150))
  drag.move(point(103,154))
  assert.equal(drag.moved,false)
  assert.deepEqual(calls,[])
  drag.move(point(108,160))
  drag.move(point(100,150))
  assert.equal(drag.moved,true)
  assert.deepEqual(calls,[['pan',-8,-10,true],['pan',8,10,true]])
})

test('one-handed orbit turns and tilts without changing range or target',()=>{
  const {camera,calls}=capture()
  new CameraDrag(camera,true,true,point(25,200)).move(point(125,100))
  assert.equal(calls.length,1)
  assert.equal(calls[0][0],'turn')
  close(calls[0][1],-.7)
  close(calls[0][2],-.55)
})

test('parallel two-finger drags orbit, tolerating small changes of separation',()=>{
  const {camera,calls}=capture()
  const drag=new CameraDrag(camera,true,false,point(20,50),point(140,50))
  drag.move(point(33,58),point(151,60))
  drag.move(point(95,100),point(225,100))
  assert.deepEqual(calls.map(c=>c[0]),['turn','turn'])
  close(calls[0][1]+calls[1][1],-.56)
  close(calls[0][2]+calls[1][2],.275)
})

test('a pinch with a stationary thumb zooms without orbiting, and is reversible',()=>{
  const {camera,calls}=capture()
  const drag=new CameraDrag(camera,true,false,point(40,40),point(140,40))
  for(const x of [152,200,240,140])drag.move(point(40,40),point(x,40))
  assert.deepEqual(calls.map(c=>c[0]),['zoom','zoom','zoom','zoom'])
  close(calls.slice(0,3).reduce((z,c)=>z*c[1],1),.5)
  close(calls[3][1],2)
})

test('twisting across the angle wrap rotates through the short arc',()=>{
  const {camera,calls}=capture()
  const at=a=>point(100*Math.cos(a),100*Math.sin(a))
  const drag=new CameraDrag(camera,true,false,point(0,0),at(Math.PI-.08))
  drag.move(point(0,0),at(-Math.PI+.08))
  assert.equal(calls.length,1)
  assert.equal(calls[0][0],'turn')
  close(calls[0][1],.16)
  close(calls[0][2],0)
})

test('crossing fingertips cannot flip the camera or send it to a zoom limit',()=>{
  const {camera,calls}=capture()
  const drag=new CameraDrag(camera,true,false,point(-40,0),point(40,0))
  drag.move(point(1,0),point(-1,0))
  drag.move(point(16,0),point(-16,0))
  assert.deepEqual(calls,[])
  drag.move(point(32,0),point(-32,0))
  assert.deepEqual(calls,[['zoom',.5]])
})

test('mouse sensitivity and Shift-drag direction stay unchanged',()=>{
  const {camera,calls}=capture()
  new CameraDrag(camera,false,false,point(0,0)).move(point(4,5))
  new CameraDrag(camera,false,true,point(0,0)).move(point(-20,60))
  assert.deepEqual(calls[0],['pan',-4,-5,false])
  assert.equal(calls[1][0],'turn')
  close(calls[1][1],.12)
  close(calls[1][2],.27)
})
