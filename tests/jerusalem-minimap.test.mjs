import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createLocator} from '../src/jerusalem/locator.ts'

// Minimal DOM surface so the public interface can run in the normal Node suite.
class Element extends EventTarget{
  constructor(tag){super();this.tag=tag}
  children=[]
  attrs={}
  style={}
  writes=0
  append(...nodes){this.children.push(...nodes)}
  setAttribute(name,value){this.attrs[name]=value;this.writes++}
  remove(){this.removed=true}
  all(tag){return [...(this.tag===tag?[this]:[]),...this.children.flatMap(c=>c.all(tag))]}
  fire(type,values){
    const event=Object.assign(new Event(type,{cancelable:true}),values)
    this.dispatchEvent(event)
    return event
  }
}

function setup(t,data={}){
  globalThis.document={createElement:tag=>new Element(tag),createElementNS:(_,tag)=>new Element(tag)}
  t.after(()=>{delete globalThis.document})
  let now=0
  t.mock.method(performance,'now',()=>now)
  t.mock.timers.enable({apis:['setTimeout']})
  const tick=ms=>{now+=ms;t.mock.timers.tick(ms)}
  const moves=[]
  const locator=createLocator({areas:[],buildings:[],roads:[],trees:[],...data},(x,z)=>moves.push([x,z]))
  const {element}=locator,[button]=element.all('button'),[map]=element.all('svg')
  const [world]=map.all('g'),layers=world.all('path')
  const paths=()=>layers.map(p=>p.attrs.d).join('')
  return {...locator,tick,moves,button,map,layers,paths,world}
}

test('north stays up at arbitrary sidebar size, including an eastward camera position',t=>{
  const {element,update,button,map,moves,tick}=setup(t)
  const [link]=element.all('a')
  assert.equal(link.textContent+link.children[0].textContent,'© OpenStreetMap contributors')
  assert.equal(link.href,'https://www.openstreetmap.org/copyright')
  assert.equal(button.type,'button')
  map.getBoundingClientRect=()=>({left:30,top:40,width:450,height:240})
  update(10,-20,200,Math.PI/2)
  assert.match(button.attrs['aria-label'],/north up.*Facing west/)
  assert.ok(map.all('g').some(g=>g.attrs.transform?.includes('rotate(-90)')))
  button.fire('click',{detail:1,clientX:367.5,clientY:70})
  assert.deepEqual(moves,[[110,-100]])
  button.fire('click',{detail:1,clientX:29,clientY:40})
  assert.equal(moves.length,1)
  update(0,0,0,0);tick(200)
  button.fire('click',{detail:1,clientX:480,clientY:160})
  assert.deepEqual(moves.at(-1),[125,0])
  assert.equal(map.all('text').at(-1).textContent,'50 m')
  update(0,0,1e6,Math.PI);tick(200)
  assert.match(button.attrs['aria-label'],/Facing south/)
  button.fire('click',{detail:1,clientX:30,clientY:160})
  assert.deepEqual(moves.at(-1),[-2500,0])
  assert.equal(map.all('text').at(-1).textContent,'1 km')
})

test('arrow keys move in map axes and native button activation advances in view direction',t=>{
  const {update,button,moves}=setup(t)
  update(1,2,0,0)
  for(const key of ['ArrowUp','ArrowRight','ArrowDown','ArrowLeft']){
    assert.ok(button.fire('keydown',{key}).defaultPrevented)
  }
  for(const event of [{key:'Tab'},{key:'ArrowDown',ctrlKey:true},{key:'Enter'}]){
    assert.ok(!button.fire('keydown',event).defaultPrevented)
  }
  button.fire('click',{detail:0})
  assert.deepEqual(moves,[[1,-8],[11,2],[1,12],[-9,2],[1,-8]])
})

test('paths cross cells exactly once, distinguish steps and walls, keep courtyards and simplify with distance',t=>{
  const {update,paths,layers,tick,world}=setup(t,{
    buildings:[{points:[[1,1],[1,9],[9,9],[9,1]],holes:[[[2,2],[3,2],[2,3]]]}],
    areas:[{kind:'garden',points:[[4,1],[4,2],[5,1]]},{kind:'plaza',points:[[6,1],[6,2],[7,1]]}],
    roads:[
      {kind:'primary',width:11,points:[[-900,0],[900,0]]},
      {kind:'steps',width:2,points:[[2,-5],[3,-6]]},
      {kind:'city_wall',width:3,points:[[0,-50],[0,50]]},
      {kind:'footway',width:2,points:[[-10,5],[9.35,5]]},
      {kind:'service',width:4,points:[[NaN,0],[1,1]]},
    ]})
  update(0,0,12,0)
  assert.equal(paths().match(/M-9000 0L9000 0/g)?.length,1)
  assert.ok(layers.some(p=>p.attrs['stroke-dasharray']&&p.attrs.d==='M20 -50L30 -60'))
  assert.match(paths(),/M10 10L10 90L90 90L90 10ZM20 20L30 20L20 30Z/)
  assert.match(paths(),/M-100 50L94 50/)
  assert.match(paths(),/M40 10L40 20L50 10Z/)
  assert.match(paths(),/M60 10L60 20L70 10Z/)
  assert.doesNotMatch(paths(),/NaN/)
  const writes=layers.map(p=>p.writes),transforms=world.writes
  update(0,0,12,Math.PI);tick(200)
  assert.equal(world.writes,transforms)
  update(1,1,12,Math.PI);tick(200)
  assert.deepEqual(layers.map(p=>p.writes),writes)
  update(0,0,3500,0);tick(200)
  assert.match(paths(),/M0 -500L0 500/)
  assert.match(paths(),/M-9000 0L9000 0/)
  assert.doesNotMatch(paths(),/M10 10|M-100 50|M20 -50/)
})

test('coalesces the latest pose at 5 Hz, uses the displayed position for input and cancels pending work',t=>{
  const {update,tick,button,moves,world,dispose,element}=setup(t)
  update(0,0,0,0)
  const first=world.writes
  for(let x=1;x<200;x++){tick(1);update(x,0,0,0)}
  assert.equal(world.writes,first)
  button.fire('keydown',{key:'ArrowRight'})
  tick(1)
  assert.equal(world.writes,first+1)
  button.fire('keydown',{key:'ArrowRight'})
  assert.deepEqual(moves,[[10,0],[209,0]])
  update(NaN,0,20,0)
  tick(200)
  assert.equal(world.writes,first+1)
  update(200,0,0,0)
  update(300,0,0,0)
  dispose();dispose();tick(200);update(400,0,0,0)
  button.fire('keydown',{key:'ArrowRight'})
  button.fire('click',{detail:0})
  assert.equal(world.writes,first+2)
  assert.equal(moves.length,2)
  assert.equal(element.removed,true)
})

test('a 100,000-feature plan is indexed once and distant cells stay unread during local updates',t=>{
  const remote=[[8800,8800],[8801,8801]]
  let reads=0
  const roads=Array.from({length:99999},()=>({kind:'residential',width:6,get points(){reads++;return remote}}))
  roads.push({kind:'pedestrian',width:5,points:[[-300,9],[400,9]]})
  const {update,tick,paths}=setup(t,{roads})
  reads=0
  for(let x=-400;x<=400;x+=100){update(x,0,15,0);tick(200)}
  assert.equal(reads,0)
  assert.equal(paths(),'M-3000 90L4000 90')
})
