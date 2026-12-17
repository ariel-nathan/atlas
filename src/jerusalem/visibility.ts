import type {View} from './projection'
export function inFrame(v:View,x:number,y:number,z:number,r:number){
  const m=v.vp
  const w=m[3]*x+m[7]*y+m[11]*z+m[15]
  if(w+r<0||w-r>v.far)return false
  const t=r*2.8
  return Math.abs(m[0]*x+m[4]*y+m[8]*z+m[12])<w+t/Math.min(1,v.aspect)
    &&Math.abs(m[1]*x+m[5]*y+m[9]*z+m[13])<w+t
}
