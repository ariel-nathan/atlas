import type {MeshBuilder as M} from '../../../mesh.ts'
import {
  pi,ink,almond,sand,amber,chalk,cream,stone,rose,
  block,panel,rooms,arch,arcade,shaft,dome,door,course,grille,lathe
} from './stone.ts'

export function bridge(m:M) {
  const w=3.847
  // A span of 2.5 m between piers. The extrapolated row and exposed height
  // use Schick's much later observation, before the arches silted up.
  arcade(m,9,w,1.438,1.388,w-2.5,1.581,[cream,sand,almond],3.643)
  block(m,0,3.622,0,36.013,.16,1.711,almond)
  block(m,0,3.758,0,36.025,.116,.81,0x67574b)
  for(const s of [-1,1]){
    block(m,0,3.745,s*.574,36.219,.57,.39,cream)
    for(let i=0;i<6;i++){
      const x=(19.112+i*1.81)*s
      block(m,x,-.929,0,1.814,5.076,1.319,i%2?sand:almond)
      block(m,x,4.143,0,1.819,.158,1.416,cream)
    }
    for(let i=-4;i<=4;i++){
      const x=w*i
      m.push(x,0,s*.811,s>0?0:pi)
      block(m,0,3.114,0,.452,.498,.114,cream)
      panel(m,0,3.172,.069,.307,.363,sand)
      m.pop()
    }
  }
}

export function kubakiyya(m:M) {
  // The northwestern entrance faces away from the paired windows.
  rooms(m,0,0,8.125,8.133,6.721,almond)
  course(m,0,5.886,0,8.119,8.144,.257,sand)
  for(const s of [-1,1]){
    grille(m,s*1.749,1.027,4.102,1.734,2.082,5)
    block(m,s*1.749,3.101,4.149,2.241,.384,.423,cream)
    arch(m,s*1.749,3.472,4.159,2.091,1.06,.183,.134,stone)
    m.push(0,0,0,s*pi/2)
    grille(m,0,1.131,4.098,2.078,2.113,6)
    arch(m,0,3.471,4.239,2.217,1.184,.266,.193,stone)
    m.pop()
  }
  m.push(0,0,0,pi)
  door(m,0,.058,4.113,1.709,2.46)
  block(m,0,2.517,4.212,2.334,.364,.522,chalk)
  for(const s of [-1,1])block(m,s*1.255,0,4.189,.358,3.296,.476,cream)
  arch(m,0,3.283,4.414,2.222,1.462,.329,.417,[almond,chalk])
  panel(m,0,3.277,4.116,1.756,.617,sand)
  panel(m,0,3.381,4.149,1.573,.427,cream)
  m.pop()
  m.cylinder(0,7.371,0,3.894,3.894,1.382,8,sand,pi/8)
  m.cylinder(0,8.085,0,3.963,3.981,.253,8,cream,pi/8)
  dome(m,0,8.186,0,3.643,3.737,almond,20,6,cream)
  for(const [x,z,yaw] of [[-9.136,4.651,.14],[-7.27,-3.729,.02],[6.077,8.716,-.037],
                           [9.391,-1.283,.137],[9.593,4.698,.06],[-4.873,9.796,.082]]){
    m.push(x,0,z,yaw)
    block(m,0,-.31,0,1.96,.538,.869,sand)
    block(m,0,.226,0,1.722,.53,.649,cream)
    block(m,.834,.238,0,.193,1.012,.529,almond)
    m.pop()
  }
}

function pedestal(m:M,n:number,r:number,h:number,w:number) {
  block(m,0,-1,0,w*1.189,2.146,w*1.198,sand)
  course(m,0,1.061,0,w*1.167,w*1.177,.443,almond)
  block(m,0,1.464,0,w,h,w,0xb3997c)
  for(let i=0;i<4;i++){
    m.push(0,1.416,0,i*pi/2)
    for(let j=0;j<n;j++){
      const x=(j/(n-1)-.5)*(w-r*2)
      shaft(m,x,.01,w*.493,r,h-.119,almond)
      for(const s of [-1,1])block(m,x+s*r*.97,h-.309,w*.525,.117,.136,.17,cream)
    }
    for(let j=0;j<12;j++)block(m,(j-5.5)*w/12,h+.477,w*.537,w/18,.246,.359,amber)
    m.pop()
  }
  course(m,0,h+1.341,0,w*1.138,w*1.142,.589,almond)
  course(m,0,h+1.862,0,w*1.214,w*1.222,.398,cream)
  course(m,0,h+2.213,0,w*1.243,w*1.257,.218,sand)
}

export function kidron(m:M) {
  // The conventional names do not date these rock-cut monuments.
  m.push(0,0,-32.476,.085)
  pedestal(m,4,.514,5.651,6.733)
  block(m,0,8.039,0,6.89,2.277,6.862,almond)
  course(m,0,10.187,0,7.108,7.108,.517,sand)
  m.cylinder(0,12.366,0,3.284,3.284,3.493,16,almond)
  m.cylinder(0,14.095,0,3.662,3.591,.432,16,cream)
  lathe(m,0,14.271,0,[[3.613,0],[2.789,.731],[1.978,1.477],[1.263,2.732],
    [.81,3.866],[.684,5.146],[.93,5.886],[1.074,6.024],[.776,6.252],[0,6.259]],16,almond,cream)
  panel(m,0,8.504,3.466,.542,1.017,ink)
  m.pop()
  m.push(11.931,0,35.121,.06)
  pedestal(m,4,.391,3.454,5.301)
  m.cylinder(0,7.236,0,.053,4.657,2.867,4,almond,pi/4)
  m.pop()
  // Small fragment of the cliff face between the two.
  m.push(15.499,0,23.027,-pi/2)
  block(m,0,-1,-2.371,10.92,6.778,4.087,sand)
  panel(m,0,1.491,-.294,5.476,3.037,ink)
  for(const s of [-1,1])shaft(m,s*1.016,1.466,.602,.294,3.427,cream)
  block(m,0,-1,.329,10.738,2.485,2.901,almond)
  block(m,0,4.831,.329,10.797,1.168,2.901,rose)
  block(m,0,5.962,.329,10.941,.318,3.015,cream)
  for(const s of [-1,1])block(m,s*4.031,1.481,.156,2.533,3.397,2.761,sand)
  m.pop()
}
