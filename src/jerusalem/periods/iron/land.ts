import type {Zone,Use} from '../../period.ts'
import type {Point} from '../../types.ts'
import {local} from './anchors.ts'
import {damYaw} from './water.ts'

// Settlement patches and smaller plots. These masks control density. All dimensions are tangent metres.
function roofs(name:string,use:'dense'|'residential'|'village',density:number,yaw:number,points:Point[],floors=1):Zone{
  return {name,use,density,yaw,points,floors}
}
function area(name:string,use:Use,points:Point[]):Zone{
  return {name,use,points}
}

export const damPoint=local('dam')
export function atDam(x:number,z:number):Point{
  const c=Math.cos(damYaw),s=Math.sin(damYaw)
  return [damPoint[0]+x*c+z*s,damPoint[1]+z*c-x*s]
}
export const waterline:Point[]=[
  atDam(-4.62,-20),atDam(-4.62,20),[357,775],[350,763],[347,747],[350,729],
  [358,712],[362,707],[373,714]
]

const ridge:Zone[]=[
  roofs('Western bench below the summit','residential',.72,-.19,[
    [324,-43],[344,-106],[363,-106],[374,-42],[383,-21],[360,-13],[344,-18]
  ]),
  roofs('Southern approach to the high ground','residential',.74,.12,[
    [362,16],[413,-47],[465,-37],[494,-14],[484,33],[404,33]
  ]),
  roofs('Upper eastern terraces','residential',.66,.16,[
    [497,-130],[533,-88],[543,-31],[537,42],[490,31],[502,-4]
  ]),
  roofs('West side of the Ophel','residential',.88,-.14,[
    [304,75],[343,33],[384,38],[410,90],[426,149],[415,208],[361,212],[324,174]
  ]),
  roofs('East side of the Ophel','dense',.94,-.13,[
    [393,44],[480,45],[525,81],[533,164],[521,216],[428,213],[434,162],[419,90]
  ],1.25),
  roofs('Saddle above the Central Valley','residential',.77,-.21,[
    [268,58],[299,47],[290,122],[312,181],[347,221],[319,234],[270,206],[248,137]
  ]),
  roofs('Givʿati terraces','dense',.96,-.09,[
    [340,259],[416,256],[422,308],[414,359],[345,369],[321,334]
  ],1.23),
  roofs('Head of the southeastern ridge','dense',.92,-.13,[
    [426,254],[504,252],[494,308],[475,360],[426,360],[432,315]
  ],1.2),
  roofs('Ridge crest','dense',.95,-.067,[
    [335,377],[422,369],[451,386],[435,469],[382,482],[318,466]
  ],1.19),
  roofs('Upper slopes above Gihon','residential',.77,-.16,[
    [461,371],[483,371],[478,422],[465,476],[443,481],[453,430]
  ]),
  roofs('Eastern domestic quarter','dense',.95,-.11,[
    [404,486],[466,485],[457,531],[439,562],[392,562]
  ]),
  roofs('Lower ridge courts','dense',.96,-.066,[
    [317,477],[393,490],[382,567],[317,559],[307,518]
  ],1.12),
  roofs('Narrow southern spur','dense',.93,-.08,[
    [326,573],[441,571],[428,607],[415,642],[339,639],[316,612]
  ]),
  roofs('Approach to the southern hollow','residential',.68,-.18,[
    [341,648],[416,651],[406,674],[379,693],[340,684]
  ]),
  roofs('Valley edge north','residential',.72,-.06,[
    [255,215],[311,243],[320,281],[310,340],[325,374],[256,352],[237,258]
  ]),
  roofs('Valley edge south','residential',.7,-.08,[
    [262,365],[318,389],[307,470],[292,515],[300,564],[267,568],[240,472]
  ])
]
const west:Zone[]=[
  roofs('Upper western shoulder','residential',.69,.07,[
    [-240,147],[-250,89],[-208,66],[-128,86],[-133,215],[-155,289],[-254,300]
  ]),
  roofs('Western Hill crest','dense',.94,-.1,[
    [-117,100],[-61,126],[-14,143],[51,142],[49,229],[31,306],[-144,294],[-124,210]
  ],1.11),
  roofs('Houses behind the Broad Wall','dense',.95,-.23,[
    [64,147],[119,95],[173,78],[189,145],[178,228],[162,299],[47,305],[59,235]
  ],1.15),
  roofs('Eastern shoulder of the Western Hill','residential',.56,-.17,[
    [190,79],[223,66],[232,117],[216,172],[213,251],[195,302],[171,294],[187,220],[200,152]
  ]),
  roofs('West ridge','residential',.76,.074,[
    [-258,315],[-159,303],[-94,321],[-80,421],[-94,480],[-208,478],[-262,449]
  ]),
  roofs('Western saddle','residential',.8,-.135,[
    [-82,313],[42,318],[66,372],[51,455],[34,494],[-80,481],[-70,426]
  ]),
  roofs('Descent to the Central Valley','residential',.55,-.17,[
    [51,320],[164,310],[196,331],[168,397],[119,467],[69,504],[46,488],[77,368]
  ]),
  roofs('Southern high ground','residential',.66,.15,[
    [-256,470],[-203,493],[-100,493],[-110,567],[-90,647],[-158,673],[-235,619]
  ]),
  roofs('Southern shoulder','residential',.42,-.27,[
    [-206,675],[-147,688],[-93,682],[-83,726],[-112,777],[-176,774],[-205,732]
  ]),
  roofs('Southern crown','residential',.59,.086,[
    [-87,498],[40,512],[59,605],[34,694],[-67,679],[-95,569]
  ]),
  roofs('Southern folds','residential',.5,-.22,[
    [55,521],[125,496],[143,593],[130,671],[105,732],[45,701],[68,613]
  ]),
  roofs('Courts on the southeast descent','residential',.46,-.19,[
    [146,510],[192,478],[217,535],[198,654],[171,738],[117,735],[142,674],[156,590]
  ]),
  roofs('Upper valley outside the wall','village',.31,.23,[
    [158,-141],[211,-158],[238,-96],[200,-19],[166,-34]
  ])
]
const gaps:Zone[]=[
  area('Conjectural sanctuary precinct','open',[
    [365,-153],[419,-178],[485,-159],[496,-117],[474,-68],[420,-58],[373,-77]
  ]),
  area('Garden below the northern rise','garden',[[362,-154],[386,-184],[432,-191],[414,-166],[364,-130]]),
  area('Small plots on the west bench','garden',[[306,4],[338,1],[355,25],[329,64],[303,57]]),
  area('Upper approach','square',[[448,-83],[488,-85],[495,-45],[445,-44]]),
  area('Ophel apron','square',[[450,181],[517,177],[518,205],[453,212]]),
  area('Cut in the bedrock','open',[[347,222],[513,219],[508,247],[349,251]]),
  area('Ridge courtyard','square',[[395,336],[412,333],[413,356],[391,358]]),
  area('Lower ledges near the spring','open',[[491,368],[529,369],[553,427],[508,465],[481,467]]),
  area('Beds south of the reservoir','garden',[[321,809],[393,801],[424,845],[383,934],[322,920],[305,873]]),
  area('Siloam catchment','water',waterline),
  area('Valley gardens','garden',[[207,384],[239,391],[231,471],[242,548],[219,598],[200,553],[189,443]]),
  area('Beds along the lower valley','garden',[[255,582],[295,576],[306,626],[308,696],[280,736],[243,682]]),
  area('West court','square',[[-200,216],[-171,212],[-168,247],[-201,252]]),
  area('Weathered bench on the crest','open',[[-111,176],[-74,175],[-69,204],[-98,219],[-114,202]]),
  area('Shallow draw behind W555','garden',[[-23,172],[12,166],[13,207],[-4,241],[-31,226]]),
  area('Unbuilt slope','grove',[[97,352],[138,360],[119,406],[85,421],[88,383]]),
  area('Upper garden plots','garden',[[-266,338],[-215,322],[-192,346],[-218,381],[-257,377]]),
  area('West quarry ledges','open',[[-317,82],[-274,62],[-209,77],[-222,146],[-291,165]]),
  area('Southwestern plots','field',[[-241,502],[-181,507],[-166,566],[-207,596],[-232,562]]),
  area('South slope orchards','grove',[[-82,579],[-31,567],[4,594],[-14,630],[-62,652],[-91,623]]),
  area('Beds above the southern hollow','garden',[[182,573],[215,573],[237,634],[219,669],[194,641]]),
  area('Open ground by the south wall','field',[[228,710],[266,742],[281,783],[215,771],[201,744]]),
  area('Southern ridge field','field',[[-148,723],[-86,702],[-36,718],[-83,781],[-134,755]]),
  area('Southern strip of cultivation','field',[[-9,705],[49,712],[72,750],[3,743]]),
  area('Northern limestone workings','open',[[-239,-151],[-172,-237],[-114,-248],[-40,-196],[-53,-90],[-177,-75]]),
  area('Silwan rock-cut burial ground','cemetery',[[644,261],[727,283],[747,379],[707,578],[643,655],[603,609],[626,490]]),
  area('Hinnom rock faces','cemetery',[[-509,-14],[-424,-13],[-397,126],[-423,287],[-493,229],[-537,56]]),
  area('Western rock cuttings','open',[[-384,164],[-333,142],[-330,285],[-371,331],[-414,294]]),
  area('Southern rock-cut tombs','cemetery',[[-558,582],[-465,589],[-425,698],[-393,777],[-428,824],[-514,715]])
]

// Regional samples of Iron II occupation. The irrigation plots and approaches
// merely indicate agricultural uses supported in each broad area.
const moza=local('moza')
const manahat=local('manahat')
const arnona=local('arnona')
export const around=([x,z]:Point,points:Point[]):Point[]=>points.map(([a,b])=>[a+x,b+z])
const rural:Zone[]=[
  roofs('Tel Moẓa settlement','village',.5,-.035,around(moza,[
    [-84,-49],[31,-56],[84,-23],[93,38],[36,68],[-58,47],[-96,2]
  ])),
  area('Soreq hillside','grove',around(moza,[[-295,5],[-175,-182],[-81,-93],[-125,73],[-241,118]])),
  area('Fields at the valley bend','field',around(moza,[[-165,132],[-25,78],[156,93],[112,262],[-107,234]])),
  area('Soreq trees','grove',around(moza,[[142,-117],[226,-41],[217,153],[109,47]])),
  roofs('Manaḥat farm courts','village',.29,-.37,around(manahat,[
    [13,-75],[64,-71],[88,-39],[53,13],[-8,1]
  ])),
  area('Refaʾim fields','field',around(manahat,[[-324,-51],[-75,-72],[44,53],[106,192],[-161,194],[-327,85]])),
  area('Orchard on the spur','grove',around(manahat,[[141,-169],[289,-89],[362,133],[151,95],[93,-43]])),
  roofs('Mordot Arnona','village',.48,.18,around(arnona,[
    [-44,-44],[26,-57],[59,-16],[44,37],[-29,50],[-61,11]
  ])),
  area('Arnona plots','field',around(arnona,[[-232,-56],[-180,-211],[61,-171],[78,-73],[-106,-37]])),
  area('Terraces above the southern valley','grove',around(arnona,[[73,-73],[153,-146],[258,81],[137,131],[77,57]])),
  area('Kidron orchards','grove',[[659,-456],[717,-379],[747,-168],[718,27],[675,51],[672,-115],[628,-250]]),
  area('East hillside plots','field',[[805,-142],[929,-174],[1047,-83],[1040,91],[887,163],[800,73]]),
  area('East ridge trees','grove',[[898,275],[1069,177],[1172,317],[1135,501],[975,453]]),
  area('Lower Kidron','grove',[[475,921],[601,875],[675,986],[668,1142],[557,1164],[449,1036]]),
  area('Southern hillside plots','field',[[-218,886],[-45,904],[102,1025],[-45,1159],[-248,1079]]),
  area('Hinnom terraces','grove',[[-700,441],[-622,345],[-544,394],[-571,548],[-662,594]]),
  area('West ridge plots','field',[[-1022,-45],[-834,-84],[-695,17],[-739,148],[-946,152]]),
  area('Orchards above the quarry','grove',[[-405,-446],[-307,-522],[-153,-472],[-189,-306],[-351,-284]]),
  area('Upper valley plots','field',[[-67,-643],[134,-685],[253,-567],[151,-388],[-69,-415]]),
  area('Fields above the eastern spur','field',[[373,-717],[515,-621],[573,-431],[454,-342],[353,-449]])
]

export const zones=[...ridge,...west,...gaps,...rural]
