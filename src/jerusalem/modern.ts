import type {District} from './types.ts'
import {places} from './places.ts'
import {project} from './projection.ts'
import type {Anchor} from './registration.ts'
import type {Stop} from './navigator.ts'
import dome from './districts/dome.ts'
import jaffa from './districts/jaffa.ts'
import sepulchre from './districts/sepulchre.ts'
import souk from './districts/souk.ts'
import hurva from './districts/hurva.ts'
import james from './districts/james.ts'
import damascus from './districts/damascus.ts'
import zion from './districts/zion.ts'
import kidron from './districts/kidron.ts'
import station from './districts/station.ts'
import cross from './districts/cross.ts'
import theatre from './districts/theatre.ts'
import museum from './districts/museum.ts'
import hakawati from './districts/hakawati.ts'
import library from './districts/library.ts'
import karem from './districts/karem.ts'

export const modern:District[]=[dome,jaffa,sepulchre,souk,hurva,james,damascus,zion,kidron,station,cross,theatre,museum,hakawati,library,karem]
export type Destination=Stop&{id:string,name:string,owner:string,area:string,note:string,he?:string,ar?:string,observations?:string[],alias?:string}
const framing:Record<string,Partial<Stop>>={
  'ein-karem':{pitch:.38,lift:4.7},
  'st-john-in-the-mountains':{pitch:.39,lift:9},
  'church-of-the-visitation':{pitch:.34,lift:9},
  'gorny-cathedral':{pitch:.49,lift:13},
  'national-library':{range:192,yaw:-.70,pitch:.48,lift:11},
  'ecce-homo-arch':{range:21,lift:5.5,pitch:.28},
  'sabil-bab-al-nazir':{range:10.2,lift:2.6,pitch:.31},
  'rockefeller-museum':{range:156,lift:10,pitch:.59},
  'al-kas':{range:28,lift:3.2,pitch:.53},
  'paulus-haus':{range:75,lift:9,pitch:.4},
  'first-station':{range:83,yaw:1.8273,pitch:.38,lift:4.9},
  'monastery-of-the-cross':{range:132,yaw:-.52,pitch:.53,lift:7.4},
  'jerusalem-theatre':{range:214,yaw:.58,pitch:.56,lift:8},
  'el-hakawati':{range:68,yaw:-.905,pitch:.32,lift:1.8},
  'american-colony-hotel':{range:82,yaw:-.58},
  'israel-museum':{range:424,yaw:-1.77,pitch:.45,lift:13},
  'shrine-of-the-book':{range:53,yaw:-.64,pitch:.39,lift:8.2},
  'lutheran-redeemer':{range:109,lift:20,pitch:.46},
  'mosque-of-omar':{range:76,lift:12,pitch:.5},
  'western-wall':{range:79,lift:6,pitch:.38,yaw:-1.19},
  'ymca-jerusalem':{range:117,lift:18,pitch:.40},
  'king-david-hotel':{range:128,lift:12,pitch:.40},
  'notre-dame-centre':{range:120,lift:13,pitch:.40},
  'montefiore-windmill':{range:43,lift:10.1,pitch:.326},
  'mishkenot-shaananim':{range:119,lift:4.5,pitch:.35},
  'tower-of-david':{range:159,lift:11,pitch:.65},
  'dome-of-the-rock':{range:141,lift:17,pitch:.47},
  'al-qibli':{range:155,lift:9,pitch:.55},
  'mamilla-pool':{range:114,lift:5,pitch:.57,yaw:2.84},
  'al-kubakiyya':{range:17,lift:3.4,pitch:.39,yaw:-2.24},
  'mamilla-avenue':{range:35,lift:2.9,pitch:.38},
  'jaffa-gate':{range:41,lift:5.8,pitch:.49,yaw:-1.80},
  'damascus-gate':{range:87,lift:6.4,pitch:.43},
  'dormition-tower':{range:94,lift:23,pitch:.38},
  'dormition-abbey':{range:111,lift:14,pitch:.46},
  'hurva-synagogue':{range:64,lift:13,pitch:.58},
  'gethsemane':{range:69,lift:2},
  'mary-magdalene':{range:64,lift:11,pitch:.49},
  'absalom-monument':{range:50,lift:10,pitch:.49},
  'cardo':{range:34,lift:1.6,pitch:.73,yaw:2.48},
  'st-james':{range:84,lift:9,pitch:.62},
  'suq-al-qattanin':{fixedEye:true,range:19,lift:1.85,pitch:.012,yaw:-1.47021},
  'holy-sepulchre':{range:132,lift:14,pitch:.48}
}
export function stops(sites:Anchor[]):Destination[]{
  const points:Destination[]=sites.map(a=>({
    id:a.id,name:a.name.split(' · ')[0],alias:a.name.split(' · ').slice(1).join(' · '),owner:a.district.id,area:a.district.name,note:a.note,observations:a.district.observations,
    x:a.x,z:a.z,range:a.range,yaw:a.yaw,
    lift:Math.min(13,a.range*.14),pitch:.53,...framing[a.id],
  }))
  points.push({
    id:'roman-gate',fixedEye:true,owner:'integration',area:'Damascus Gate',name:'Roman arch under Damascus Gate',
    alias:'Aelia Capitolina · Eastern entrance · Roman plaza',he:'השער הרומי',ar:'الباب الروماني',
    x:-56.52,z:-522.92,range:14,yaw:-2.2573,pitch:.41,lift:2.7,
    note:'The Roman arch on the east side stands below the later bridge. Its opening is about 4.85 m high. The model shows the first bay with estimated paving and stairs. The museum continues beyond it.'
  },{
    id:'damascus-hall',fixedEye:true,owner:'integration',area:'Damascus Gate',name:'Inside the gatehouse',
    alias:'Bab al-Amud · Damascus Gate · Cross vault',
    x:-43.942,z:-510.056,range:10.45,yaw:-2.35428,pitch:.02,lift:2.83,
    note:'From the second turn, look down the vaulted passage towards daylight. The entrance from the bridge is behind you to the right. Both turns appear on the 1865 and 1935 plans. The height of each vault is an estimate.'
  },{
    id:'damascus-inner',fixedEye:true,owner:'integration',area:'Damascus Gate',name:'Inner arch of Damascus Gate',
    alias:'Bab al-Amud · Al-Wad · Khan al-Zeit',x:-43.568,z:-510.146,range:14,yaw:.41431,pitch:.19,lift:3.2,
    note:'A smaller pointed arch sits within the tall recess. Beyond the turn inside, the outer doorway stands uphill and to the west. The apron follows the descent towards the fork in the road.'
  },{
    id:'cotton-gate',owner:'souk',area:'Western arcade',name:'Cotton Merchants’ Gate',he:'שער הכותנה',ar:'باب القطانين',
    x:307.11,z:-110.54,range:33,yaw:1.75,pitch:.22,lift:5.8,
    note:'Look for the red, black and pale arch above the three-sided steps. The gate turns slightly from the covered street. The rise follows measurements from 1865. Individual steps and colours are approximate.'
  },{
    id:'western-portico',fixedEye:true,owner:'integration',area:'Western arcade',name:'Western portico',ar:'الرواق الغربي',
    alias:'Western arcade · Riwaq · Bab al-Hadid · Iron Gate',
    x:296.841,z:-145.269,range:20,yaw:.17904,pitch:.03,lift:1.89,
    note:'The vaults turn in two directions. Each opens toward the court on the right and into the next bay ahead. The Iron Gate is on the left farther along. The pier spacing follows the 1865 survey. The vault profiles and upper rooms are estimates.'
  },{
    id:'iron-gate',owner:'integration',area:'Western arcade',name:'Iron Gate and western arcade',
    alias:'Bab al-Hadid',ar:'باب الحديد',he:'שער הברזל',
    x:299,z:-156,range:66,yaw:1.225,pitch:.273,lift:4.8,
    note:'Through the arcade, the Iron Gate opens under a horseshoe arch. The arched passage divides two runs of stone piers. The gallery follows the footprint of the western wall. Earlier views show this frontage at varying levels of detail.'
  },{
    id:'al-wad-portal',fixedEye:true,owner:'souk',area:'Al-Wad',name:'West entrance to the Cotton Market',
    x:205.98,z:-99.55,range:2.52,yaw:-1.47,pitch:.034,lift:2.15,
    note:'Four steps lead up from the narrow street. The seven stones in the lintel interlock. The floor slopes east under thirty bays. Compare the earlier frontage using the 1865 view.'
  },{
    id:'beit-haliba',owner:'integration',area:'Western Wall plaza',name:'Beit HaLiba',he:'בית הליבה',
    x:221.98,z:24.09,range:79,yaw:1.26,pitch:.44,lift:7,
    note:'The heritage building rests on a steel frame above the excavations. Its recessed lower storey faces the plaza. The footprint and window spacing are approximate.'
  },{
    id:'mughrabi-ascent',owner:'integration',area:'Western Wall plaza',name:'Mughrabi ascent',
    x:308.24,z:62.22,range:77,yaw:-.59,pitch:.46,lift:5.4,
    note:'The wooden bridge rises beside the remnant of an older approach. It leads to the gate at the southwest of the raised precinct. Heights and timber details are illustrative.'
  })
  for(const place of places){
    // A detailed survey replaces the broad gazetteer pin. Keep all search names.
    const site=points.find(s=>s.id===place.id)
    if(site){
      site.he??=place.he
      site.ar??=place.ar
      site.alias=[site.alias,place.name!==site.name?place.name:''].filter(Boolean).join(' · ')
      continue
    }
    const [x,,z]=project(place.lon,place.lat)
    points.push({...place,owner:'gazetteer',area:'Metropolitan Jerusalem',x,z,pitch:.83})
  }
  return points
}
