import type {Landmark,Point} from '../types.ts'
import type {Period} from '../period.ts'
import {absalom,angle,ascent,azimuth,bethany,bethesda,cross,crossYaw,hall,john,kathisma,margin,market,
  mary,mercy,north,northYaw,portal,rock,rotunda,shopYaw,sion,west,westYaw,zechariah} from './fatimid/controls.ts'
import {gateOfMercy,portalHall,terrace} from './fatimid/courts.ts'
import {prayerHall,shrines} from './fatimid/sanctuary.ts'
import {saintJohn,sepulchre} from './fatimid/resurrection.ts'
import {davidGate,marketStreet,northGate} from './fatimid/lanes.ts'
import {absalomStone,brokenCourts,greatPools,holySion,maryCourt,springRooms,westernReservoir,
  zechariahStone} from './fatimid/valleys.ts'
import {lazarium,monastery,octagons,onOlivet} from './fatimid/hills.ts'
import {pads,routes,salvaged,zones} from './fatimid/plan.ts'
import {countryside,tracks} from './fatimid/country.ts'

/** Coordinates and local orientation belong to the plan. Camera bearing
 * is independent. The viewer supplies the translation and ground level. */
function site(key:string,name:string,[x,z]:Point,rotation:number,clear:number,range:number,yaw:number,
              model:Landmark['build'],note:string):Landmark {
  return {id:'fatimid-'+key,name,lon:35.231+x/94735,lat:31.777-z/110896,clear,range,yaw,note,
    build(m) {
      const saved=m.material
      m.push(0,0,0,rotation)
      model(m)
      m.pop()
      m.material=saved
    },
  }
}

const period:Period={
  id:'fatimid',issue:'ATLAS-0028',year:1055,style:'umayyad',name:'Fatimid Jerusalem',
  summary:'A new southern wall leaves Siloam and Mount Zion outside the city. A visitor approaching the Holy Sepulchre now enters from a court on the south.',
  evidence:'Nāṣir-i Khusraw described Jerusalem in 1047. Excavations and later surveys help locate the buildings. Roof shapes, the exact southern wall line and the state of several older churches remain uncertain.',
  changes:[
    'A short row of chapels faces the rebuilt rotunda across an open court.',
    'Six stairways rise to a platform edged with green marble.',
    'Seven aisles run the length of the rebuilt Friday mosque.',
  ],
  landmarks:[
    site('sepulchre','Church of the Resurrection',rotunda,angle,21,112,.48,sepulchre,
      'After the destruction of 1009, builders added an apse to the rotunda and chapels around the court. The old basilica is gone. The rounded lead roof is a possible reconstruction.'),
    site('rock','Dome of the Rock',rock,azimuth,36,116,.56,m=>{terrace(m);shrines(m)},
      'Nāṣir described lead on the roof, teak doors and a green marble rail. The Chain pavilion stands east of the Rock. The positions of the two smaller domes are uncertain.'),
    site('portal','Western entrance to the Haram',portal,azimuth,9,61,-1.44,portalHall,
      'Nāṣir describes a stone dome over gilded brass doors. He calls this David’s Gate. Its identification with the later Chain entrance is plausible. The mosaic pattern is conjectural.'),
    site('aqsa','Al-Aqsa prayer hall',hall,azimuth,28,139,-2.63,prayerHall,
      'Al-Ẓāhir’s rebuilding gave the hall seven aisles. A high gable and clerestory mark the wide middle aisle. The distribution of doors follows one reading of the 1047 account.'),
    site('mercy','Gates of Mercy and Repentance',mercy,azimuth,12,69,1.23,gateOfMercy,
      'The traveler describes dressed stone, iron and brass at the eastern entrance. The paired arches survive in altered form. The roof and decorated doors are inferred.'),
    site('west-gate','David Gate',west,westYaw,12,81,-1.11,davidGate,
      'The western road passed through an earlier gate east of today’s Jaffa Gate. Paving survives. A single arch, reused blocks and upper rooms suggest the street front.'),
    site('north-gate','Northern gate and fork',north,northYaw,13,72,.91,northGate,
      'Two paved streets diverge inside the northern arch. Older masonry remained in use here. The small arcades and the height of the gate are uncertain.'),
    site('lanes','Shops on the western street',market,shopYaw,12,85,.26,marketStreet,
      'Narrow fronts have taken over much of the broad Roman street. The traveler described paved lanes and high bazaars. The timber shades and upper rooms are illustrative.'),
    site('john','St John in the Muristan',john,.07,12,50,-1.18,saintJohn,
      'Three rounded lobes and a passage on the west belong to the older building. The date of its use as a church and the addition of a second storey are debated.'),
    site('bethesda','Bethesda pools',bethesda,.089,17,79,-.99,greatPools,
      'An older church crossed the dividing wall between two pools. A small chapel suggests possible continued use. The scale of damage after 1009 is unknown.'),
    site('courts','Stonework below the terrace',salvaged,azimuth,19,93,.5,brokenCourts,
      'Parts of the earlier Umayyad courtyard buildings had been quarried or reused by this time. Low walls mark the earlier alignment. The standing heights are uncertain.'),
    site('sion','Remains of Holy Sion',sion,.091,23,79,-.73,holySion,
      'The church burned in 996. A chronicler reports the reuse of stone from here in 1033. Its position outside the new city is clearer than the extent of the surviving walls.'),
    site('siloam','Buildings at Siloam',margin,.22,11,79,1.06,springRooms,
      'In 1047 Nāṣir described buildings beside the spring and a village with gardens farther down. The rooms and the extent of visible water in the upper pool are illustrative.'),
    site('mary-tomb','Mary’s tomb in the valley',mary,-.27,13,62,.05,maryCourt,
      'A low entrance marks the crypt. The amount of the upper church still standing before the twelfth-century rebuilding is uncertain.'),
    site('absalom','Monument called Absalom',absalom,-.031,7,56,-1.07,absalomStone,
      'A visitor in 1047 marveled at the stone cap. The lower part was cut from rock, the upper part built of masonry. Absalom is a traditional name for the monument.'),
    site('tombs','Zechariah and Benei Hezir',zechariah,.087,9,63,-1.37,zechariahStone,
      'A stone pyramid and a columned façade mark older burial monuments. The cliff and amount of rubble at the foot of the slope are uncertain.'),
    site('ascension','Ascension site on Olivet',ascent,.047,18,68,-.92,onOlivet,
      'The earlier church was circular, with its center open to the sky. The amount of standing masonry before the Latin rebuilding is unknown.'),
    site('bethany','Lazarus shrine at Bethany',bethany,.081,19,73,-.61,lazarium,
      'Excavators found a 27 by 16 metre church east of the court and tomb. The roof was rebuilt in the Latin period. How much survived here in 1055 is unclear.'),
    site('cross','Monastery of the Cross',cross,crossYaw,24,92,-.62,monastery,
      'A manuscript copied here dates to 1055. The Georgian church may have been almost finished. The arrangement of the small domes follows later evidence.'),
    site('mamilla','Mamilla reservoir',[-982,-110],0,33,158,.36,westernReservoir,
      'The later masonry widens toward the eastern end. Runoff collected here above the western city pool. The water level and surviving courses in 1055 are unknown.'),
    site('kathisma','Kathisma on the south road',kathisma,.065,21,71,.88,octagons,
      'Concentric octagons trace an earlier church. Eighth-century repairs are documented, but the date it fell into ruin and the number of standing columns are uncertain.'),
  ],
  zones:[...zones,...countryside],routes:[...routes,...tracks],pads,
}

export default period
