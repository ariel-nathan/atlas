import type {MeshBuilder as M,V3} from '../../../mesh.ts'
import type {Point} from '../../types.ts'
import {ll} from '../../period.ts'
import {pi,almond,sand,amber,chalk,cream,stone,
  block,panel,arch,shaft,dome,door,grille,shade,disc} from './stone.ts'

// The surviving point agrees within four metres with the tomb symbol in
// Wilson's environs sheet. The northwest portal stands opposite the pair of
// screened windows. Do not import the modern closure or the later repairs.
export const turba=ll(35.2216082,31.7784723)
export const southeast=pi-2.52

function marker(m:M,x:number,z:number,yaw:number,size:number){
  m.push(x,0,z,yaw)
  block(m,0,-.43,0,2.018,.672,.887,sand)
  block(m,0,.228,0,1.758,.29*size,.709,almond)
  block(m,.786,.237,0,.164,.938*size,.472,cream)
  m.pop()
}

export function kubakiyya(m:M) {
  block(m,0,-.864,0,6,5.638,6,almond)
  block(m,0,.132,0,6.093,.177,6.093,sand)
  block(m,0,4.529,0,6.173,.264,6.164,cream)
  for(let j=0;j<4;j++){
    m.push(0,0,0,j*pi/2)
    for(const s of [-1,1]){
      for(let i=0;i<8;i++)panel(m,s*2.61,.344+i*.516,3.013,i%2?.731:.544,.49,i%3?0xc3ad8e:cream)
    }
    if(j!==2)for(const x of j===0?[-1.292,1.292]:[0]){
      grille(m,x,.921,3.042,1.15,1.539,5)
      block(m,x,2.431,3.056,1.566,.28,.294,cream)
      // Shallow relieving arch over the monolithic head of each opening.
      arch(m,x,2.732,3.069,1.36,.218,.166,0,stone,0,6,0)
    }
    m.pop()
  }
  m.push(0,0,0,pi)
  block(m,0,-.54,3.447,2.964,.694,1.023,sand)
  block(m,0,.114,3.342,2.831,.182,.869,cream)
  shade(m,0,.291,3.044,2.311,2.559,1.21,sand,.12)
  door(m,0,.301,3.097,1.071,1.934)
  block(m,0,2.238,3.139,1.522,.253,.184,chalk)
  arch(m,0,2.503,3.146,1.519,.181,.137,0,[cream,almond],0,8,0)
  // Epitaph panel, left unlettered. Lacquer and metal door colours are unknown.
  panel(m,0,2.892,3.113,.734,.546,amber)
  panel(m,0,2.944,3.122,.64,.44,cream)
  for(const s of [-1,1]){
    block(m,.835*s,.237,3.287,.486,.473,.526,almond)
    block(m,.835*s,.711,3.331,.541,.112,.595,chalk)
    block(m,.677*s,.301,3.124,.14,1.958,.184,cream)
    // Bent supports emerge from the wall below the projecting pointed hood.
    const x=1.16*s
    block(m,x,1.858,3.248,.304,.29,.602,sand)
    block(m,x,2.089,3.284,.433,.107,.702,cream)
    shaft(m,x,2.18,3.464,.131,.684,chalk)
    disc(m,x,2.786,3.669,.113,amber,8)
    block(m,x,2.842,3.372,.581,.173,.789,cream)
  }
  arch(m,0,2.978,3.682,2.095,1.126,.374,.723,stone,0,12,.11)
  arch(m,0,2.978,3.786,2.122,1.136,.108,0,[chalk],0,12,.11)
  arch(m,0,2.978,3.741,2.619,1.384,.094,0,[cream],0,12,.11)
  m.pop()
  m.cylinder(0,5.068,0,2.797,2.827,.619,16,sand,pi/16)
  m.cylinder(0,5.386,0,2.846,2.823,.136,16,cream,pi/16)
  dome(m,0,5.427,0,2.706,2.417,almond,18,5,cream)
  for(const [x,z,k] of [[-2.7,6.6,1.19],[1.43,8.7,.75],[5.89,3.17,1.08],
                          [6.411,-1.393,1.29],[5.79,-4.587,.95]]){
    marker(m,x,z,.142*k,k)
  }
}

// The water, masonry and support plane use the same survey frame. The eastern
// end is wider. The eastward fall on the sheet is a rotation, not a slope.
export const reservoir:Point=[-983.3,-108.7]
export const tilt=-Math.atan2(7,87.64)
function edge(d:number):Point[]{
  return [[-43.82-d,-29.5-d],[43.82+d,-32-d],[43.82+d,32+d],[-43.82-d,29.5+d]]
}
export const waterline:Point[]=edge(0).map(([x,z])=>[
  reservoir[0]+x*Math.cos(tilt)+z*Math.sin(tilt),reservoir[1]+z*Math.cos(tilt)-x*Math.sin(tilt)
])

export function mamilla(m:M){
  // Runoff has left a dark tide line on the plaster. The wall runs slightly
  // under the water surface. No buttresses securely dated to 1490 are known.
  const lining=[[0x6d7665,0x727662,0x696f5d],[0x988865,0x918765,0x9c906e],
    [0xb09d7a,0xbba986,0xb3a181],[0xc3ac88,0xc6af8b,0xcfb795]]
  const levels=[[-.47,-.28],[.363,-.152],[.988,-.08],[1.697,.071],[2.444,.163]]
  for(let j=0;j<4;j++){
    function at(t:number,h:number,d:number):V3 {
      const corners=edge(d),[a,b]=corners[j],[x,z]=corners[(j+1)%4]
      return [a+(x-a)*t,h,b+(z-b)*t]
    }
    const n=j%2?10:15
    // Give the toe an uneven meeting with the terrain. Keep the southeast
    // landing low and clear of the cemetery route. The shelf carries stones.
    function toe(i:number){
      const t=i/n,k=i===0||i===n||(j===1&&i>=8)?0:Math.sin(i*2.05+j*13)+.4*Math.cos(i*1.48-j)
      return at(t,-.198,11.2+1.094*k)
    }
    for(let i=0;i<n;i++){
      const a=at(i/n,2.634,3.428),b=at((i+1)/n,2.634,3.428),u=toe(i),v=toe(i+1)
      m.tri(a,b,u,i%2?0xb9a681:0xb6a280)
      m.tri(u,b,v,i%3?0xb2a17e:0xbaa582)
    }
    for(let k=0;k<4;k++){
      const [b,u]=levels[k],[h,v]=levels[k+1]
      const shift=k%2?.41:0
      for(let i=0;i<n+shift;i++){
        const l=Math.max(0,(i-shift)/n),r=Math.min(1,(i+1-shift)/n)
        m.quad(at(l,b,u),at(r,b,u),at(r,h,v),at(l,h,v),lining[k][(i*i+2*k+j+i)%3])
      }
    }
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n
      m.quad(at(a,2.444,.163),at(b,2.444,.163),at(b,2.444,-.04),at(a,2.444,-.04),amber)
      m.quad(at(a,2.444,-.04),at(b,2.444,-.04),at(b,2.686,-.04),at(a,2.686,-.04),i%3?sand:almond)
      for(let k=0;k<2;k++){
        const l=a+k/(2*n),r=l+.5/n
        m.quad(at(l,2.686,-.04),at(r,2.686,-.04),at(r,2.686,1.115),at(l,2.686,1.115),stone[(i+2*k+j)%4])
      }
    }
    m.quad(at(0,2.686,1.115),at(1,2.686,1.115),at(1,2.634,3.428),at(0,2.634,3.428),0xb39b77)
    // Sharply bounded remnants of lighter lime plaster catch the light
    // against the darker courses. Never straddle a corner or the coping.
    for(let i=0;i<n;i+=2){
      const a=(i+.32)/n,b=Math.min(.994,a+(.56+.32*Math.sin(i+2*j))/n)
      m.quad(at(a,.444,-.193),at(b,.524,-.171),at(b-.01,.81,-.145),at(a+.004,.948,-.115),0xb1a287)
    }
  }
  // Continue the cemetery path over the east bank onto the landing.
  m.quad([55.02,-.148,31.81],[55.02,-.148,29.99],[47.248,2.684,29.99],[47.248,2.684,31.81],0xc6ae8b)
  m.quad([47.248,2.684,31.81],[47.248,2.684,29.99],[44.936,2.71,29.99],[44.936,2.71,31.81],0xc6ae8b)
  // Two flights down from the southern corners. McGarvey's widths are later
  // evidence. The tread count and how much lies under water are illustrative.
  for(const s of [-1,1]){
    const w=s>0?2.13:1.68
    m.push(s*44,0,(s>0?32:29.5)-w/2-.153,s>0?pi:0)
    for(let i=0;i<14;i++){
      const x=i*.382,a=x+.382,h=2.701-i*.195,z=w/2
      m.quad([x,h,z],[a,h,z],[a,h,-z],[x,h,-z],i%3?cream:almond)
      m.quad([a,h,z],[a,h-.196,z],[a,h-.196,-z],[a,h,-z],sand)
      m.quad([x,-.364,z],[a,-.364,z],[a,h,z],[x,h,z],i%2?sand:0xab9578)
      m.quad([a,-.364,-z],[x,-.364,-z],[x,h,-z],[a,h,-z],i%2?sand:0xab9578)
    }
    m.pop()
  }
  // A few spalls on the bank, separated from the two landings.
  for(const [x,z,k] of [[28,-34,.336],[27.56,-34,.184],[-38.59,31.67,.541],
      [39.59,33.834,.475],[39.165,33.682,.205],[46.155,19.44,.533]]){
    m.box(x,2.644,z,k,k*.465,k*.621,almond,5*k,.117)
  }
  m.push(0,2.631,0)
  marker(m,-19,-32.53,.25,.94)
  marker(m,-15.67,-32.82,.19,.85)
  marker(m,25.24,-33.55,-.1,1.095)
  marker(m,-35.44,31.93,.12,.883)
  marker(m,11.54,33.069,.012,1.054)
  marker(m,13.963,33.31,.105,.753)
  m.pop()
}
