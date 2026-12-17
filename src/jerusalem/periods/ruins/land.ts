import type {Use,Zone} from '../../period.ts'
import type {Point} from '../../types.ts'

function remains(name:string,density:number,yaw:number,points:Point[]):Zone{
  return {name,use:'ruin',points,density,yaw,floors:1}
}
function roofs(name:string,density:number,yaw:number,points:Point[]):Zone{
  return {name,use:'village',points,density,yaw,floors:1}
}
function land(name:string,use:Use,points:Point[]):Zone{
  return {name,use,points}
}

// The former extent of a settlement and the uncertain pockets of later
// activity are separate parcels. No automatic intact buildings on the west hill.
export const zones:Zone[]=[
  // Summit, Ophel, and the valley between the two hills.
  land('High rock','open',[[332,-204],[447,-234],[507,-211],[525,-120],[498,-58],[393,-40],[350,-63]]),
  remains('Broken upper enclosure',.24,.16,[[337,-43],[463,-40],[487,-16],[470,33],[367,61],[332,28]]),
  remains('Eastern slope of the spur',.16,.2,[[509,-57],[548,-92],[559,-58],[565,11],[537,61],[487,27]]),
  remains('Low terraces above the ravine',.29,.22,[[367,72],[480,47],[539,83],[522,140],[458,128],[382,143]]),
  remains('Ophel store rooms',.5,.18,[[398,151],[449,135],[508,148],[533,175],[505,219],[461,227],[393,201]]),
  remains('Above the central hollow',.25,.33,[[283,2],[314,-24],[325,55],[356,95],[348,168],[299,131]]),
  remains('Buildings set into the rock',.41,.19,[[177,15],[215,-7],[257,5],[263,64],[212,75],[189,54]]),
  remains('Climbing away from the valley',.36,.28,[[181,91],[264,82],[280,151],[252,204],[202,177]]),
  remains('Broken shelves above Givʿati',.27,.35,[[301,153],[344,181],[351,271],[334,314],[295,286]]),
  land('Bed of the Central Valley','open',[[276,155],[298,196],[286,288],[307,367],[277,435],[256,392],[263,304]]),

  // Giv‘ati and the crest. The positions of the roofed patches are hypotheses.
  roofs('Possible reuse by the western slope',.59,.12,[[355,223],[389,216],[409,228],[407,253],[365,258]]),
  remains('Western slope collapse',.56,.08,[[363,264],[414,258],[418,297],[398,330],[353,313]]),
  remains('Terraces below the Ophel',.44,.13,[[427,232],[493,237],[513,264],[486,304],[435,297]]),
  roofs('Possible activity above Area G',.65,.03,[[409,323],[421,307],[454,310],[448,350],[410,359]]),
  remains('Houses backing onto the steps',.56,-.07,[[459,315],[496,321],[516,359],[506,383],[462,389],[450,360]]),
  remains('Cells above the spring',.39,-.1,[[454,397],[504,393],[500,447],[481,468],[446,451]]),
  remains('Remains along the spine',.44,-.17,[[402,372],[436,366],[439,430],[427,468],[392,451]]),
  remains('Back from the southern spur',.29,-.04,[[344,340],[383,349],[381,437],[355,463],[317,409]]),
  remains('West slope above the lower cut',.29,-.04,[[326,475],[395,482],[410,519],[399,572],[346,549]]),
  remains('Steps toward the spring ravine',.34,-.24,[[428,481],[475,479],[467,533],[435,567],[414,538]]),
  remains('The tapering ridge',.25,-.17,[[370,580],[431,582],[427,636],[396,663],[367,629]]),
  remains('Last ledges above the catchment',.17,-.13,[[356,658],[394,672],[411,655],[409,682],[372,695],[351,677]]),
  land('Upper bank of the pool','open',[[339,704],[365,690],[402,713],[398,773],[375,786],[342,768]]),
  land('Silted lower catchment','water',[[348,742],[351,731],[359,720],[366,714],[374,721],
    [376,730],[373,739],[371,749],[370,757],[366,762],[358,763],[354,757]]),
  land('Silt beneath the ridge','garden',[[324,792],[375,804],[387,851],[368,873],[316,841]]),
  land('Valley gardens','garden',[[433,782],[468,726],[489,762],[476,839],[434,863],[405,858]]),
  land('Soil below the dam','field',[[393,881],[445,871],[417,954],[369,988],[339,950]]),

  // Northern and western Jerusalem. Open hollows interrupt the ruins.
  remains('West of the northern corner',.38,-.04,[[-122,91],[-38,65],[37,79],[31,132],[-27,147],[-111,136]]),
  remains('Around the Broad Wall',.52,.18,[[42,79],[142,58],[166,87],[157,152],[79,159],[40,138]]),
  remains('Above the northern crossing',.36,-.11,[[-224,117],[-169,92],[-133,110],[-143,161],[-203,164]]),
  remains('Western buttress and rooms',.24,-.1,[[-260,148],[-231,129],[-220,197],[-242,251],[-275,217]]),
  remains('Cut rock in the west',.26,.05,[[-201,179],[-155,177],[-136,231],[-152,283],[-211,276]]),
  remains('Abandoned courtyards on the crown',.46,.06,[[-132,162],[-18,161],[-19,235],[-117,249]]),
  remains('Long plots toward the central saddle',.41,.16,[[-3,166],[76,178],[67,232],[5,255],[-12,233]]),
  remains('Stone across the upper hollow',.48,.3,[[88,179],[156,159],[177,208],[136,264],[80,226]]),
  remains('Eastern edge of the west hill',.36,.32,[[189,193],[243,231],[225,308],[177,303],[149,265]]),
  remains('Middle slope west of the ravine',.34,.26,[[70,268],[131,282],[174,328],[135,382],[76,364],[48,316]]),
  land('Bare shoulder of the western ridge','open',[[-117,265],[-39,245],[22,271],[18,324],[-47,362],[-122,338]]),
  remains('Rubble east of the western cut',.21,-.1,[[-252,280],[-166,301],[-161,367],[-246,394]]),
  remains('Lowest western house plots',.17,-.12,[[-245,414],[-165,390],[-153,475],[-153,554],[-221,518]]),
  remains('Stone lines on the high ridge',.29,-.05,[[-145,374],[-76,389],[-55,456],[-111,498],[-144,461]]),
  remains('Central south slope',.27,.15,[[-51,392],[34,346],[75,408],[22,495],[-39,462]]),
  remains('Descending toward the valley',.2,.25,[[97,389],[184,376],[192,426],[139,483],[82,453]]),
  remains('Stone on the southern shoulder',.16,.07,[[-126,531],[-49,498],[27,526],[-15,594],[-104,610]]),
  remains('Abandoned slope above Hinnom',.16,.12,[[41,532],[111,505],[134,562],[58,635],[9,605]]),
  remains('South crest fragments',.12,-.03,[[-140,634],[-26,622],[22,669],[-43,704],[-131,697]]),

  // Burial grounds and slopes away from the built ridges.
  land('Quarry north of the city','open',[[-206,-199],[-119,-236],[-58,-186],[-100,-109],[-183,-107]]),
  land('Mamilla burial ground','cemetery',[[-906,-82],[-803,-164],[-644,-102],[-625,9],[-752,41],[-885,0]]),
  land('Silwan cliff burials','cemetery',[[648,217],[717,259],[711,414],[635,577],[593,542],[647,367]]),
  land('High rock west of Hinnom','cemetery',[[-649,739],[-514,765],[-468,934],[-564,985],[-638,914]]),
  land('Benches facing the Kidron','field',[[716,3],[801,-37],[847,35],[794,158],[738,117]]),
  land('Cultivated ledge above Silwan','grove',[[759,333],[852,309],[916,446],[825,508],[758,467]]),
  land('Eastern hill fields','field',[[939,-668],[1119,-691],[1178,-542],[1086,-401],[962,-469]]),
  land('North shoulder garden','garden',[[815,-363],[905,-458],[946,-336],[877,-253],[812,-266]]),
  land('Over the ravine','grove',[[927,-167],[1052,-257],[1166,-134],[1127,-12],[979,27]]),
  land('Terrace beyond the north quarry','field',[[-394,-465],[-219,-484],[-187,-323],[-343,-316]]),
  land('Hollow north of the summit','field',[[172,-488],[289,-559],[389,-492],[351,-354],[208,-395]]),
  land('Northwest ridge trees','grove',[[-761,-588],[-544,-618],[-510,-502],[-657,-399],[-792,-462]]),
  land('Southern Hinnom benches','field',[[-401,1046],[-261,975],[-137,1047],[-187,1168],[-351,1187]]),
  land('Hinnom groves','grove',[[-222,1192],[-64,1139],[42,1212],[-26,1312],[-134,1292]]),
  land('Eastern spur small plots','field',[[674,797],[775,692],[887,789],[839,903],[739,927]]),
  land('Confluence soil','field',[[399,1088],[517,994],[534,1081],[484,1172],[416,1162]]),

  // Peripheral controls. Broken parcels at er-Ras, possible survival
  // near Moẓa and Arnona, the broad enclosed garden on the southern hill.
  land('Court and garden terrace','garden',[[-1457,4053],[-1391,4028],[-1377,4063],[-1380,4158],[-1323,4169],[-1332,4206],[-1459,4191]]),
  land('Ramat Raḥel northern plots','field',[[-1510,3822],[-1367,3804],[-1322,3985],[-1480,4009]]),
  land('Slope east of the courts','grove',[[-1226,4040],[-1102,4087],[-1084,4193],[-1218,4237]]),
  land('Below the western garden','field',[[-1697,4048],[-1511,4052],[-1504,4202],[-1650,4263],[-1744,4165]]),
  roofs('Possible farm at Mordot Arnona',.19,.21,[[-731,3324],[-676,3320],[-641,3377],[-701,3415],[-735,3384]]),
  remains('Older annexes at Arnona',.22,.21,[[-806,3351],[-764,3321],[-746,3381],[-777,3437],[-809,3401]]),
  land('Arnona southern terraces','field',[[-872,3462],[-694,3449],[-617,3547],[-769,3676],[-913,3606]]),
  land('Ridge groves at Arnona','grove',[[-632,3146],[-539,3105],[-466,3259],[-576,3331],[-657,3236]]),
  land('Ridge north of Arnona','field',[[-1042,2839],[-842,2785],[-711,2921],[-816,3055],[-1016,3009]]),
  land('Refaʾim headwater benches','field',[[-1721,1752],[-1430,1670],[-1353,1832],[-1626,1912]]),
  land('Western valley trees','grove',[[-2584,2161],[-2394,2098],[-2297,2236],[-2537,2381]]),
  land('Lower Refaʾim strips','field',[[-3266,2601],[-3007,2516],[-2870,2682],[-3095,2805]]),
  remains('Abandoned rooms at Khirbat er-Ras',.34,-.17,[[-5038,3569],[-4978,3536],[-4912,3604],[-4961,3647],[-5027,3636]]),
  land('Old strips on the north bank','field',[[-5230,3383],[-5055,3342],[-4905,3442],[-5079,3531],[-5230,3500]]),
  land('Manaḥat ridge groves','grove',[[-4867,2346],[-4658,2283],[-4553,2440],[-4711,2552],[-4889,2487]]),
  land('Ledge above the stream','field',[[-4689,2674],[-4406,2535],[-4271,2653],[-4471,2789],[-4644,2796]]),
  roofs('Possible sheltered rooms at Moẓa',.12,.14,[[-6461,-1981],[-6402,-1987],[-6402,-1905],[-6468,-1891]]),
  remains('Old plots above the hall',.27,.05,[[-6386,-2046],[-6285,-2023],[-6272,-1986],[-6387,-1981]]),
  land('Tell flank','field',[[-6577,-1903],[-6496,-1875],[-6335,-1863],[-6310,-1790],[-6526,-1751]]),
  land('Moẓa valley plots','grove',[[-6195,-2278],[-5983,-2326],[-5898,-2165],[-6110,-2035],[-6278,-2117]]),
  land('Lower Soreq terraces','field',[[-6595,-1510],[-6334,-1448],[-6379,-1257],[-6603,-1295]])
]
