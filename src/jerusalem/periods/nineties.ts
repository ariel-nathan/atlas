import type {Ground,Landmark,Point} from '../types.ts'
import {ll,type Period} from '../period.ts'
import {hurva,cardo} from './nineties/quarter.ts'
import {western,porat,excavations,robinson} from './nineties/plaza.ts'
import {dome,scales,aqsa,westWalk,qaytbay,fakhriyya,terrace,central} from './nineties/sanctuary.ts'
import {sepulchre,omar,redeemer,dormition,magdalene,nations,ascension} from './nineties/churches.ts'
import {damascus} from './nineties/damascus.ts'
import {jaffa,citadel,james} from './nineties/gates.ts'
import {railway,freight,bus,ymca,kingDavid,notreDame,rockefeller,mill,mamilla} from './nineties/civic.ts'
import {theatre} from './nineties/talbiya.ts'
import {clal,plazaHotel,gilo,shrine,museum} from './nineties/modern.ts'
import {cityHall,bridge,village,justice} from './nineties/courts.ts'
import {hakawati,orient,cinema,khan,amphitheatre,scopus} from './nineties/culture.ts'
import {andrew} from './nineties/andrew.ts'
import {stadium,malha} from './nineties/rephaim.ts'
import {angle,approach,gateFooting,grade} from './nineties/valley.ts'
import {core,lanes,pads} from './nineties/plan.ts'
import {districts} from './nineties/districts.ts'
import {arteries} from './nineties/streets.ts'
import {buildings} from './nineties/blocks.ts'

function site(key:string,name:string,[x,z]:Point,clear:number,range:number,yaw:number,
              build:Landmark['build'],note:string,footing?:Ground):Landmark & {footing?:Ground}{
  return {id:'nineties-'+key,name,lon:35.231+x/94735,lat:31.777-z/110896,clear,range,yaw,build,note,footing}
}

const landmarks:Landmark[]=[
  site('safra','Safra Square',[-674,-376],38,147,-.61,cityHall,
    'Rows of palms shelter the approach from Jaffa Road. The grid of red and pale paving opens toward the new civic buildings, completed in 1993.'),
  site('hakawati','El-Hakawati · Palestinian National Theatre',[-120,-1289],18,58,.84,hakawati,
    'The shell of the Nuzha Cinema became a theatre in 1984. Look for the tall wooden entrance and grilles. The façade follows a later photograph and its 1995 finish is uncertain.'),
  site('orient','Orient House · Bayt al-Sharq',ll(35.23001,31.78905),13,47,1.51,orient,
    'Twin staircases climb to a balcony below the glazed gable. In 1995 the nineteenth-century house served as a Palestinian diplomatic office. Its precise frontage is uncertain.'),
  site('hurva','The open arch of the Hurva',ll(35.231377,31.775321),18,46,.55,hurva,
    'A single arch spans the ruined synagogue beside the minaret of Sidna Omar. The arch is approximately 16 m high. Sources differ about which side was restored.'),
  site('cardo','The restored Cardo',ll(35.2308996,31.7750291),12,57,.65,cardo,
    'Six columns stood in the open here according to a 1992 account. Follow the paving to the north and the street continues under a two-storey school.'),
  site('plaza','Western Wall · al-Buraq',ll(35.23425164,31.77665826),37,119,-1.13,western,
    'The broad plaza occupies much of the former Maghrebi Quarter. Small buildings line the northwest corner and the old covered ascent still rests on earth and earlier masonry.'),
  site('robinson','Excavation at Robinson’s Arch',[320,119],10,68,-1.27,robinson,
    'Excavation resumed in 1994. Large fallen blocks still interrupt the newly exposed street near the southwest corner. The extent cleared by 1995 is uncertain.'),
  site('porat','Porat Yosef',[239,194],18,88,1.14,porat,
    'Domestic rooms and study halls step down the slope behind deep arched openings. Porat Yosef forms part of the rebuilt approach to the plaza.'),
  site('excavations','Southern steps',[389,166],33,134,.55,excavations,
    'Fragments of monumental stairs and later structures stand in the open. The visitor center here belongs to a later phase. The layout of exposed remains is approximate.'),
  site('dome','Dome of the Rock',central,41,114,.67,dome,
    'The newly gilded dome catches the light above blue tilework. In 1994 gold-coated metal plates replaced the earlier gold-colored aluminum skin.'),
  site('scales','The Scales and al-Kas',terrace(0,60),8,139,1.82,scales,
    'Eight arcades rise above flights of stairs at the edges of the upper court. Follow the long sightline south across the round fountain toward the prayer hall.'),
  site('qaytbay','Sabil of Qaytbay',[329.2,-86.35],6,23,1.03,qaytbay,
    'The little fountain on the west side of the court has three grilled windows and a doorway facing east. The carved dome is shown with a simplified ribbed profile.'),
  site('riwaq','Western riwaq',terrace(-101,-53),12,153,1.04,westWalk,
    'Rooms sit over a covered walk along the western edge of the enclosure. The spacing of the openings and the grouping of the roof domes are estimates.'),
  site('fakhriyya','Al-Fakhriyya and the Islamic Museum',[354,116],9,59,-.92,fakhriyya,
    'At the bend in two older halls a square tower rises above the roof. The museum has occupied this corner of the sanctuary since 1929.'),
  site('aqsa','Al-Aqsa prayer hall',ll(35.23562,31.77619),35,126,-2.63,aqsa,
    'A dark lead cap rises above the seven-aisled hall. The restorers replaced the aluminum covering following the 1969 fire. Finishes on the lower roofs are approximate.'),
  site('sepulchre','Church of the Holy Sepulchre',[-122,-166],31,103,.43,sepulchre,
    'The western rotunda already has its new lead roof. The interior decoration completed in 1997 is still to come. The smaller dome sits above the Katholikon.'),
  site('omar','Mosque of Omar',[-128,-98],8,55,-.72,omar,
    'A balcony wraps the square minaret rising beside the church forecourt. The street front below follows the outline of the prayer room.'),
  site('redeemer','Church of the Redeemer',ll(35.23056,31.77789),17,85,-.99,redeemer,
    'The pointed bell tower marks the western end of this Lutheran church. The low dome behind it stands close to the older roofs of the Muristan.'),
  site('jaffa','Jaffa Gate · Bab al-Khalil',ll(35.2275435,31.7766282),10,48,-2,jaffa,
    'The entrance turns at right angles between two portals. Beside the gatehouse the much wider roadway, cut through in 1898, leads into the square.'),
  site('mamilla-works','Mamilla bridge works',[-409,19],13,72,-.46,bridge,
    'An archaeological inspection in 1995 recorded work on concrete supports above a buried bathhouse. The complete footbridge appears in the 1997 report.'),
  site('village','David’s Village',[-616,99],37,123,2.74,village,
    'Terraced homes cross narrow lanes on the southern slope. The first phase was complete by 1992, the second by 1996. Their exact boundary is unknown.'),
  site('citadel','Tower of David Museum',ll(35.228,31.776),29,144,-1.06,citadel,
    'Museum galleries opened inside the old stone towers in 1989. Paths above the inner court reveal earlier masonry below the Ottoman skyline.'),
  site('damascus','Damascus Gate · Bab al-Amud',approach,18,80,angle-Math.PI,damascus,
    'Steps surround the forecourt above the excavated Roman arch. Inside the Ottoman gate, turn left and then right to descend towards the fork between Khan al-Zayt and al-Wad.',gateFooting),
  site('james','Armenian Cathedral of Saint James',ll(35.22908,31.77455),16,68,-1.15,james,
    'Inside the old convent precinct the cathedral opens toward a west-facing arcade. A small bell tower stands beside the high stone drum.'),
  site('dormition','Dormition Abbey',ll(35.228991,31.772155),20,108,-.93,dormition,
    'The circular church and its high conical roof face the new open-air theatre across the valley. A separate bell tower breaks the outline of the southern ridge.'),
  site('magdalene','Church of Mary Magdalene',ll(35.240855,31.7789),13,56,-1.14,magdalene,
    'Seven onion domes rise through olive trees above the Kidron valley. Their proportions and the lower terraces are approximate.'),
  site('nations','Church of All Nations',ll(35.239763,31.779305),17,63,-1.18,nations,
    'The portico faces west across the Kidron valley. Count the twelve small domes behind the triangular front of the church.'),
  site('russian-bell','Ascension convent bell tower',ll(35.24744,31.77883),10,125,-1.38,ascension,
    'The tower rises some 64 m above the ridge. Far below on the slope, several churches cluster around Gethsemane.'),
  site('scopus','Jerusalem Center on Mount Scopus',[1313,-1110],29,145,-.77,scopus,
    'Repeated arches descend in terraces from the large glazed hall. This eight-level university center opened in stages during the 1980s and was dedicated in 1989.'),
  site('station','Jerusalem railway terminus',[-618,1057.2],18,85,-1.02,railway,
    'A high central pavilion and two low wings face the tracks. Trains still called here in 1995. The line passes the separate warehouses to the south.'),
  site('rail-shed','Railway freight shed',[-610,1116],16,83,-.94,freight,
    'South of the passenger station, a long warehouse stands beside the tracks. Its pitched roof follows the type recorded in the conservation survey. The loading bays are approximate.'),
  site('bus','Old central bus terminal',ll(35.20322,31.78913),32,131,.95,bus,
    'The old platforms remain open to the sky. A decision to replace the station came in 1995. Construction of the tall enclosed terminal began in 1998.'),
  site('khan','Khan Theatre',[-590,953],23,88,.44,khan,
    'The nineteenth-century khan at the edge of the station yard became a theatre in 1967. Its vaulted arcade and courtyard preserve the scale of the earlier building.'),
  site('andrew','St Andrew’s Scottish Memorial Church',[-544,897],14,77,-.88,andrew,
    'A shallow dome and a square belfry rise above a long guest house by the railway. The church, completed in 1930, combines local stone with small panels of Armenian ceramic decoration.'),
  site('cinematheque','Jerusalem Cinematheque',[-474,789],20,87,1.33,cinema,
    'The film center opened here in 1981. The first halls nestle into the slope below Hebron Road. Their grouping before the later expansion is approximate.'),
  site('amphitheatre','Sultan’s Pool amphitheatre',[-483,513],36,142,.43,amphitheatre,
    'The dry reservoir became an open-air venue. By 1981 there was an amphitheatre below the walls. Seating and stage dimensions are illustrative.'),
  site('ymca','Jerusalem YMCA',ll(35.2215523,31.7742883),31,138,1.21,ymca,
    'A 46 m tower built in the 1930s rises between two domed wings. A series of stone arches connects the three parts of the building.'),
  site('king-david','King David Hotel',ll(35.2225158,31.7743582),31,124,1.18,kingDavid,
    'The garden side of the hotel looks east across the valley. The two upper storeys date from 1967.'),
  site('notre-dame','Notre Dame of Jerusalem',ll(35.2259506,31.7800022),27,129,1.04,notreDame,
    'Round towers mark the entrance to the nineteenth-century hospice opposite New Gate. Its long façade now overlooks the civic precinct at Safra Square.'),
  site('rockefeller','Palestine Archaeological Museum',[446,-820],31,134,.43,rockefeller,
    'The Rockefeller Museum has a tall octagonal tower. Two arcades frame the long reflecting pool at the heart of the 1930s building.'),
  site('mamilla','Mamilla Pool',[-983,-109],39,118,.47,mamilla,
    'The old stone basin lies west of the new construction. Only small patches of runoff are shown. There is no record here of water depth for a particular day.'),
  site('mill','Montefiore windmill',ll(35.2242095,31.7715324),7,33,.77,mill,
    'The stone tower had housed an exhibition since 1982. The sails recall earlier restoration work and their precise form is uncertain.'),
  site('clal','Clal Center',[-1562,-791],48,156,2.89,clal,
    'The tower marks the Alliance school site. A small gate near the podium recalls the demolished school and the change in scale along Jaffa Road.'),
  site('plaza-hotel','Jerusalem Plaza tower',[-1248,74],26,126,1.1,plazaHotel,
    'The deep concrete balconies of this 1970s hotel cast stripes of shade across the high façade on King George Street.'),
  site('theatre','Jerusalem Theatre',[-1459,898],29,161,.49,theatre,
    'The square on Marcus Street leads to Sherover’s glass doors. Follow the raised walk around to the fan of steps on Chopin Street. The Crown wing opened here in 1986 with three more halls.'),
  site('court','Supreme Court building',[-2597,-428],42,169,.68,justice,
    'A copper pyramid rises from a circular court within a square wing. The 1992 building juxtaposes this geometry with a long, low cloister.'),
  site('shrine','Shrine of the Book',[-2661,394],21,82,-.52,shrine,
    'The black basalt wall marks the descent beside the square pool. Beyond the fountain and its shaded seats, five curved terraces step down the western slope of the Billy Rose Art Garden.'),
  site('museum','Israel Museum galleries',[-2542,526],25,183,-.69,museum,
    'From the garden a long outdoor stair climbs to the gallery entrance. South of the court the art galleries have grown again. The last wing in this phase was completed in 1992.'),
  site('stadium','Teddy Stadium',[-3804,2867],72,230,.61,stadium,
    'Two long stands face each other across the pitch. The northern stand arrived near the end of the decade and the southern one much later.'),
  site('malha','Malha · Jerusalem Mall',[-4142,2814],73,231,-.83,malha,
    'A broad low building opened at Malha in 1993 beside the new stadium. Roof lights and access courts represent the earlier complex in outline.'),
  site('gilo','Gilo terraces',[-3840,5220],23,90,-.96,gilo,
    'An external stair climbs six stepped levels. This example of an early housing type stands within a larger built area than in 1980. Its location is illustrative.')
]

const period:Period & {grade:(base:Ground)=>Ground}={
  id:'nineties',issue:'ATLAS-0033',year:1995,style:'contemporary',
  name:'Jerusalem in 1995',
  summary:'Palms line the new civic square and an old cinema in Sheikh Jarrah has become El-Hakawati Theatre. Outside Jaffa Gate, work begins on a crossing above the remains of a bathhouse.',
  evidence:'Contemporary inspections, photographs and maps guide the scene. The phase boundaries at Mamilla, street frontage and outer housing groups are approximate.',
  changes:[
    'A bright new gold skin covers the Dome of the Rock. The Hurva still has an open arch.',
    'Stepped seating fills the approach to Damascus Gate. Restored columns line the Cardo.',
    'Two stands flank the pitch at Malha while trains still run to the older terminus.'
  ],
  landmarks,zones:[...core,...districts],routes:[...lanes,...arteries],buildings,pads,grade
}
export default period
