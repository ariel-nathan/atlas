import type {Layout,Plot,Point,Field} from '../layout.ts'
import {mix,smooth} from '../math.ts'
import {groundScale as k} from '../earth/geodesy.ts'
import type {Survey} from '../earth/survey.ts'
import {hit,network,rect,scatter} from './streets.ts'
import {channelStage,channelBridges,waterHeight,grid,castle,townWall,oldWall,riverWall,inside,distToLine,oldChannel,series,stoneCrossing,streetPlan,timberCrossing,linePoint} from './plan.ts'
import type {Street} from './plan.ts'

export type AmboiseLayout=Layout&{channels:ReturnType<typeof channelBridges>;survey:Survey;streets:Street[];historical:NonNullable<Layout['historical']>}
export function deck(bridge:Point[],t:number){
  const stone=bridge===stoneCrossing
  return mix(stone?8.65:8.3,stone?7.18:8.48,t)+Math.sin(t*Math.PI)*(stone?.62:.22)
}
export function buildAmboise(survey:Survey):AmboiseLayout {
  const streets=streetPlan()
  const {route,edges}=network(streets)
  const roads=streets.map(l=>l.points),roadWidths=streets.map(l=>l.width)
  const bridges=[stoneCrossing,timberCrossing]
  const height=survey.height
  const channels=channelBridges(streets)
  const walkHeight=(x:number,z:number)=>{
    const h=height(x,z)
    if(x>71&&x<151&&z<-142&&z> -206){
      const u=(x-116)*.882-(z+163)*.471, v=(x-116)*.471+(z+163)*.882
      if(Math.abs(u)<26.95&&v>=-18.41&&v<=-11.5)return Math.max(h,1.51)
    }
    if(x>316&&x<344.4&&Math.abs(z+78*k)<2.87)return Math.max(h,43.97+(x-316)*.022)
    if(z<-125&&z>-580&&x<83&&x>-196){
      for(const b of bridges){
        const {d,t}=linePoint(x,z,b[0],b[1])
        if(d<9.6)return Math.max(h,deck(b,t)+.03)
      }
    }
    if(x>=-404&&x<=711&&z>=-103&&z<502&&h<6.74){
      const d=oldChannel(x,z)
      if(d<2.5)return Math.max(h,mix(6.22,h,smooth(.55,2.5,d)))
    }
    return h
  }
  const dry=(x:number,z:number)=>{
    const ground=height(x,z)
    if(ground>5.8)return true
    if(z<-124&&z>-580){
      if(ground>waterHeight(x,z)+.26)return true
      return walkHeight(x,z)>waterHeight(x,z)+.33
    }
    if(ground>channelStage(x)+.53)return true
    return channels.some(b=>{
      const dx=x-b.x,dz=z-b.z
      return Math.abs(dx*b.c-dz*b.s)<b.span*.5+.22&&Math.abs(dx*b.s+dz*b.c)<b.w*.5-.08
    })
  }
  const bank=(x:number,z:number):Point|undefined=>{
    if(dry(x,z))return
    // Find the nearest dry ledge, including timber and stone decks. Most
    // corrections are one small step sideways after a crowd interaction.
    for(const d of [.18,.39,.74,1.16,1.74,2.44,3.26,4.2,5.5,7])for(let i=0;i<12;i++){
      const theta=i*Math.PI/6,x1=x+Math.cos(theta)*d,z1=z+Math.sin(theta)*d
      if(dry(x1,z1))return [x1,z1]
    }
  }
  const plots:Plot[]=[],fields:Field[]=[],sights:Record<number,string>={},stops:Record<number,Point>={},through:number[]=[]
  const add=(kind:string,p:Field,pad?:number)=>{
    const plot:Plot={...p,kind,id:plots.length,y:pad??walkHeight(p.x,p.z)}
    plots.push(plot)
    return plot
  }
  const place=(name:string,kind:string,x:number,z:number,w:number,d:number,yaw:number,stop:Point,base?:number)=>{
    const p=add(kind,rect(x*k,z*k,w,d,yaw),base)
    sights[p.id]=name
    stops[p.id]=grid(...stop)
    return p
  }
  // The doors of workplaces are distinct from their geometric centres.
  place('council','hall',12,-82,13,8,-.58,[9,-76])
  place('parish','temple',-36.4,-36.1,17.4,43,-.84,[-52,-18],6.92)
  place('market','market',44,-40,14,5.2,-.08,[44,-34],8.6)
  place('port','dock',126,-160,13,5.1,.50,[109,-176],4.5)
  place('lodge','workshop',151,-142,10,5.8,.53,[155,-137],8.45)
  place('store','granary',-2,-70,10,7,-.56,[-8,-65])
  place('clerk','school',-25,-18,7,7,.66,[-21,-13],6.36)
  place('mill','mill',-13,-7,8.8,7.3,2.18,[-5.95,-5.1],6.43)
  place('stone','mine',174,-157,10,6,.52,[171,-148],7.79)
  place('farm','farm',-242,243,12,8,3.24,[-240,237])
  place('barn','farm',145,249,14,8,3.26,[145,243])
  const gate=place('gate','gate',-2,3,7.1,5.7,-.556,[-4,7],6.3)
  through.push(gate.id)
  place('chapel','chapel',129,-33,10.3,13.3,-.17,[112,-20],31.6)
  place('keep','castle',107,-75,56,35,.376,[81,-94],31.4)
  place('hall','castle',150,-109,34,15,.386,[157,-88],31.8)
  place('virtues','castle',172,-42,49,13.4,-.215,[172,-62],32.45)
  place('minimes','tower',169,-133,20.8,20.8,-2.7,[159,-143],8.4)
  place('collegiate','chapel',221,-82,15,41,1.72,[245,-78],34)
  place('denis','temple',-411,306,21.4,54,-1.46,[-446,300],13.85)
  place('garconnet','tower',78,-74,10.4,10.4,-1.23,[71,-82],8.8)
  through.push(place('lions','gate',313,-78,15,10,Math.PI*.5,[299,-78],43.9).id)
  place('garden','worksite',226,-137,64,27,.43,[215,-109],35)
  place('yard','workshop',165,-22,11,5,-.19,[165,-15],9.1)

  const reserves=[
    rect(34,-38,41,15,-.14),rect(85,-34,55,14,-.15),
    rect(145,-25,65,13,-.19),rect(-410,305,60,46,.12),
    rect(121,-161,60,14,.48),rect(367,-57,100,102,0),rect(165,-144,30,17,.47),
    rect(-65,-6,9,33,-.45),rect(-44,2,11,18,.4)
  ]
  const valid=(p:Field)=>{
    const {x,z,w,d}=p
    if(height(x,z)<4.8||inside(x,z,castle)||reserves.some(r=>hit(p,r)))return false
    if(z< -95&&x<100&&x>-220||x>530||z>390)return false
    if(x>65&&x<395&&z<40&&distToLine(x,z,castle)<6.5)return false
    if(edges.some(e=>hit(p,e.bounds,.2)))return false
    if(plots.some(other=>hit(p,other)))return false
    for(const line of [townWall,oldWall,riverWall]){
      if(distToLine(x,z,line)<Math.max(w*.48,Math.min(4.6,d*.48))+1.2)return false
    }
    if(oldChannel(x,z)<Math.max(w,d)*.51)return false
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    for(const i of [-1,1])for(const j of [-1,1]){
      const u=x+c*i*w*.5+s*j*d*.5, v=z-s*i*w*.5+c*j*d*.5
      if(height(u,v)<3.4||Math.abs(height(u,v)-height(x,z))>2.05)return false
    }
    return true
  }
  scatter(edges,p=>{
    const n=plots.length
    const type=n%17===6?'workshop':n%33===18?'granary':'home'
    // Grade the floor at the street entrance, not the rear of the house.
    add(type,p,walkHeight(p.x+Math.sin(p.yaw)*p.d*.49,p.z+Math.cos(p.yaw)*p.d*.49)+.055)
  },valid)
  const strips:Field[]=[
    rect(-230,274,30,37,3.19),rect(-264,275,26,39,3.16),rect(-301,313,24,46,.03),
    rect(-360,368,28,34,-1.49),rect(-396,390,33,34,3.04),
    rect(155,292,30,36,-1.06),rect(206,276,44,35,3.35),
    rect(256,298,39,34,3.42),rect(287,326,44,42,-1.48),
    rect(310,284,32,30,3.11),rect(76,307,33,34,1.02),rect(62,357,35,38,2.98)
  ]
  for(const f of strips)if(!plots.some(p=>hit(p,f)))fields.push(f)
  const seats:Point[]=[],stalls:Point[]=[],fishing:Point[]=[]
  for(let i=0;i<104;i++){
    let q:Point
    if(i%4===0)q=[45+Math.cos(i*4.7)*15,-33+Math.sin(i)*2.7]
    else if(i%4===1)q=[95+Math.cos(i*.3)*24,-26+Math.sin(i)*3.4]
    else if(i%4===2)q=[120+i*.68,-24+i*.12]
    else q=[83+i*.54,-122-i*.24]
    seats.push(grid(...q))
  }
  for(let i=0;i<32;i++){
    const a=i*2.39996,r=1+(i%8)*.69
    seats.push(grid(34+Math.sin(a)*r*1.51,-32+Math.cos(a)*r*.66))
  }
  for(let i=0;i<24;i++)seats.push(grid(64+i*1.44,-35+i*.19))
  for(let i=0;i<7;i++)stalls.push(grid(37+i*2.4,-36.7+i*.2))
  for(let i=0;i<28;i++)fishing.push(grid(84+i*1.74,-161.6-i*.921))
  const timber=series([[324,-260],[349,-269],[442,-313],[455,-319],[497,-345],[523,-362],[565,-380]])
  const historical={sights,stops,seats,stalls,timber,fishing,through,dry,bank}
  return {channels,survey,streets,historical,plots,roads,roadWidths,paths:[],fields,bridges,height,walkHeight,route,
    riverX:z=>-1.91*(z+230),riverWidth:()=>350}
}
