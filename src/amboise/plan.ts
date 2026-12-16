import type {Point} from '../layout.ts'
import {clamp,mix,smooth} from '../math.ts'
import {groundScale as k} from '../earth/geodesy.ts'

// Coordinates below are offsets from 548000 E, 6703300 N on the Lambert-93
// grid. Building dimensions are real metres. See docs/research/amboise-1495.md.
export const grid=(x:number,z:number):Point=>[x*k,z*k]
export const series=(raw:Point[])=>raw.map(([x,z])=>grid(x,z))
export function linePoint(x:number,z:number,a:Point,b:Point){
  const dx=b[0]-a[0], dz=b[1]-a[1]
  const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))
  const px=a[0]+dx*t,pz=a[1]+dz*t
  return {x:px,z:pz,t,d:(px-x)**2+(pz-z)**2}
}
export function distToLine(x:number,z:number,line:Point[]){
  let d=Infinity
  for(let i=1;i<line.length;i++)d=Math.min(d,linePoint(x,z,line[i-1],line[i]).d)
  return Math.sqrt(d)
}
export function inside(x:number,z:number,path:Point[]){
  let test=false
  for(let i=0,j=path.length-1;i<path.length;j=i++){
    const a=path[i],b=path[j]
    if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])test=!test
  }
  return test
}
export const castle=series([[76,-75],[104,-92],[130,-106],[157,-118],[180,-126],[279,-182],[293,-147],[299,-133],[313,-83],[313,-76],[321,-9],[283,-14],[248,-17],[217,-23],[199,-25],[158,-30],[125,-38],[98,-46],[85,-51],[76,-75]])
export const amasse=series([[-109,-99],[-105,-60],[-84,-41],[-74,-27],[-53,-10],[-23,-6],[-6,1],[1,6],[24,20],[47,30],[91,43],[151,59],[202,73],[271,94],[329,99],[367,124],[396,174],[411,214],[440,256],[479,251],[517,254],[543,325],[581,401],[638,463],[658,483],[700,496]])
export const outerWater=series([[-392,-80],[-379,-45],[-321,-53],[-263,-48],[-211,-32],[-164,14],[-126,55],[-73,111],[-15,152],[47,195],[113,190],[165,179],[187,113],[202,73]])
export const townWall=series([[-57,-29],[-100,-1],[-137,18],[-156,37],[-133,64],[-92,110],[-77,138],[-44,119],[-23,103],[9,81],[27,64],[40,28]])
export const oldWall=series([[-59,-31],[-28,-10],[-1,3],[21,16],[40,24],[99,39],[148,53],[210,66],[270,84],[297,24],[322,-46]])
export const riverWall=series([[-35,-65],[-9,-77],[25,-102],[56,-124],[89,-142],[132,-165],[173,-188],[236,-218],[264,-229]])
// Left bank to Saint-Jean lay upstream of the present crossing. Its second
// section was wooden. The exact approaches and spans are reconstructed.
export const stoneCrossing=series([[72,-141],[-20,-333]])
export const timberCrossing=series([[-90,-375],[-182,-558]])
export const centreLine=series([[-830,42],[-535,-97],[-298,-176],[-142,-203],[1,-243],[143,-310],[430,-455],[710,-663],[1060,-914]])
export const island=series([[-225,-303],[-142,-290],[-43,-307],[100,-369],[252,-430],[440,-500]])
export function waterHeight(x:number,z:number){return .44+.00079*(.84*x-.52*z)}
export function oldChannel(x:number,z:number){
  if(x< -410||x>720||z< -110||z>510)return 100
  return Math.min(distToLine(x,z,amasse)-2.55,distToLine(x,z,outerWater)-2)
}
export const channelStage=(x:number)=>clamp(3.54+.0021*x+.0047*Math.max(0,x-275),.5,6.5)-clamp((-x-65)/37)*2.6
// A modelled access on the steep eastern slope, using the profile of the
// surviving high route. Each entry is east, south and height above datum.
export const climb=[
  [341,36,14.1],[349,13,21.8],[352,6,25.6],[367,0,35.65],[367,-17,44.28],
  [383,-22,45.16],[370,-49,45.25],[353,-78,44.76],[340,-78,44.5],
  [313,-78,43.9],[290,-78,40.44],[275,-78,37.98],[264,-70,36.92],[251,-61,35.3]
].map(([x,z,h])=>({p:grid(x,z),h}))
export function entryProfile(x:number,z:number,h:number){
  let d=Infinity,rise=h
  for(let i=1;i<climb.length;i++){
    const a=climb[i-1],b=climb[i],q=linePoint(x,z,a.p,b.p)
    if(q.d<d){d=q.d;rise=mix(a.h,b.h,q.t)}
  }
  const width=z< -66&&x>300?6.1:1.5
  return mix(rise,h,smooth(width,width+5,Math.sqrt(d)))
}
const approaches=[
  [...stoneCrossing[0],8.65],[...stoneCrossing[1],7.18],
  [...timberCrossing[0],8.3],[...timberCrossing[1],8.48]
]
export function grade(x:number,z:number,h:number) {
  // Smooth modern roads out of the river landing and keep reconstructed
  // earthworks local. The rest of the elevation field comes from the survey.
  if(x> -480&&x<726&&z> -588&&z<515){
    if(x>=65&&x<360&&z<2&&z> -195){
      const d=distToLine(x,z,castle)
      const platform=31.45+Math.max(0,x-137)*.029
      const on=inside(x,z,castle)
      if(on)h=mix(platform,Math.max(h,platform),smooth(234,335,x))
      if(!on&&d<8&&x<285){
        const footing=7.8+.015*Math.max(0,x-84)
        h=mix(footing,Math.min(h,platform-1),smooth(1.5,8,d))
        if(d>2)h=Math.min(h,footing+1.7+(d-2)*1.22)
      }
      if(!on&&z< -115&&x>137&&x<196){
        const toTower=Math.hypot(x-169*k,z+133*k)
        h=mix(h,8.3,Math.max(smooth(7,12,d)*(1-smooth(14,24,toTower)),1-smooth(10.5,14.3,toTower)))
      }
    }
    // The modern embankment is absent at the gate and at the foot of
    // Saint-Hubert. Continue the lower market terrace along rue de la
    // Concorde up to the masonry instead of inheriting a modern ramp.
    if(x>18&&x<235&&z> -56&&z<15){
      const street=-35.8+(x-22)*.176
      const mixIn=smooth(18,40,x)*(1-smooth(193,235,x))
        *smooth(-20,-12,z-street)*(1-smooth(2,9,z-street))
      if(mixIn>0&&!inside(x,z,castle)){
        const base=8.55+Math.max(0,x-50)*.0107
        h=mix(h,base+.115*smooth(-10,2,z-street),mixIn)
      }
    }
    if(x>235&&x<400&&z>-100&&z<47){
      h=entryProfile(x,z,h)
      // Dry ditch below the timber approach. Leave a stone abutment at each end.
      if(x>316&&x<345&&z< -41){
        const cut=smooth(316,324,x)*(1-smooth(336,345,x))*smooth(-100,-92,z)*(1-smooth(-54,-41,z))
        h=mix(h,Math.min(h,36.6),cut)
      }
    }
    // Earthen abutments carry the deck height into the street.
    if(z< -120)for(let i=0;i<approaches.length;i++){
      const [u,v,y]=approaches[i]
      if(Math.abs(u-x)<14&&Math.abs(v-z)<14){
        const handover=1-smooth(3.4,13.44,Math.hypot(u-x,v-z))
        h=mix(h,y,handover)
      }
    }
    const channel=oldChannel(x,z)
    if(channel<2)h=mix(channelStage(x)-.6,h,smooth(-1.55,1.5,channel))
    // Gentle slipway leading down to the Petit-Fort landing.
    const wharf=(x-116)*.882-(z+163)*.47
    const along=(x-116)*.47+(z+163)*.882
    const weight=(1-smooth(32,42,Math.abs(wharf)))*smooth(-69,-48,along)*(1-smooth(11,21,along))
    h=mix(h,clamp(3.65+.20*along,.09,7.78),weight)
  }
  return h
}

export type Street={points:Point[];width:number;frontage:number;bridge?:boolean}
export function streetPlan():Street[]{
  const result:Street[]=[]
  // Frontage 1 and 2 refer to the two sides of a street, 3 to both.
  const road=(width:number,frontage:number,points:Point[])=>result.push({width,frontage,points:series(points)})
  const bridge=(width:number,points:Point[])=>result.push({width,frontage:0,points,bridge:true})
  // Gate, rue Blésienne, the way to the bridges, and the market.
  road(5,3,[[-758,265],[-535,212],[-412,192],[-332,171],[-273,145],[-223,124],[-168,102],[-124,82],[-87,60],[-55,49],[-27,36],[-15,22],[-2,3],[9,-15],[22,-36],[34,-57],[51,-73],[83,-94],[116,-112],[139,-123],[151,-131],[179,-146],[217,-166],[251,-183],[297,-211],[369,-239],[406,-258],[422,-271],[454,-293],[477,-301],[523,-330],[550,-345]])
  road(5.7,1,[[22,-36],[50,-28],[83,-23],[112,-20],[145,-15],[174,-10],[204,-4],[236,4],[274,14],[300,22],[341,36],[383,55],[421,75],[475,104],[505,127],[525,141]])
  road(3.1,3,[[-2,3],[20,2],[55,9],[91,17],[135,26],[182,36],[224,48],[270,60],[300,65],[341,36]])
  road(3,3,[[91,17],[88,29],[83,40],[74,53],[60,68],[35,86],[16,99],[-22,117],[-64,136],[-111,155],[-165,170],[-211,186],[-261,199],[-319,209],[-390,220],[-412,238]])
  road(3.4,3,[[91,17],[94,1],[96,-11],[112,-20]])
  road(2.6,3,[[182,36],[188,14],[190,6],[204,-4]])
  road(2.7,3,[[270,60],[274,36],[274,14]])
  road(3.1,3,[[55,9],[48,24],[33,47],[24,61],[16,71],[16,99]])
  road(4.6,3,[[-27,36],[-43,24],[-60,16],[-87,25],[-122,40],[-165,62],[-212,83],[-250,99],[-290,113],[-352,138],[-412,157],[-512,176]])
  road(3,3,[[-87,60],[-99,47],[-122,40],[-140,13],[-152,-4],[-186,-21]])
  road(3.1,3,[[-124,82],[-113,99],[-99,116],[-79,127],[-64,136],[-45,159],[-26,184],[-14,228],[2,283],[10,356]])
  road(4.1,3,[[-27,36],[-3,58],[16,71],[35,86],[52,110],[73,147],[90,179],[100,231],[126,291],[168,332],[220,367]])
  road(3.6,3,[[9,-15],[-11,-25],[-19,-41],[-6,-55],[15,-69],[30,-90],[50,-111],[72,-141]])
  road(4.9,3,[[22,-36],[3,-49],[-6,-55],[-22,-72],[10,-90],[30,-90]])
  road(3.1,3,[[-60,16],[-71,-4],[-83,-28],[-95,-48]])
  road(3.1,2,[[-60,16],[-46,5],[-32,-13],[-19,-22],[-11,-25]])
  road(2.8,0,[[-60,16],[-50,-12],[-43,-21]])
  road(3.8,3,[[-87,60],[-82,84],[-64,107],[-64,136]])
  road(2.8,3,[[-55,49],[-37,74],[-22,93],[-22,117]])
  road(4.2,2,[[-186,-21],[-127,-38],[-95,-48],[-71,-55],[-48,-64],[-22,-72]])
  road(4.9,0,[[30,-90],[51,-73]])
  road(4,0,[[72,-141],[94,-151],[116,-162],[147,-177],[192,-198],[251,-224],[330,-261],[412,-299],[516,-356],[574,-389]])
  road(3.8,0,[[72,-141],[83,-115],[83,-94]])
  road(3,0,[[116,-162],[127,-140],[139,-123]])
  road(4,0,[[147,-177],[155,-162],[163,-151],[179,-146]])
  road(3.2,0,[[217,-166],[210,-183],[192,-198]])
  bridge(5.4,stoneCrossing)
  road(4.8,3,[[-20,-333],[-45,-346],[-68,-362],[-90,-375]])
  road(3.1,3,[[-170,-321],[-114,-329],[-45,-346],[20,-371],[82,-404],[151,-447]])
  bridge(5.2,timberCrossing)
  road(5.5,3,[[-182,-558],[-195,-587],[-208,-615],[-243,-678],[-263,-799]])
  road(3.5,3,[[-372,-521],[-285,-553],[-195,-587],[-134,-623],[-58,-696]])
  // Upper court access. The eastern approach is a reconstruction.
  result.push({width:2.9,frontage:0,points:climb.map(a=>a.p)})
  road(3.5,0,[[251,-61],[229,-57],[193,-58],[172,-63],[153,-66],[144,-61]])
  road(2.9,0,[[172,-63],[183,-87],[185,-110],[207,-109],[235,-109],[254,-122]])
  road(3.1,0,[[264,-70],[275,-97],[254,-122]])
  road(2.55,0,[[153,-66],[155,-89],[169,-94],[183,-87]])
  // Saint-Denis faubourg and the eastern road.
  road(4.5,3,[[-165,62],[-168,102],[-165,141],[-165,170],[-143,206],[-112,226],[-97,266],[-90,318]])
  road(3.6,3,[[-250,99],[-223,124],[-211,155],[-211,186],[-193,220],[-185,275],[-173,330]])
  road(4,3,[[-352,138],[-332,171],[-319,209],[-322,242],[-316,291],[-295,345]])
  road(4.4,3,[[-535,212],[-467,242],[-412,238],[-362,258],[-322,242],[-253,232],[-193,220],[-143,206],[-88,210],[-14,228],[48,236],[100,231],[156,236],[266,262],[346,272],[494,261]])
  road(4.2,3,[[-412,192],[-412,238],[-446,277],[-454,300],[-462,348],[-478,422]])
  road(4.2,3,[[-454,300],[-510,313],[-585,340],[-685,380]])
  road(3.4,3,[[-322,242],[-361,288],[-370,319],[-397,350],[-462,348]])
  road(3.2,3,[[182,36],[175,68],[175,103],[165,158],[156,199],[156,236]])
  road(3.6,3,[[300,65],[311,93],[339,118],[347,145],[346,197],[346,272]])
  road(3.2,3,[[421,75],[401,116],[409,176],[456,216],[494,261]])
  return result
}


// Share crossing footprints between the rendered decks and the crowd.
export function channelBridges(streets:Street[]){
  const sites:{x:number;z:number;span:number;w:number;central:boolean;angle:number;c:number;s:number}[]=[]
  for(const street of streets){
    const line=street.points
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1]
      for(const water of [amasse,outerWater])for(let k=1;k<water.length;k++){
        const c=water[k-1],d=water[k]
        const ux=d[0]-c[0],uz=d[1]-c[1]
        const determinant=dx*uz-dz*ux
        if(Math.abs(determinant)<.001)continue
        const t=((c[0]-a[0])*uz-(c[1]-a[1])*ux)/determinant
        const q=((c[0]-a[0])*dz-(c[1]-a[1])*dx)/determinant
        if(t<0||t>1||q<0||q>1)continue
        const x=a[0]+t*dx,z=a[1]+t*dz
        if(sites.some(p=>Math.hypot(x-p.x,z-p.z)<5.4))continue
        const w=street.width+.21
        const span=clamp(9.22/Math.abs(determinant)*Math.hypot(dx,dz)*Math.hypot(ux,uz),9.3,23.4)
        const central=Math.hypot(x,z)<10
        const angle=Math.atan2(-dz,dx)
        sites.push({x,z,w,span,central,angle,c:Math.cos(angle),s:Math.sin(angle)})
      }
    }
  }
  return sites
}