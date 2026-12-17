import type {Landmark} from '../types.ts'
import type {Period} from '../period.ts'
import {pi,structure} from './ayyubid/stone.ts'
import {terraceYaw,rock,grammar,musa,qibli,silsila,northPorch,northernDome,ablution,mercy} from './ayyubid/haram.ts'
import {cenacle,mary,ascent,cross,bethany,karem,samwil,james,school,lodging,absalom,tombs} from './ayyubid/houses.ts'
import {sepulchre,khanqah,muristan,lanes} from './ayyubid/parvis.ts'
import {northwest,south,north,jaffa,westernCourt,eastern,stephen} from './ayyubid/remains.ts'
import {zones,routes,pads} from './ayyubid/plan.ts'

function site(id:string,name:string,x:number,z:number,clear:number,range:number,yaw:number,
              angle:number,draw:Landmark['build'],note:string):Landmark{
  return {id:'ayyubid-'+id,name,lon:35.231+x/94735,lat:31.777-z/110896,clear,range,yaw,note,
    build(m){structure(m,angle,()=>draw(m))}}
}

const city:Period={
  id:'ayyubid',issue:'ATLAS-0029',year:1250,style:'medieval',name:'Jerusalem after 1244',
  summary:'Roads enter through gaps in the old walls. A new stone dome rises just inside the Chain Gate, near the arcades of the upper terrace.',
  evidence:'An inscription dates Qubbat Musa to 1249–50. Excavations reveal collapsed masonry. Accounts disagree about how much of the circuit was rebuilt before 1244.',
  changes:[
    'Fragments of wall and a massive older stone base mark the road from the coast.',
    'Three roofed lanes divide the north–south street near the Muristan.',
    'A small school with two domes looks across the terrace of the Rock.'
  ],
  landmarks:[
    site('musa','Qubbat Musa',340,-31,9,34,-2.74,.14,musa,
      'Five lines above the north door name al-Salih Ayyub. The inscribed year falls in 1249–50. A stone dome rises above the six windows and projecting prayer niche.'),
    site('jaffa','Bab al-Khalil · western road',-323,40,13,53,-1.49,pi/2+.024,jaffa,
      'Stone jambs still mark the approach from Jaffa. The arch may have disappeared altogether. Its broken spring here is one possible reading.'),
    site('western-court','The old base of David’s Tower',-279,101,25,96,2.47,-.05,westernCourt,
      'The citadel survived the first dismantling in 1219. A second demolition followed in 1239. The large lower courses are much older.'),
    site('sepulchre','Church of the Holy Sepulchre',-120,-166,34,127,-.21,.066,sepulchre,
      'Light enters the rotunda through its open timber crown. The tall bell tower remains after the damage of 1244. The date when the right doorway was sealed is uncertain.'),
    site('rock','Dome of the Rock',407,-113,33,132,.44,terraceYaw,rock,
      'A lead dome crowns the octagon. Earlier mosaics still cover parts of the outer walls. Their colours and the arrangement of the six stairways are estimates.'),
    site('qibli','Al-Aqsa · southern hall',437.7,87.5,32,137,-2.79,.14,qibli,
      'The central porch gained a high dome in 1217–18. I show three arches in front of seven doors. The four outer porch bays probably came later.'),
    site('grammar','The grammar school',373.7,-46.4,8,42,-2.76,pi+.14,grammar,
      'Two domed chambers project beyond three open arches. Teaching here is recorded early in the century. The panelled portal visible today came much later.'),
    site('chain','Chain and Tranquillity gates',315,-34,8,37,-1.19,.143-pi/2,silsila,
      'The paired gates take their form from earlier entrances. Reused carved elements enrich the short western porch, dated tentatively to the late 1190s.'),
    site('cup','Basin before the prayer hall',425.3,5,6,25,.79,.14,ablution,
      'A fountain is recorded here in 1193. Its later renewals make the first design uncertain. A low basin marks its place between the stairs and the mosque.'),
    site('mercy','Bab al-Rahma · Gate of Mercy',576,-219,11,59,1.58,pi/2+.116,mercy,
      'Two arches face the Kidron Valley. The vaulted chambers lie within a much older stretch of retaining wall. I show closed timber doors. The date of permanent masonry infill remains uncertain.'),
    site('north-portico','Arcade near Bab Hitta',411,-338,11,44,.43,.093,northPorch,
      'Al-Muʿazzam renewed the northern portico. Five bays indicate the kind of shelter it provided. Its full extent in this year is uncertain.'),
    site('solomon','Dome of Solomon',358,-306,6,27,.58,.12,northernDome,
      'An octagonal shelter marks the north of the court. The name and attribution vary. I show clustered shafts and leave the spaces between them open.'),
    site('salahiyya','Salahiyya school · St Anne',514.41,-486.83,20,83,-1.59,.384-pi/2,school,
      'A slab above the west door dates the school to 1192–93. The apses and the high central dome preserve the outline of the earlier church.'),
    site('khanqah','Khanqah of Saladin',-149,-217,16,58,.45,.083,khanqah,
      'A community of Sufis occupied the former Latin patriarch’s palace. A gate and two unequal ranges suggest the court before its later minaret.'),
    site('muristan','The Muristan courts',-90,-54,48,151,.37,.063,muristan,
      'Hospital halls, older churches and a new foundation shared this block. Their exact boundaries remain disputed. Small roof lights punctuate the long vaults.'),
    site('three-lanes','Three vaulted lanes',-1,-50,12,129,.37,.045,lanes,
      'Three passages follow the line of the older street. Stone shops divide them. Gaps admit light, though the length of continuous roofing in 1250 is uncertain.'),
    site('lodging','Court in the Maghrebi quarter',275,43,13,47,-.37,.17,lodging,
      'An endowment around 1193 provided lodging west of the Haram. This small house with a shaded court is an example. Its plan and position are conjectural.'),
    site('james','Armenian church of St James',-184,276,21,79,-1.21,-1.43,james,
      'The dome sits above a compact three-bay church. The stone crosses along the porch and the adjacent roofs suggest a much altered ensemble.'),
    site('damascus','Bab al-Amud · northern road',-62,-517,16,66,-2.64,.67,north,
      'Excavation suggests a partial repair between two episodes of destruction. The northern road threads between the remnants of the earlier entrance.'),
    site('northwest','Reused masonry on the west',-404,-190,10,62,-1.1,-1.23,northwest,
      'Excavators found the base of a square building nearly twelve metres across. Rough centres stand proud of the dressed margins. The surviving height is unknown.'),
    site('eastern','Broken eastern courses',555,-569,14,72,1.53,pi/2+.109,eastern,
      'Excavation on this side found earlier masonry still four metres high. The short wall and scattered facing stones suggest an uneven collapse.'),
    site('southern','Stone footing on the south',-221,426,13,78,.45,.016,south,
      'A large foundation lies across the older alignment. Its full size is reconstructed by comparison with other remains along the southern wall.'),
    site('stephen','Ruins of St Stephen',-116,-853,14,64,.54,.11,stephen,
      'The church outside the northern entrance had lost much of its stone by this date. Low courses suggest the earlier nave within the fields.'),
    site('cenacle','The Upper Room on Mount Zion',-172,598,13,97,-.28,.092,cenacle,
      'The surviving upper chamber stands near a larger ruined church. Pilgrims give different impressions of how much still stood after 1219 and 1244.'),
    site('mary','Tomb of Mary',818,-362,14,54,.29,.13,mary,
      'The upper church had been taken down. A framed portal marks the descent to the crypt, still visited in the thirteenth century. The underground spaces are omitted.'),
    site('ascent','Ascension shrine on al-Tur',1331,-211,17,63,-.88,.153,ascent,
      'Pilgrims describe a shared shrine. The small open octagon stands within fragments of the larger church. The date of the infill is uncertain.'),
    site('kidron','The monument called Absalom’s',741,-24,6,49,-1.11,.022,absalom,
      'A carved square base carries a separate drum and curved cone. Its traditional name is much later than the ancient stonework.'),
    site('tombs','Kidron rock-cut façades',752,35,12,55,-1.09,.036,tombs,
      'The older columned front of the Benei Hezir tomb lies north of the square monument called Zechariah’s. The amount of exposed rock is uncertain.'),
    site('bethany','Bethany · abbey remains',2409,591,22,83,.61,.13,bethany,
      'East of the tomb of Lazarus stand the remains of a church and convent. Their roofs may already have fallen after the end of the Latin abbey.'),
    site('cross','Monastery of the Cross',-2152.43,546.16,30,89,-1.38,-pi/2,cross,
      'Three apses close the east end of this Georgian church. The lower domes and the arcaded court are reconstructions. Its later use as a Sufi convent began under Baybars.'),
    site('karem','St John at Ayn Karim',-6436,991,13,59,-1.37,-1.48,karem,
      'An earlier pilgrimage account places a church beside this village. The partly roofed nave is one possible state after the twelfth century.'),
    site('samwil','Nabi Samwil · the hilltop abbey',-4812,-6189,23,124,.26,.27,samwil,
      'After the loss of the abbey in 1187, large stone foundations remained. The extent of the surviving church above them in 1250 is uncertain.')
  ],
  zones,routes,pads
}
export default city
