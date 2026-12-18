import type {MeshBuilder} from '../../src/mesh.ts'

// A fictional pavilion at an arbitrary anchor. No historical claims.
export default {
  name:'Garden pavilion · Example',year:1900,lon:0,lat:0,
  build(m:MeshBuilder){
    const stone=0xe5cdaa,trim=0xf8e6c1,bronze=0xb77640,slate=0x316c68
    for(let i=0;i<3;i++)m.box(0,.08+i*.16,0,7-i*.46,.16,5-i*.46,stone)
    for(const x of [-2.52,0,2.52])for(const z of [-1.52,1.52]){
      m.box(x,.63,z,.66,.3,.66,trim)
      m.cylinder(x,2.08,z,.174,.225,2.6,16,stone)
      for(const y of [.84,3.32])m.cylinder(x,y,z,.26,.26,.12,16,bronze)
      m.box(x,3.5,z,.64,.24,.64,trim)
    }
    m.box(0,3.84,0,5.72,.44,3.72,stone)
    m.box(0,4.1,0,6.4,.12,4.4,bronze)
    m.box(0,4.22,0,6.64,.12,4.64,slate)
    for(const sign of [-1,1]){
      m.quad([-3.32*sign,4.28,2.32*sign],[3.32*sign,4.28,2.32*sign],[sign,5.6,0],[-sign,5.6,0],slate)
      m.tri([3.32*sign,4.28,2.32*sign],[3.32*sign,4.28,-2.32*sign],[sign,5.6,0],slate)
    }
    m.box(0,5.61,0,2.06,.12,.14,bronze)
  },
}
