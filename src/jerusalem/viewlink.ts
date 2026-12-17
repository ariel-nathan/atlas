import type {Navigator,Stop} from './navigator'
import {clamp} from '../math.ts'
import {findGuide,shows,viewpoint,type Guide} from './journeys.ts'
import type {Reader} from './reader'
import {project,unproject} from './projection.ts'
import {match,primary,readQuery,title,writeQuery,type Entry} from './story.ts'
import type {Destination} from './modern'

export const overview:Stop={x:93,z:-24,range:1560,yaw:-.43,pitch:.82,lift:12}
// The excavated Bronze Age ridge occupies only a small portion of the
// later city. Frame it on first arrival or an explicit return home. Year
// changes deliberately preserve the previous camera for comparison.
export function defaultView(entry:Pick<Entry,'year'>):Stop{
  return entry.year===-1700?{x:471,z:415,range:385,yaw:1.1,pitch:.68,lift:6}:overview
}
export const mapView:Stop={x:48,z:-18,range:1800,yaw:0,pitch:1.565,lift:0}
export function paperView(range?:number):Stop{
  return range?{...mapView,range,x:-610,z:0}:mapView
}
export function fit(stop:Stop){
  // Pulling back in portrait mode can put an eye behind a corridor wall.
  if(stop.fixedEye)return {...stop}
  const width=innerWidth/Math.max(1,innerHeight)
  return {...stop,range:stop.range*Math.max(1,Math.min(2.4,1.1/width))}
}
export function findStop(id:string|null,current:Entry,list:Entry[]):Destination|undefined{
  if(!id)return
  const all=[current,list.at(-1)!,...list]
  for(const entry of all){
    const point=entry.stops.find(s=>s.id===id||s.owner===id)
    if(point)return point
  }
}
function savedView(value:string|null){
  if(!value)return
  const vector=value.split(',').map(Number)
  if(vector.length!==6||!vector.every(Number.isFinite))return
  const [lon,lat,range,yaw,pitch,lift]=vector
  if(Math.abs(lon-35.231)>.11||Math.abs(lat-31.777)>.08)return
  const [x,,z]=project(lon,lat)
  if(Math.max(Math.abs(x),Math.abs(z))>7801)return
  return {x,z,range:clamp(range,2.4,28e6),yaw:yaw%(Math.PI*2),pitch:clamp(pitch,0,1.565),lift:clamp(lift,0,80)}
}
export function configure(params:URLSearchParams,camera:Navigator,reader:Reader){
  const guide=findGuide(params,reader.list)
  const sheet=params.get('sheet')??guide?.journey.sheet
  if(sheet==='city'||sheet==='wide')reader.state.sheet=sheet
  const r=guide?{...guide.chapter.reading,active:params.get('side')==='right'?1 as const:0 as const}:readQuery(params,reader.list)
  const focus=match(reader.list,primary(r))
  const origin=reader.list.find(e=>e.year===Number(params.get('placeYear')))??focus
  const stop=guide?undefined:findStop(params.get('place'),origin,reader.list)
  const saved=savedView(params.get('view'))
  const paper=r.left.map||r.right?.map
  const overviewRange=Math.max(0,...[r.left,r.right].map(f=>f?.map?match(reader.list,f).plate?.overview??0:0))
  let selected=fit(guide?viewpoint(guide):stop??(paper?paperView(overviewRange):defaultView(focus)))
  if(paper&&stop)selected={...selected,range:Math.max(overviewRange*.55,310,selected.range*2),yaw:0,pitch:1.565,lift:0}
  if(params.has('tour'))camera.tour(paper?selected:fit(guide?viewpoint(guide):stop??focus.stops[0]??mapView))
  else if(saved)camera.jump(saved)
  else if(!params.has('orbit'))camera.jump(selected)
  if(camera.current.range>12500&&params.has('at')){
    const [lon,lat]=params.get('at')!.split(',').map(Number)
    if(Number.isFinite(lon)&&Number.isFinite(lat)){
      camera.lon=clamp(lon,-180,180);camera.lat=clamp(lat,-85,85)
    }
  }
  const position=Number(params.get('split'))
  if(guide)reader.state.split=guide.chapter.split
  if(position>0)reader.state.split=clamp(position,.05,.95)
  const sun=Number(params.get('sun'))
  if(sun>=300&&sun<=1140)reader.state.seconds=15*86400+sun*60
  return {r,stop,guide}
}

export function linkTo(camera:Navigator,reader:Reader,place?:Destination,pose=true,guide?:Guide){
  const {state}=reader
  const q=writeQuery(state.selected)
  if(state.sheet&&state.sheet!==(guide?.journey.sheet??'auto')&&(state.selected.left.map||state.selected.right?.map))q.set('sheet',state.sheet)
  if(guide&&shows(guide,state.selected)){
    q.set('story',guide.journey.id)
    if(guide.index)q.set('chapter',String(guide.index+1))
  }
  if(place){
    q.set('place',place.id)
    const anchor=reader.list.find(e=>e.stops.includes(place))
    if(anchor&&anchor.year!==primary(state.selected).year)q.set('placeYear',String(anchor.year))
  }
  if(pose){
    const {x,z,yaw,pitch,range,lift}=camera.current
    const {lon,lat}=unproject(x,0,z)
    q.set('view',[lon.toFixed(7),lat.toFixed(7),range.toFixed(2),yaw.toFixed(5),pitch.toFixed(5),lift.toFixed(2)].join(','))
    if(range>12500)q.set('at',camera.lon.toFixed(6)+','+camera.lat.toFixed(6))
  }
  if(state.selected.right&&state.split!==(guide?.chapter.split??.5))q.set('split',state.split.toFixed(3))
  if(state.seconds%86400!==38160)q.set('sun',String(Math.round(state.seconds%86400/60)))
  const href=new URL(location.href)
  href.search=q.toString()
  return href
}
export function caption(r:Reader['state']['selected']){
  return 'Atlas · Jerusalem · '+title(r.left)+(r.right?' / '+title(r.right):'')
}
