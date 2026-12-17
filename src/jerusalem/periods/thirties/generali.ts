import type { M } from './craft.ts'
import type { Point } from '../../types.ts'
import { ash, block, edge, glass, iron, light, pale, row, shade, stone, terrace, windowArch } from './craft.ts'

/** 9.B, corner of Jaffa Road and Princess Mary Avenue. The source
 * viewport is (885,1265) enlarged 1.84 times. Kluger D11-039 gives
 * the deep, square upper bays over a rusticated ground floor. */
const point=(x:number,z:number):Point=>[(x-272)*625/(1244*1.84),(z-292)*625/(1244*1.84)]
const cut=point(195,234),apex=point(223,207),east=point(367,289)
const south=point(316,381),bend=point(259,351)
const court=[point(265,292),point(279,278),point(315,300),point(292,336)]

function balcony(m:M,w:number,y:number){
  block(m,0,y,.6,w,.24,1.38,pale)
  for(const h of [.37,1.24])block(m,0,y+h,1.22,w,.068,.083,iron,0)
  row(11,(w-.2)/10,x=>block(m,x,y+.24,1.22,.052,.99,.059,iron,0))
}

/** A distant outline of the winged crest and its plinth. */
function crest(m:M){
  block(m,0,19.04,-1.36,3.46,.78,1.21,stone)
  block(m,0,19.82,-1.36,3.69,.23,1.42,pale)
  for(const x of [-.97,-.6,.88,1.13])block(m,x,20.05,-1.27,.29,.69,.69,pale)
  m.material=14
  m.sphere(.07,20.83,-1.31,1.39,.51,.51,pale,8)
  m.sphere(-1.17,21.25,-1.19,.49,.49,.53,pale,8)
  for(const z of [-1.71,-1.03]){
    m.tri([-.64,21.11,z],[1.73,21.66,z],[-.63,22.13,z],stone)
    m.beam([-.63,22.1,z],[1.73,21.66,z],.13,pale)
  }
}

export function generali(m:M){
  for(const part of [
    [cut,apex,court[1],court[0]],
    [apex,east,court[2],court[1]],
    [east,south,court[3],court[2]],
    [south,bend,court[0],court[3]],
    [bend,cut,court[0]]
  ]){
    terrace(m,part,-2.51,6.34,ash,ash)
    terrace(m,part,6.34,19.04,0xb19a82,0xd1bc9f)
  }
  const outside=[cut,apex,east,south,bend]
  for(let i=0;i<outside.length;i++){
    edge(m,outside[(i+1)%outside.length],outside[i],w=>{
      for(const y of [6.13,10.21,14.24,18.72])block(m,0,y,.087,w,.31,.35,stone)
      if(i===0){
        light(m,0,.31,4.79,5.41,shade)
        row(3,4.03,(u,j)=>{
          const y=u+10.87
          block(m,0,y-.39,.039,4.08,2.94,.09,ash)
          light(m,0,y,2.16,2.24,glass,false,.11)
          if(j<2)balcony(m,4.01,y-.43)
        })
        // Narrow legend band. No invented lettering.
        block(m,0,17.68,.059,w*.94,.66,.19,ash)
        row(19,.452,x=>block(m,x,17.8,.16,.26,.39,.053,pale))
        crest(m)
        return
      }
      const n=Math.floor(w/4.05)
      row(n,w/n,(x,j)=>{
        windowArch(m,x,.22,2.84,5.26,shade,pale,.06,1.57,8,.45)
        block(m,x,.32,.11,.1,4.91,.12,stone)
        for(const y of [6.88,10.91,14.94]){
          const end=j===0||j===n-1
          light(m,x,y,end?1.09:3.34,2.26,glass,true,.093)
          if(!end)block(m,x,y,.16,.15,2.31,.18,stone)
        }
        for(let k=1;k<7;k++)
          block(m,x+w/(2*n)-.24,.21+.82*k,.027,.51,.61,.21,pale)
      })
    })
  }
}
