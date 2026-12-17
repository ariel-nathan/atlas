import type {MeshBuilder as M} from '../../../mesh.ts'
import {
  pi,chalk,almond,sand,amber,cream,red,ink,rose,stone,striped,
  block,panel,course,rooms,arch,light,door,shade,grille,arcade,dome,minaret
} from './stone.ts'

// The old corner tower and a court on the ridge by the west approach.
// Neither the later minaret nor the sixteenth-century portal stood here.
export function westCourt(m:M) {
  m.push(32.617,0,-37.257,.036)
  block(m,0,-2,0,20.961,16.218,22.957,sand)
  for(let i=0;i<4;i++) {
    m.push(0,0,0,i*pi/2)
    const w=i%2?22.96:20.97,d=i%2?10.493:11.491
    // Drafted margins and projecting stone faces mark the much older base.
    for(let row=0;row<11;row++){
      const n=6+(row+i)%2
      for(let j=0;j<n;j++) {
        const x=(j-(n-1)/2)*w/n,h=(j*5+row*17+i*23)%7
        const y=.079+row*1.265
        panel(m,x,y,d,w/n-.039,1.216,h<3?almond:0xc0a988)
        panel(m,x,y+.124,d+.039,w/n-.26,1.023,h===3?amber:h<3?sand:0xad9776)
      }
    }
    m.pop()
  }
  course(m,0,14.186,0,21.531,23.466,.558,cream)
  rooms(m,0,0,19.883,21.939,25.731,almond,14.702)
  for(let i=0;i<4;i++) {
    m.push(0,0,0,i*pi/2)
    const d=i%2?9.977:11.011
    for(let j=-2;j<=2;j++) {
      light(m,j*3.602,20.651,d,1.079,2.472,ink)
      block(m,j*3.602,20.356,d,1.529,.299,.501,cream)
      block(m,j*3.602,24.997,d,.54,.509,.474,sand)
    }
    block(m,0,17.629,d,2*(i%2?10.963:9.928),.272,.363,sand)
    m.pop()
  }
  rooms(m,-3.032,-2.361,10.892,11.708,28.039,cream,25.721)
  dome(m,-3.012,28.147,-2.361,4.376,1.862,almond,10,3)
  m.pop()
  // Uneven ranges with a lighted arcade and a small court.
  block(m,-2.359,-1.167,-34.773,53.091,12.536,7.48,almond)
  block(m,-30.69,-1.321,-.423,5.447,11.936,70.057,sand)
  block(m,-31.19,-1.135,-31.273,13.889,16.469,16.48,almond)
  course(m,-31.19,15.319,-31.273,13.937,16.491,.374,cream)
  m.push(-31.19,0,-31.273)
  for(const a of [pi,-pi/2]){
    const d=a===pi?8.278:6.968,w=a===pi?13.892:16.47
    m.push(0,0,0,a)
    for(const x of [-3.042,0,3.042]){
      light(m,x,10.332,d,1.134,2.696,ink,true)
      panel(m,x,9.241,d,.956,.634,sand)
    }
    for(const y of [3.016,7.027,13.927])block(m,0,y,d,w+.243,.289,.364,cream)
    for(const t of [-1,1]){
      for(let i=0;i<15;i++)panel(m,t*(w/2-.776),i*.991,d+.042,i%2?1.478:1.16,.953,i%3?0xbda985:cream)
    }
    m.pop()
  }
  m.pop()
  for(let i=0;i<7;i++){
    const x=-22.77+i*7.081
    block(m,x,11.342,-34.77,7.112,i===0||i===4?.471:1.745,7.592,cream)
    m.push(x,0,-38.558,pi)
    light(m,0,6.147,.03,1.514,3.062,ink)
    for(const s of [-1,1])block(m,s*3.261,-.541,0,.66,11.797,.75,sand)
    m.pop()
  }
  m.push(-1.075,0,-24.109)
  arcade(m,6,7.419,4.419,3.727,1.467,1.553,stone,9.237)
  block(m,0,9.163,-3.601,45.798,.624,8.68,sand)
  for(let j=-2;j<=2;j++)dome(m,j*7.622,9.755,-3.439,3.511,1.291,cream,8,3)
  door(m,3.709,.114,-6.912,2.737,3.425)
  m.pop()
  rooms(m,-21.472,10.067,15.828,52.953,7.225,almond)
  rooms(m,30.439,23.736,13.532,31.082,11.833,sand)
  rooms(m,-23.939,39.936,23.513,21.611,12.633,sand)
  block(m,5.512,-.943,39.914,45.968,9.302,6.864,almond)
  block(m,32.161,-1.433,-11.27,7.133,10.012,30.977,cream)
  block(m,27.924,-.822,43.963,16.076,12.794,15.117,almond)
  m.push(34.44,0,4.794,pi/2)
  arcade(m,1,7.587,4.692,3.774,1.966,9.477,[chalk,almond],10.146)
  block(m,0,10.022,0,10.873,.54,9.729,sand)
  m.pop()
  for(let i=0;i<7;i++) {
    m.push(-13.513,0,11.138+(i-3)*6.332,pi/2)
    shade(m,0,.052,.041,3.496,2.571,2.073,amber)
    arch(m,0,2.623,.212,3.496,2.073,.46,.256,stone,0,8)
    if(i%2)door(m,0,0,.064,1.907,2.576)
    else grille(m,0,1.086,.099,1.881,1.591)
    m.pop()
  }
  for(const [x,z,w,h,d] of [[-22.558,2.953,7.982,2.437,10.816],[-21.423,-9.844,8.175,2.65,10.868],
                               [-21.151,15.662,8.202,2.984,10.881],[28.705,25.727,8.092,2.412,12.376]]){
    rooms(m,x,z,w,d,h+(x<0?7.225:11.833),cream,x<0?7.212:11.833)
  }
  m.cylinder(4.906,.042,6.056,4.552,4.592,.184,14,cream)
  m.cylinder(4.906,.523,6.056,1.516,1.366,.788,14,sand)
  m.cylinder(4.906,.929,6.056,1.571,1.571,.313,14,chalk)
  m.cylinder(4.906,1.087,6.056,1.075,1.076,.022,14,ink)
}

function remnant(m:M,x:number,z:number,h:number,n:number,yaw=0) {
  m.push(x,0,z,yaw)
  for(let i=0;i<n;i++){
    const top=Math.max(.24,h*(1-i/n)+.357*((i*3)%5-2))
    block(m,i*1.602,-1,0,1.608,top+1,3.291,i%2?sand:0xaf9676)
    block(m,i*1.602,top,.317,1.603,.414,1.628,i%3?almond:sand)
  }
  m.pop()
}

export function khalil(m:M) {
  // One surviving arch is a conjecture. The road and adjacent court are firmer.
  for(const s of [-1,1]) {
    block(m,s*5.018,-1.37,0,4.435,10.382,6.38,sand)
    block(m,s*4.551,-1.19,3.232,3.784,6.589,1.369,almond)
    for(let i=0;i<6;i++)panel(m,s*4.562,.471+i*.787,3.935,3.714,.731,i%2?0xaf9878:sand)
    block(m,s*4.585,5.391,3.289,4.108,.376,1.384,cream)
    block(m,s*5.491,5.754,3.166,3.461,3.166,.721,almond)
    light(m,s*5.871,6.347,3.561,.926,1.999,ink,true)
    for(let j=0;j<7;j++){
      const b=.134+j*.728
      for(let k=0;k<3;k++){
        const x=s*(3.294+k*1.236)
        panel(m,x,b,3.979,1.205,.699,j%4===k?0xb39975:0xc2aa88)
        panel(m,x,b+.083,3.99,1.119,.529,j%3===k?0x9e886d:0xb29a78)
      }
    }
    block(m,s*4.871,8.942,1.121,4.862,.286,5.177,cream)
    for(let i=0;i<6;i++){
      const x=s*(4.658+i*.428)
      block(m,x,9.203,.96,.429,1.33-i*.192,5.042,i%2?sand:almond)
    }
  }
  arch(m,0,5.773,3.572,5.581,3.152,.754,6.853,[almond,cream],10.263)
  arch(m,0,5.773,3.853,5.581,3.152,.513,.354,stone,0,14)
  block(m,0,10.246,.035,8.647,.383,6.796,sand)
  block(m,0,9.509,3.637,2.023,.589,.303,cream)
  panel(m,0,9.602,3.811,1.693,.392,sand)
  for(const s of [-1,1]){
    block(m,2.924*s,.181,3.581,.399,5.498,.402,cream)
    block(m,2.937*s,.074,3.572,.541,.479,.592,sand)
  }
  remnant(m,7.869,-.262,8.973,8,.143)
  remnant(m,-7.742,.894,7.813,9,pi-.187)
}
export function amud(m:M) {
  remnant(m,5.721,.112,5.913,13,.11)
  remnant(m,-6.114,0,3.481,9,pi-.34)
  block(m,6.255,-1,-.247,4.361,7.279,6.811,almond)
  block(m,-6.587,-1,0,4.106,5.773,5.648,sand)
  for(const s of [-1,1]){
    const y=s>0?6.255:4.728
    block(m,s*6.265,y,0,4.568,.377,6.683,cream)
    block(m,s*6.174,y+.354,-.167,2.421,.678,5.321,almond)
  }
  rooms(m,11.563,-7.589,12.298,8.913,6.153,cream)
  m.push(5.351,0,-7.59,-pi/2)
  door(m,.374,.116,.059,1.857,2.498)
  light(m,-2.326,1.611,.041,1.046,1.716)
  m.pop()
}
export function house(m:M) {
  // A courtyard built against the decayed northern line.
  remnant(m,-13.043,-7.427,4.057,16,.019)
  rooms(m,-6.43,.129,6.655,12.82,5.14,almond)
  rooms(m,6.689,.929,6.14,14.552,5.349,sand)
  rooms(m,-1.156,8.148,17.021,4.729,4.98,almond)
  block(m,0,-.469,0,7.481,.79,11.623,0xc4a684)
  for(const s of [-1,1]){
    m.push(s*3.381,0,.612,-s*pi/2)
    const z=s>0?-.202:.307
    block(m,0,.274,z-.143,9.588,3.886,.261,0xb4856c)
    door(m,-1.073,.305,z+.045,1.399,2.312)
    light(m,1.691,1.894,z+.036,.851,1.632,ink)
    m.pop()
    for(const k of [-3,3])dome(m,s*6.536,s>0?5.413:5.174,k,2.835,1.06,sand,9,3)
  }
  door(m,-2.044,0,10.554,1.525,2.433)
  block(m,-2.037,2.442,10.548,2.047,.29,.355,rose)
  m.cylinder(1.751,.586,-3.164,1.062,1.062,.757,10,cream)
  m.cylinder(1.751,.97,-3.164,.823,.837,.023,10,ink)
}

export function synagogue(m:M) {
  rooms(m,0,0,21.5,6.7,7.3,almond)
  for(const s of [-1,1])for(let i=-2;i<=2;i++){
    dome(m,i*4.236,7.421,1.662*s,1.638,.589,cream,8,2)
    m.push(i*4.236,0,3.381*s,s<0?pi:0)
    if(s===1&&i===-2){
      door(m,0,.106,.038,1.817,2.446)
      block(m,0,2.555,.083,2.334,.234,.327,chalk)
    }
    light(m,0,4.435,.038,.831,1.63,ink)
    m.pop()
  }
  rooms(m,5.742,9.076,12.627,9.184,8.341,cream)
  dome(m,5.788,8.405,9.148,3.997,2.947,sand)
  minaret(m,-.381,10.68,18.738,2.679)
  door(m,3.05,0,13.712,1.439,2.399)
  for(let i=0;i<4;i++)panel(m,3.044,2.427+i*.166,13.75,1.913,.159,striped[i]===chalk?chalk:red)
  grille(m,7.453,1.085,13.727,1.728,2.214)
}
