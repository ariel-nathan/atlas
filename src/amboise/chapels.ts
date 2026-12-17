import {type Masonry,type Rng,type Plot,tone} from '../buildings/geometry.ts'
import {arch,door,roof,walls} from '../buildings/details.ts'
import {block,pinnacle,lancet,spire,royal,white,old,glass,slate,chalk} from './craft.ts'

function crucifix(m:Masonry,x:number,y:number,z:number,height:number){
  const gold=0xc9a35e
  m.box(x,y,z,.09,height,.092,gold)
  m.box(x,y+height*.64,z,height*.54,.093,.093,gold)
}
function rose(m:Masonry,x:number,y:number,z:number,r:number){
  const ring=(radius:number,c:number,d:number)=>{
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,b=(i+1)*Math.PI/8
      m.face([x,y,z+d],[x+radius*Math.cos(a),y+radius*Math.sin(a),z+d],[x+radius*Math.cos(b),y+radius*Math.sin(b),z+d],null,c)
    }
  }
  ring(r+.24,old,0);ring(r+.16,white,.01);ring(r,glass,.032)
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    const px=x+r*.93*Math.cos(a),py=y+r*.93*Math.sin(a)
    m.beam([x,y,z+.062],[px,py,z+.062],r*.071,white)
    m.beam([px,py,z+.062],[x+r*.93*Math.cos(a+.6283),y+r*.93*Math.sin(a+.6283),z+.062],r*.10,white)
  }
  ring(.22*r,white,.13);ring(.13*r,0x925446,.15)
}
function buttress(m:Masonry,x:number,h:number,depth:number,fine:boolean){
  block(m,x,-.94,.44,.91,h*.48+1,.96,0xcdbda0)
  block(m,x,h*.48,.31,.69,h*.49,.69)
  m.taper(x,h*.46,.41,.97,1.15,.5,.6,.6,white,old)
  m.taper(x,h*.94,.31,.8,.96,.82,.62,.18,white,old)
  for(const y of [h*.28,h*.69,h*.83])block(m,x,y,.38,.84,.165,.92,white)
  if(fine)pinnacle(m,x,h-.13,depth,2.2,.28)
}
function steeple(m:Masonry,r:Rng,w:number,h:number,peak:number){
  block(m,0,-.56,0,w,h+.56,w)
  for(const y of [h*.48,h*.78,h-.31])block(m,0,y,0,w+.5,.24,w+.5,white)
  walls(m,w,w,(span)=>{
    for(const x of [-span*.18,span*.18]){
      arch(m,x,h*.79,.08,w*.255,h*.17,0x94846c)
      arch(m,x,h*.79,.10,w*.187,h*.16,0x292725)
      for(let l=0;l<6;l++)m.panel(x,h*.8+l*h*.017,.14,w*.17,.105,0x574633)
    }
    lancet(m,0,h*.53,w*.14,h*.16,true)
    m.box(0,h-.53,.13,w+.38,.12,.4,old)
  })
  m.material=10
  m.taper(0,h,0,w+.55,w+.55,peak*.26,w*.53,w*.53,slate,tone(slate,.71))
  m.material=0
  spire(m,0,h+peak*.24,0,w*.387,peak*.84,8)
  crucifix(m,0,h+peak*1.08,0,1.42)
}
export function church(m:Masonry,p:Plot,r:Rng,id:string) {
  const denis=id==='denis',collegiate=id==='collegiate'
  const {w,d}=p
  const h=denis?14.32:collegiate?12.34:11.82
  const span=denis?w*.62:w*.91,len=d-(denis?7:4),height=span*.53
  block(m,0,-3.4,0,w+.56,3.87,d,old,0x756950)
  block(m,0,0,0,span,h,len)
  for(const y of [1.2,h-.95,h-.32])block(m,0,y,0,span+.42,.22,len+.32,white)
  m.at(0,0,0,0,()=>roof(m,royal,r,span,len,h+.06,height,0,.29))
  for(const s of [-1,1]){
    const edge=span*.5*s
    m.at(edge,0,0,s*Math.PI*.5,()=>{
      const n=denis?8:7
      for(let j=0;j<n;j++){
        const x=(j+.5-n*.5)*len/n
        lancet(m,x,denis?8.71:3.18,denis?1.65:2.25,denis?4.2:6.86,denis)
      }
      if(!denis)for(let j=0;j<=n;j++)buttress(m,(j/n-.5)*len,h,.25,false)
    })
    if(denis){
      block(m,s*w*.385,0,0,w*.26,7.1,len-.84)
      m.material=10
      m.face([edge,10,-len*.5],[edge,10,len*.5],[s*(w*.5+.31),7,len*.5],[s*(w*.5+.31),7,-len*.5],slate)
      m.material=0
      m.at(s*w*.513,0,0,s*Math.PI*.5,()=>{
        for(let j=-3;j<=3;j++){
          buttress(m,j*5.6-2.8,7,.3,false)
          lancet(m,j*5.6,1.86,1.8,4.51,true)
        }
      })
    }
  }
  m.at(0,0,len*.5,0,()=>{
    door(m,royal,0,.29,3.17,4.94,true)
    rose(m,0,8.64,.09,1.83)
    for(const s of [-1,1]){
      buttress(m,s*span*.41,h,.3,!denis)
      m.beam([0,h+height+.43,.077],[s*(span*.5+.32),h-.1,.077],.33,white)
      if(!denis)lancet(m,s*span*.274,3.2,1.34,5.5)
    }
    lancet(m,0,h+.57,1.42,2.62)
    crucifix(m,0,h+height+.19,.0,1.67)
    for(let j=0;j<4;j++)block(m,0,-.37+j*.16,.9-.24*j,5-j*.15,.19,1.88-j*.39)
  })
  const rr=span*.44
  m.at(0,0,-len*.5+rr*.32,0,()=>{
    m.material=14
    m.drum(0,-1.5,0,rr,h+.94,rr,chalk,10,old)
    m.material=10;m.drum(0,h-.61,0,rr+.35,height*.84,.14,slate,10);m.material=0
    for(let j=-2;j<=2;j++){
      const a=Math.PI+(j+.5)*Math.PI/5
      m.at(rr*Math.sin(a)*.953,0,rr*Math.cos(a)*.953,a,()=>{
        lancet(m,0,3.2,1.93,6.28)
        buttress(m,-rr*.29,h-1,.34,false)
      })
    }
  })
  if(denis||collegiate){
    const transept=denis?37:24
    block(m,0,0,-len*.22,transept,h-1,10)
    m.at(0,0,-len*.22,Math.PI*.5,()=>roof(m,royal,r,10,transept,h-1,6.35,0,.23))
    for(const sign of [-1,1])m.at(sign*transept*.5,0,-len*.22,sign*Math.PI*.5,()=>rose(m,0,h*.56,.06,1.77))
    m.at(0,h*.67,-len*.22,0,()=>steeple(m,r,denis?8:6.14,denis?13.55:10.98,denis?8.21:8.85))
  }else{
    // Avoid the tall rebuilt modern tower. A modest timber roof turret is conjectural.
    spire(m,0,h+height-1.5,len*.19,1.64,5.08,8)
    crucifix(m,0,h+height+3.72,len*.19,1.12)
  }
}

export function saintHubert(m:Masonry,r:Rng){
  // The Saint-Sépulcre substructure and the smaller upper chapel have different
  // volumes. The current nineteenth-century additions are intentionally omitted.
  const base=-24.3,w=6.7,d=11.6,h=9.1
  block(m,0,base,0,w+.78,-base,d+.6,chalk,0x958367)
  block(m,0,base,1.2,11.1,-base,5.16,chalk,0x94846d)
  m.material=14;m.drum(0,base,4.77,3.78,-base,3.78,chalk,8,old);m.material=0
  block(m,0,-.37,0,w,h+.37,d,white,0xc8b697)
  block(m,0,0,1.2,10.41,h,4.65,white)
  m.at(0,0,0,0,()=>roof(m,royal,r,w,d,h,4.64,0,.17))
  m.at(0,0,1.2,Math.PI*.5,()=>roof(m,royal,r,4.65,10.52,h,3.81,0,.16))
  const rr=3.42
  m.at(0,0,4.86,0,()=>{
    m.material=14;m.drum(0,-.41,0,rr,h+.34,rr,white,8,chalk);m.material=0
    m.material=10;m.drum(0,h,0,rr+.28,4.26,.34,slate,8);m.material=0
    for(let j=-2;j<2;j++){
      const a=(j+.5)*Math.PI*.25
      m.at(rr*Math.sin(a)*.922,0,rr*Math.cos(a)*.922,a,()=>{
        lancet(m,0,2.33,1.84,5.82)
        for(const y of [-11,-.31,.36,8.52,9.1])block(m,0,y,.16,2.93,.24,.44,white)
        buttress(m,-1.31,h,.25,true)
        block(m,-1.37,-21.75,.29,.81,21.84,.68)
        if(j%2===0)arch(m,.03,-7,.56,.47,1.48,glass)
      })
    }
  })
  for(const s of [-1,1]){
    m.at(s*w*.5,0,-3.21,s*Math.PI*.5,()=>{
      lancet(m,0,2.12,2.33,5.94)
      buttress(m,-2.24,h,.23,true)
      buttress(m,2.08,h,.23,true)
    })
    m.at(s*5.21,0,1.2,s*Math.PI*.5,()=>{
      lancet(m,0,2.3,2.34,5.78)
      for(const x of [-2.19,2.19])buttress(m,x,h,.34,true)
      for(let i=-1;i<=1;i++)pinnacle(m,i*1.75,h+.09,.18,1.77,.26)
    })
  }
  m.at(0,0,-d*.5,Math.PI,()=>{
    door(m,royal,0,0,2.45,4.4,true);rose(m,0,6.64,.1,1.33)
    for(const side of [-1,1])buttress(m,side*3,h,.12,true)
  })
  spire(m,0,h+2.36,1.2,1.33,6.5,8)
  crucifix(m,0,h+9,1.2,1.39)
}
