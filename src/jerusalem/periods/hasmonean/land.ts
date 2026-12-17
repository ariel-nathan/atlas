import type { Period, Zone } from '../../period.ts'
import type { Point } from '../../types.ts'
import { baris, channel, corner, givati, gihon, houses, jason, kidron, palace, pottery,
  quarry, siloam, summit, zion } from './places.ts'
import { basinLevel } from './water.ts'

// Keep the level part back from the outer edge of each high retaining face.
export const pads: Period['pads'] = [
  {outline:summit.rect(45,24,104,104),altitude:738},
  {outline:baris.rect(0,0,22,22),altitude:742},
  {outline:corner.rect(13,-2,25,28),altitude:773},
  {outline:palace.rect(0,0,18,22),altitude:764},
  {outline:kidron.rect(0,.5,5,7.7),altitude:686},
  {outline:siloam.rect(-16,11,23,27),altitude:basinLevel},
  {outline:siloam.rect(-52,-37,12.65,10.5),altitude:basinLevel+4.1}
]

const quarter = (name: string,density: number,yaw: number,floors: number,
  points: Point[]): Zone => ({
    name,density:Math.min(.99,density*1.31),yaw,floors,points,
    use:density>.62 ? 'dense' : density>.39 ? 'residential' : 'suburb'
  })
const area = (name: string,use: Zone['use'],points: Point[]): Zone => ({name,use,points})

export const zones: Zone[] = [
  // The older southeastern ridge. The detached west bank leaves the low way open.
  quarter('Above the meeting of the valleys',.64,.12,1.27,
    [[326,61],[400,46],[462,48],[466,116],[401,141],[338,150]]),
  quarter('The eastern shoulder',.51,-.21,1,
    [[478,62],[569,44],[520,167],[476,208],[464,141]]),
  quarter('Ophel slope',.79,.09,1.36,
    [[344,159],[452,139],[464,209],[422,243],[357,260]]),
  quarter('Yards on the descent',.76,.15,1.22,
    [[355,266],[426,251],[467,215],[475,263],[446,335],[368,355]]),
  quarter('The crest above the spring',.86,-.09,1.46,
    [[372,360],[447,341],[455,412],[438,494],[357,474]]),
  quarter('The south ridge',.81,-.17,1.24,
    [[358,480],[439,500],[438,567],[406,626],[359,607]]),
  quarter('Houses above the hollow',.61,.06,1,
    [[359,615],[406,633],[440,599],[432,681],[398,665],[367,657]]),
  quarter('Along the upper valley',.55,.13,1.18,
    [[245,50],[312,43],[321,127],[291,216],[241,186]]),
  quarter('West bank courts',.63,.04,1.34,
    [[231,204],[290,228],[315,327],[285,394],[223,345]]),
  quarter('Below the high spur',.46,.21,1,
    [[204,356],[281,403],[282,509],[237,485],[193,436]]),

  // Separate groups on the western hill with gaps on the steep flanks.
  quarter('By the northern return',.57,.033,1.26,
    [[-244,79],[-135,72],[-117,132],[-249,158]]),
  quarter('Head of the transverse valley',.62,.11,1.39,
    [[-124,72],[-7,60],[29,126],[-112,132]]),
  quarter('West of the high court',.72,.17,1.54,
    [[11,58],[76,60],[80,129],[39,135]]),
  quarter('High court descent',.61,.15,1.39,
    [[151,50],[225,34],[227,177],[183,167],[149,120]]),
  quarter('Western slope rooms',.43,-.062,1.04,
    [[-254,168],[-167,154],[-157,234],[-239,262],[-270,220]]),
  quarter('Ridge house groups',.7,.02,1.23,
    [[-157,150],[-36,142],[-14,255],[-141,254]]),
  quarter('Across the ridge',.65,.13,1.37,
    [[-25,145],[101,147],[93,221],[32,263],[0,253]]),
  quarter('The upper lanes',.6,.17,1.21,
    [[116,145],[201,188],[211,283],[110,309],[79,251],[107,224]]),
  quarter('Overlooking Hinnom',.33,-.07,1,
    [[-263,284],[-190,265],[-161,325],[-191,407],[-225,379]]),
  quarter('South of the crest',.56,.12,1.09,
    [[-162,273],[-10,266],[5,359],[-69,379],[-137,321]]),
  quarter('Below the upper lanes',.62,.21,1.24,
    [[12,276],[65,254],[133,359],[115,390],[34,367]]),
  quarter('The southern shelf',.44,.23,1,
    [[-146,367],[-55,399],[-33,534],[-104,516],[-177,436]]),
  quarter('East of the shelf',.54,.099,1.13,
    [[-35,395],[101,413],[151,495],[112,562],[-11,537]]),
  quarter('The wall gardens',.29,.19,1,
    [[-90,545],[3,566],[28,636],[-52,631]]),
  quarter('A fold of the slope',.34,.13,1,
    [[69,584],[152,564],[201,624],[138,672],[96,642]]),
  quarter('Above the outer bend',.48,.04,1,
    [[-284,413],[-227,444],[-202,520],[-221,566],[-263,531]]),
  quarter('On Mount Zion',.47,.15,1.09,
    [[-207,539],[-133,549],[-86,606],[-103,653],[-197,630]]),
  quarter('Within the lower turn',.39,.089,1,
    [[-204,660],[-108,673],[-72,712],[-99,771],[-173,762],[-201,708]]),
  quarter('Southern high ground',.36,.14,1,
    [[-48,674],[69,670],[86,731],[33,758],[-44,744]]),
  // The suggested northern occupation is sparse and has no separate circuit.
  quarter('Outside the crossing',.27,.08,1,
    [[-58,-73],[18,-89],[63,-29],[25,16],[-47,11]]),
  quarter('Ledge north of the valley',.33,.19,1,
    [[106,-89],[216,-102],[224,-37],[178,1],[131,-6]]),

  area('Square sanctuary enclosure','open',summit.rect(45,24,126,126)),
  area('North scarp','open',baris.rect(0,4,26,33)),
  area('Northwestern corner','open',corner.rect(13,-4,31,32)),
  area('House with an eastern prospect','open',palace.rect(0,0,24,31)),
  area('House terraces','open',houses.rect(0,0,25,22)),
  area('Open cuttings','open',quarry.rect(0,0,26,25)),
  area('Potsherd banks','open',givati.rect(0,0,20,21)),
  area('Spring bank','open',gihon.rect(-3,0,21,21)),
  area('Old reservoir and higher outlet','open',siloam.rect(-25,-5,44,46)),
  area('Porch in the east cliff','open',kidron.rect(0,-3,30,17)),
  area('The western rock courts','open',jason.rect(0,1,15,17)),
  area('Plastered conduit','open',channel.rect(0,0,13,18)),
  area('Terrace of the clay ovens','open',pottery.rect(0,0,22,21)),
  area('The southern cuttings','open',zion.rect(0,7,21,13)),
  area('Above the western terraces','garden',[[-225,581],[-191,647],[-219,680],[-254,625]]),
  area('Southern wall terraces','field',[[-159,796],[-84,772],[14,787],[-18,811],[-145,819]]),
  area('Ridge garden','grove',[[101,693],[148,677],[191,729],[125,752]]),
  area('Forecourt below the steps','square',[[459,43],[511,35],[514,72],[468,80]]),
  area('Crossing inside the wall','square',[[-103,62],[-64,60],[-58,93],[-92,103]]),
  area('Valley floor','open',[[302,109],[325,101],[357,371],[337,608],[298,665],[320,371]]),
  area('Lower bank gardens','garden',[[295,709],[337,711],[341,761],[295,760]]),
  area('Ground by the dam','garden',[[202,636],[298,582],[282,712],[251,729],[219,705]]),
  area('Below the southern houses','garden',[[151,520],[190,455],[261,541],[218,601]]),
  area('Slope below the high court','garden',[[134,329],[181,318],[192,421],[154,465],[131,397]]),
  area('Southern ridge hollow','garden',[[-179,486],[-139,506],[-105,567],[-151,557]]),
  area('Western spring plots','garden',[[-261,371],[-203,408],[-191,472],[-230,433]]),
  area('Cut ground and gardens','garden',[[-181,-114],[-84,-148],[-67,-44],[-146,-26]]),
  area('North valley orchards','grove',[[30,-233],[212,-269],[207,-122],[74,-140]]),
  area('The northern saddle','field',[[-337,-371],[-131,-412],[-87,-283],[-183,-174],[-298,-239]]),
  area('Western descent','grove',[[-574,-122],[-365,-70],[-394,120],[-548,189],[-658,98]]),
  area('Hinnom terraces','garden',[[-472,227],[-373,202],[-419,391],[-332,512],[-411,564],[-503,362]]),
  area('Hinnom cliffs','cemetery',[[-467,597],[-381,546],[-302,713],[-248,848],[-385,807]]),
  area('Ground south of the pool','cemetery',[[-14,870],[244,872],[275,993],[24,954]]),
  area('Southern fields','field',[[-369,945],[-66,989],[202,1080],[43,1244],[-279,1133]]),
  area('Terraces under the eastern wall','field',[[589,30],[636,23],[555,255],[492,319],[512,231]]),
  area('Kidron gardens','garden',[[496,314],[564,295],[577,427],[524,555],[471,552]]),
  area('Lower Kidron bank','grove',[[469,571],[517,563],[466,753],[452,781],[459,656]]),
  area('Kidron cliff and burial ground','cemetery',[[740,-59],[887,-79],[793,236],[657,408],[646,314]]),
  area('The Silwan scarp','cemetery',[[637,415],[739,382],[649,707],[558,774],[550,644]]),
  area('Upper Kidron groves','grove',[[785,-590],[957,-424],[897,-184],[720,-70],[704,-320]]),
  area('Eastern hill groves','grove',[[1031,-226],[1288,-316],[1258,128],[1074,342],[890,217]]),
  area('Edge of the eastern ridge','field',[[1156,364],[1303,177],[1627,259],[1623,497],[1359,562]]),
  area('Northern streambed plots','field',[[589,-895],[732,-867],[700,-583],[612,-516],[580,-670]]),
  area('Cistern country','garden',[[229,-514],[416,-569],[495,-425],[506,-304],[295,-349]]),
  area('Northern cut rock','cemetery',[[-210,-798],[216,-935],[296,-692],[124,-583],[-122,-595]]),
  area('Burial ground to the west','cemetery',[[-1843,333],[-1618,289],[-1475,435],[-1645,578],[-1799,515]]),
  area('Across the western hills','grove',[[-1287,188],[-935,104],[-811,283],[-946,601],[-1147,495]]),
  area('Western high fields','field',[[-1393,-869],[-934,-656],[-713,-303],[-1271,-438]]),
  area('Bench above the workshops','field',[[-2810,-865],[-2681,-806],[-2618,-660],[-2876,-647]]),
  area('Qiryat Moshe plots','field',[[-3391,-929],[-3210,-1046],[-3023,-940],[-3100,-772],[-3294,-791]])
]

// Approximate centres from period finds. A building find can support a
// small farm group. Isolated installations are represented by plots alone.
type Holding = [string,number,number,number,number,number]
const holdings: Holding[] = [
  ['Nebi Samuel',-4800,-6200,155,108,.28],
  ['Kh. al-Bir',-2900,-5900,93,86,-.22],
  ['El-Ajajate',2200,-5300,99,77,.38],
  ['Almit',7600,-5300,155,121,-.61],
  ['Zimri',2000,-4800,85,89,-.14],
  ['Kh. e-Ras',-950,-3630,113,88,.63],
  ['Ras el-Haru',2570,-3410,86,77,.29],
  ['Hamozah',-6780,-3300,134,81,-.89],
  ['Giv’at Shapira',710,-2970,87,72,-.49],
  ['Ma‘ale Romaim',-4310,-2090,91,65,.41],
  ['Potters’ ridge',-2700,-950,71,64,-.26],
  ['Bayit VaGan',-4250,710,79,68,.41],
  ['Hantke slope',-5150,950,103,86,.24],
  ['Armon Hanatziv ridge',220,2590,71,76,.17],
  ['Northeastern slope',1080,2750,0,95,.22],
  ['Talpiot ridge',-580,3390,76,65,-.41],
  ['Mordot Arnona',-680,3600,0,88,.11],
  ['Sharafat',-3620,3670,121,93,.43],
  ['Ramat Rachel',-1350,4120,130,86,-.32],
  ['Zur Bahir',-480,4590,0,100,.28],
  ['Berekhot',1720,5200,0,119,.41]
]

export const buildings: NonNullable<Period['buildings']> = []

for (const [i,[name,x,z,w,d,yaw]] of holdings.entries()) {
  const c = Math.cos(yaw),s = Math.sin(yaw)
  function plot(a: number,b: number,pattern: Point[]): Point[] {
    return pattern.map(([u,v]) => [x+(u+a)*c+(v+b)*s,z+(v+b)*c-(u+a)*s])
  }
  if (w) {
    zones.push({name,use:'village',density:w>110 ? .46 : .36,floors:1,yaw,
      points:plot(0,0,[[-w/2,-.36*d],[.22*w,-d/2],[w/2,-.23*d],
        [.41*w,.4*d],[-.14*w,d/2],[-.47*w,.21*d]])})
    // Low stone rooms at the edges of some plots.
    if (i%3!==1) buildings.push({
      points:plot(.38*w,.24*d,[[-3,-2],[3,-2.3],[3.3,2],[-3,2.3]]),height:2.8
    })
  }
  const span = w || d
  zones.push(area(name+' plots',i%3===1 ? 'grove' : 'field',plot(-.35*w,1.1*d,
    [[-.76*span,-.51*d],[.34*span,-.53*d],[.85*span,.21*d],[.74*span,.49*d],[-.42*span,.82*d]])))
  if (i%2===0 && w) zones.push(area(name+' orchard','grove',plot(1.14*w,-.17*d,
    [[-.61*w,-.32*d],[.27*w,-.51*d],[.94*w,-.11*d],[.41*w,.68*d],[-.53*w,.78*d]])))
}
