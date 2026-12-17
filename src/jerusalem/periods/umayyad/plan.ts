import type {Point} from '../../types.ts'
import {ll, type Period, type Trace, type Zone} from '../../period.ts'

// All dimensions are in metres. Axes of the shrine and hall share this frame.
export const bearing=.18
const rock=ll(35.2354,31.778)
export function east(u:number,v:number):Point {
  return [rock[0]+u*Math.cos(bearing)+v*Math.sin(bearing),
          rock[1]-u*Math.sin(bearing)+v*Math.cos(bearing)]
}
export function rect([x,z]:Point,w:number,d:number,a=0):Point[] {
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[
    x+(u*w*Math.cos(a)+v*d*Math.sin(a))/2,
    z+(v*d*Math.cos(a)-u*w*Math.sin(a))/2,
  ])
}

export const western:Point=[-317,28], north:Point=[-47,-493], church:Point=[-74,-151]
export const nea:Point=[76,383], sion:Point=[-159,552], eastern:Point=[561,-424]
export const anastasAngle=-.125
export const stephen:Point=[-109,-848], bethesda:Point=[466,-485]
export const olives=ll(35.24505,31.7789), gethsemane=ll(35.23963,31.77923)
export const kathisma=ll(35.2128,31.7392), lazarus=ll(35.25594,31.7717)
export const arcade:Point=[6,214]
const NW=east(-143,-253), NE=east(172,-232), SE=east(138,236), SW=east(-142,236)
const forecourt=[NW,NE,SE,SW]
const palacePad=[east(-218,138),east(-143,138),east(-143,236),east(47,236),
  east(47,335),east(-218,335)]
const southwest:Point=[-217,716], southern:Point=[164,714], siloam:Point=[378,722]
const northFork:Point=[-43,-469]
const westCross:Point=[-9,45], southCross:Point=[8,346], eastCross:Point=[218,11]
const eastSouth:Point=[260,259], upperCross:Point=[-19,-251]
const easternFork:Point=[122,-285]

export const pads:NonNullable<Period['pads']> = [
  {outline:[east(-137,-247),east(165,-226),east(132,230),east(-136,230)],altitude:739},
  {outline:[east(-218,138),east(-143,138),east(-143,232),east(-218,232)],altitude:730},
  {outline:[east(-218,239),east(-143,239),east(-143,236),east(47,236),
    east(47,335),east(-218,335)],altitude:722},
  {outline:rect(church,143,47,anastasAngle),altitude:762},
  {outline:rect([-295,29],74,26,-.044),altitude:774},
  {outline:rect([-47,-501],47,39,.04),altitude:756},
  {outline:rect([65,384],117,56,-.024),altitude:751},
  {outline:rect(sion,72,45,.09),altitude:769},
  {outline:rect(arcade,25,82,.071),altitude:765},
  {outline:rect(bethesda,57,24,.05),altitude:737},
]

function settled(name:string,use:Zone['use'],density:number,floors:number,yaw:number,points:Point[]):Zone {
  return {name,use,density,floors,yaw,points}
}
export function space(name:string,use:Zone['use'],points:Point[]):Zone {return {name,use,points}}

export const city:Zone[]=[
  // Individual blocks partition the built area. Vacant polygons carve out courts.
  settled('Western hill and the Anastasis','dense',.94,2,.11,[
    [-312,24],[-484,-220],[-443,-267],[-220,-395],[-89,-480],northFork,upperCross,westCross,
  ]),
  settled('Central ridge between the cardines','dense',.96,2,.083,[
    northFork,[39,-394],easternFork,[181,-148],eastCross,westCross,upperCross,
  ]),
  settled('Lower northern valley','residential',.87,1.8,.14,[
    [-19,-510],[262,-648],[477,-672],[542,-541],eastern,[541,-379],NW,[266,-106],[287,-7],
    eastCross,[181,-148],easternFork,[39,-394],northFork,
  ]),
  settled('Houses above the western valley','dense',.91,1.8,.08,[
    [-312,37],westCross,southCross,[-14,427],[-239,431],[-244,206],
  ]),
  settled('Terraces above the eastern street','dense',.92,2,.12,[
    westCross,eastCross,[225,64],[244,175],eastSouth,[276,330],[208,385],
    [107,431],[-14,427],southCross,
  ]),
  settled('The narrowing eastern cardo','residential',.86,2,.18,[
    [220,16],[289,0],[298,51],[227,61],
  ]),
  settled('Southwestern hill','residential',.8,1.7,.05,[
    [-239,431],[-14,427],[107,431],[223,536],[186,667],[65,657],
    [-88,703],[-201,692],[-227,578],
  ]),
  settled('Head of the southeastern ridge','dense',.84,1.7,.18,[
    eastSouth,[519,213],[491,333],[466,412],[338,462],[231,490],
    [107,431],[208,385],[276,330],
  ]),
  settled('Lower valley and Siloam gardens','residential',.57,1.38,.21,[
    [231,490],[338,462],[466,412],[446,576],[423,672],[388,722],[283,681],
    [186,667],[223,536],[107,431],
  ]),
  space('Lower esplanade','square',forecourt),
  space('Palatial courts','square',palacePad),
  space('Approach to the southern wall of the terrace','open',[east(46,236),SE,[528,208],east(46,334)]),
  space('West forecourt and basilica','square',rect(church,146,49,anastasAngle)),
  space('David Gate paving','square',rect([-296,29],74,28,-.044)),
  space('Entrance court at the head of the two streets','square',rect([-47,-498],53,52,.04)),
  space('Pool of the Patriarch','water',rect(ll(35.22911,31.77718),42,70,.14)),
  space('Old basins north of the terrace','open',rect([477,-474],104,112,.05)),
  space('Northern Probatica basin','water',rect([445,-518],44,29,.05)),
  space('Southern Probatica basin','water',rect([448,-454],44,31,.05)),
  space('Stoa south of the crossing','square',rect(arcade,28,84,.071)),
  space('New Church of Mary and atrium','square',rect([65,383],122,59,-.024)),
  space('Hagia Sion platform','square',rect(sion,78,50,.09)),
  space('Southern cloister gardens','garden',[[-232,462],[-189,447],[-161,490],[-232,515]]),
  space('Court near the descent','square',rect([40,67],30,24,.13)),
  space('Lower garden plots','garden',[[329,511],[375,499],[376,564],[324,596],[305,557]]),
  space('Open ground above Siloam','garden',[[252,609],[315,582],[323,669],[281,665]]),
  space('Siloam','water',rect(siloam,22,19,-.28)),
  space('Olive ground below Zion','grove',[[-220,612],[-151,657],[-146,694],[-203,692]]),
  space('Plots on the northern shoulder','garden',[[307,-635],[377,-653],[374,-573],[294,-553]]),
  space('Northwest orchard','garden',[[-414,-276],[-335,-325],[-303,-260],[-370,-239]]),
  space('Enclosed garden west of the church','garden',rect([-253,-155],29,42,.09)),
  space('Western work courts','open',rect([-249,120],43,52,.13)),
]

export function trace(name:string,kind:Trace['kind'],width:number,points:Point[],height?:number):Trace {
  return {name,kind,width,points,...(height ? {height} : {})}
}
function wall(name:string,points:Point[]) {return trace(name,'wall',2.52,points,7.6)}
function street(name:string,width:number,...points:Point[]) {return trace(name,'street',width,points)}
function lane(name:string,...points:Point[]) {return trace(name,'lane',3.38,points)}

export const streets:Trace[]=[
  wall('Northwestern circuit',[
    [-319,17],[-412,-113],[-498,-222],[-452,-270],[-366,-326],[-220,-407],
    [-156,-452],[-62,-514],
  ]),
  wall('Northern circuit',[
    [-29,-514],[59,-557],[264,-665],[383,-691],[482,-690],[555,-557],[563,-431],
  ]),
  wall('Turn to the terrace',[[561,-417],NE]),
  wall('Southeastern return below the courts',[SE,[532,206],[497,336],[471,421],[454,581],
    [429,681],[398,741],[375,747]]),
  wall('Southern valley circuit',[[367,745],[271,694],[199,679],[168,707]]),
  wall('Across the southern hill',[[158,715],[70,676],[-87,721],[-211,711]]),
  wall('West of Zion',[[-222,705],[-244,584],[-250,442],[-256,211],[-317,39]]),
  street('Western cardo',10.8,northFork,[-30,-366],upperCross,[-8,-132],westCross,
    [1,143],arcade,[11,286],southCross,[3,383],[10,429],[38,429]),
  street('Eastern cardo',8.8,northFork,[39,-394],easternFork,[181,-148],[203,-47],eastCross),
  street('Eastern cardo beside the courts',5.7,eastCross,[225,64],[244,175],eastSouth),
  street('To the lower ridge',5.4,eastSouth,[276,330],[290,437],[312,524],[357,628],[360,712],[365,736],[371,746]),
  street('The column plaza',8.1,[-47,-516],[-48,-501],[-54,-490],northFork),
  street('Decumanus from the west',9.3,western,[-261,31],[-144,37],westCross),
  street('Eastward descent',6.7,westCross,[74,36],[149,27],eastCross,east(-143,85)),
  street('North traverse',5.9,[-366,-326],[-265,-279],upperCross,easternFork,
    [226,-351],[398,-395],eastern),
  street('South through the western hill',5.4,[-261,31],[-232,139],[-216,279],[-190,393],
    [-183,474],[-202,517],[-209,591],[-162,659],southwest),
  street('Across the southern slope',4.8,[38,429],[107,431],[196,479],[231,490],[312,524]),
  street('Descent from the New Church',5.4,southCross,[127,329],[194,296],eastSouth),
  street('Along the western ridge',4.5,[-190,393],[-69,356],southCross),
  lane('To the church of Sion',[38,429],[-31,489],[-94,511],[-183,513]),
  lane('Lower southern approach',southern,[128,636],[84,584],[12,553],[-93,554]),
  lane('Path below the church',[-209,591],[-144,601],[-43,609],[84,584],[196,479]),
  lane('Eastern hillside',[450,397],[396,458],[405,546],[389,637],[395,701],[378,698],[360,707]),
  lane('Houses above the pool',[194,296],[203,417],[231,490],[231,566],[298,612],[357,628]),
  lane('Below the palaces',eastSouth,[322,253],[427,236],[515,214]),
  lane('On the crest',[357,628],[377,515],[355,391],[322,253]),
  lane('Across the crest',[290,437],[355,391],[420,359],[495,335]),
  lane('Lower slopes',[276,330],[333,316],[435,287],[515,265]),
  lane('Western palace road',[225,64],east(-144,138),east(-144,238),east(-144,332)),
  lane('Paved route by the courts',[242,166],east(-142,241),east(-28,241),east(47,241)),
  lane('Eastern side of the principal court',east(-35,241),east(-35,330)),
  lane('South of the western gate',[-305,53],[-223,163],[-137,188],[1,143]),
  lane('Southern shoulder',[-238,271],[-151,273],[11,286],[115,263],[244,175]),
  lane('Upper western blocks',[-138,38],[-120,131],[-137,188],[-106,261],[-69,356],[-62,412]),
  lane('Behind the old porticoes',[-61,42],[-58,128],[-59,193],[-44,282],[-45,346]),
  lane('North of the New Church',[74,36],[80,136],[101,211],[115,263],[127,329]),
  lane('Lower central homes',[149,27],[162,128],[174,193],[194,296]),
  lane('Parallel to the decumanus',[1,143],[80,136],[162,128],[232,112]),
  lane('Slope to the courts',[11,286],[56,234],[101,211],[174,193],[244,175]),
  lane('Toward the western shrine',[-144,37],[-132,-67],[-153,-112],[-177,-206],[-192,-263]),
  lane('Western pool lane',[-261,31],[-233,-74],[-177,-106],[-8,-97]),
  lane('Northern monastic lane',[-384,-122],[-313,-185],[-177,-206],[-15,-198]),
  lane('Across the west ridge',[-419,-227],[-313,-185],[-320,-104],[-233,-74],[-216,29]),
  lane('North of the basilica',[-265,-279],[-236,-231],[-235,-123],[-233,-74]),
  lane('Upper street beside the column',[-220,-407],[-164,-320],[-192,-263],[-153,-222]),
  lane('Northwestern descent',[-366,-326],[-323,-252],[-313,-185],[-281,-90],[-292,-11]),
  lane('Lower crossing',[-164,-320],[-30,-366],[39,-394],[152,-441],[302,-507],[416,-546]),
  lane('Second valley street',[39,-394],[71,-270],[76,-177],[61,-66],[74,36]),
  lane('West of the eastern valley',[122,-285],[130,-192],[114,-93],[149,27]),
  lane('Small central courtyards',[-8,-97],[61,-66],[114,-93],[203,-47]),
  lane('Inner eastern terrace',[-15,-198],[76,-177],[130,-192],[181,-148],east(-143,-115)),
  lane('Northern terrace approach',[181,-148],[234,-229],NW),
  lane('Outer northern walk',[59,-557],[152,-441],[226,-351],[234,-229]),
  lane('Along the northern slope',[137,-592],[206,-531],[302,-507],[398,-395]),
  lane('Along the pools',[383,-691],[416,-546],[405,-465],[398,-395]),
  lane('Far northeast',[477,-672],[493,-565],[531,-517],eastern),
  lane('Across the shoulder',[264,-665],[252,-553],[265,-451],[226,-351]),
]
