import type {Point} from '../../types.ts'
import {ll, type Period, type Trace, type Zone} from '../../period.ts'

// All dimensions are in metres. Axes of the shrine and hall share this frame.
export const bearing=.154
const rock:Point=[407,-113]
export function summit(u:number,v:number):Point {
  return [rock[0]+u*Math.cos(bearing)+v*Math.sin(bearing),
          rock[1]-u*Math.sin(bearing)+v*Math.cos(bearing)]
}
// The court plan uses separate stations. Its southwest terrace corner
// (-142,236) meets the surviving return at (-104,242) from the Rock.
export function east(u:number,v:number):Point {return summit(u+38,v+6)}
export const rim:Point[]=[[-123,-212],[196,-220],[176,242],[-104,242],[-104,-150]]
export const inset:Point[]=[[-117,-206],[189,-214],[170,236],[-98,236],[-98,-150]]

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
const forecourt=rim.map(([u,v])=>summit(u,v))
const [NW,NE,SE]=forecourt
const palacePad=[east(-218,138),east(-143,138),east(-143,236),east(47,236),
  east(47,335),east(-218,335)]
const southwest:Point=[-217,716], southern:Point=[164,714], siloam:Point=[339,685]
const patriarch:Point=[-190,-23]
// Water heights are illustrative. Mamilla supplied the lower pool in town.
// The surviving west and east ends differ in width and latitude.
export const mamilla:Point[]=[[-1030,-144],[-934,-139.5],[-934,-73.5],[-1030,-83]]
const northFork:Point=[-43,-469]
const westCross:Point=[-9,45], southCross:Point=[8,346], eastCross:Point=[218,11]
const eastSouth=east(-220,337), upperCross:Point=[-19,-251]
const easternFork:Point=[122,-285]
const courtBend=east(-220,241), upperBend=east(-220,190)
const upperEntry=east(-220,138), mainCourtEast=east(-35.5,241)
const mainCourtWest=east(-139,241), mainCourtSouth=east(-35.5,337)
const entrance:Point=[-309,28.35]

/** Narrow contours step the approach down from the inhabited ridge.
 * These are terrain controls only. The street elevations are approximate. */
function westSlope() {
  const contours=[]
  // A metre of rise per 2.5 m across the slope. Let the turn between
  // levels broaden towards the ridge. Clip each line at the court road.
  for (let i=1; i<=39; i++) {
    const u=-225-i*2.5, spread=Math.max(0,i-9)
    const path=[[u,344],[u,239+spread]]
    const stations=[[20,222-spread],[20,138],[30,128],[30,121],[37.5,111],[37.5,102]]
    for (const [shift,v] of stations) {
      if (u+shift< -225.2) path.push([u+shift,v])
      else {
        const [x,z]=path[path.length-1]
        path.push([-225.2,z+(-225.2-x)*(v-z)/(u+shift-x)])
        break
      }
    }
    const outline=[...path.map(([u,v])=>east(u-.05,v)),
      ...path.reverse().map(([u,v])=>east(u+.05,v))]
    contours.push({outline,altitude:722+i})
  }
  // Short parallel descents between the two elevations beside Building IV.
  for (const [west,eastEdge] of [[-225,-214],[-148,-139]]) {
    for (let i=1; i<8; i++) {
      const v=239-i*17/8, end=v>236?Math.min(eastEdge,-143):eastEdge
      contours.push({outline:[east(west,v-.05),east(end,v-.05),
        east(end,v+.05),east(west,v+.05)],altitude:722+i})
    }
  }
  return contours
}

export const pads:NonNullable<Period['pads']> = [
  {outline:inset.map(([u,v])=>summit(u,v)),altitude:739},
  {outline:[east(-225,102),east(-139,102),east(-139,111),east(-225,111)],altitude:737},
  {outline:[east(-225,121),east(-139,121),east(-139,128),east(-225,128)],altitude:734},
  {outline:[east(-225,138),east(-139,138),east(-139,217),east(-148,222),east(-148,231),
    east(-214,231),east(-214,222),east(-225,217)],altitude:730},
  {outline:[east(-225,239),east(-143,239),east(-143,236),east(47,236),
    east(47,342),east(-213,342),east(-213,366),east(-225,366)],altitude:722},
  ...westSlope(),
  {outline:mamilla,altitude:771},
  {outline:rect(patriarch,42,77,.055),altitude:765},
  {outline:rect(church,143,47,anastasAngle),altitude:762},
  {outline:rect([-295,29],74,26,-.044),altitude:774},
  {outline:rect([-47,-501],47,39,.04),altitude:756},
  {outline:rect([56,383],138,64,-.024),altitude:756},
  {outline:rect([25,328],82,2),altitude:762},
  {outline:rect([25,339],82,2),altitude:759},
  {outline:rect([-23,377],2,64),altitude:760},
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
    eastSouth,east(46,337),[491,333],[466,412],[338,462],[231,490],
    [107,431],[208,385],[276,330],
  ]),
  settled('Lower valley and Siloam gardens','residential',.57,1.38,.21,[
    [231,490],[338,462],[466,412],[446,576],[423,672],[388,722],[283,681],
    [186,667],[223,536],[107,431],
  ]),
  space('Lower esplanade','square',forecourt),
  space('Palatial courts','square',palacePad),
  space('Approach to the southern wall of the terrace','open',[east(46,236),SE,[558,207],east(46,334)]),
  space('West forecourt and basilica','square',rect(church,146,49,anastasAngle)),
  space('David Gate paving','square',rect([-296,29],74,28,-.044)),
  space('Entrance court at the head of the two streets','square',rect([-47,-498],53,52,.04)),
  space('Pool of the Patriarch','water',rect(patriarch,39,74,.055)),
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
  // Keep the upper spring court and the larger, lower depression apart.
  space('Church site and terrace at Siloam','open',rect([334,676],40,46,.22)),
  space('Siloam','water',rect(siloam,15,16,.22)),
  space('Birkat el-Hamra hollow','open',rect([380,741],61,60,-.24)),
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
  wall('Southeastern return below the courts',[SE,[565,205],[497,336],[471,421],[454,581],
    [434,687],[425,752],[404,788],[342,781],[341,738]]),
  wall('Southern valley circuit',[[333,734],[271,694],[199,679],[168,707]]),
  wall('Across the southern hill',[[158,715],[70,676],[-87,721],[-211,711]]),
  wall('West of Zion',[[-222,705],[-244,584],[-250,442],[-256,211],[-317,39]]),
  street('Western cardo',10.8,northFork,[-30,-366],upperCross,[1,-176],[0,-113],westCross,
    [1,143],arcade,[11,286],southCross,[3,359],[3,383],[3,411],[9,429],[38,429]),
  street('Eastern cardo',8.8,northFork,[39,-394],easternFork,[181,-148],[203,-47],eastCross),
  street('Eastern cardo beside the courts',5.7,eastCross,upperEntry,upperBend,courtBend,eastSouth),
  street('To the lower ridge',5.4,eastSouth,[276,330],[290,437],[312,524],[357,628],
    [364,670],[365,695],[354,703],[338,710],[337,736]),
  street('The column plaza',5.7,[-48,-518],[-48,-501],[-55,-495],[-54,-486],northFork),
  street('Passage at David Gate',5.8,western,entrance),
  street('Decumanus from the west',9.3,entrance,[-261,31],[-144,37],westCross),
  street('Eastward descent',6.7,westCross,[74,36],[149,27],eastCross,east(-146,85)),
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
  lane('Eastern hillside',[450,397],[396,458],[405,546],[389,637],[395,701],[380,692],[365,695]),
  lane('Houses above the pool',[194,296],[203,417],[231,490],[231,566],[298,612],[357,628]),
  lane('Below the palaces',eastSouth,east(-174,337),east(-139,337),mainCourtSouth,east(46,337)),
  lane('On the crest',[357,628],[377,515],[355,391],east(-174,337)),
  lane('Across the crest',[290,437],[355,391],[420,359],[495,335]),
  lane('Lower slopes',[276,330],[333,316],[435,287],[515,265]),
  lane('Western palace road',upperEntry,east(-145.6,138),east(-145.6,237.8),mainCourtWest,east(-139,337)),
  lane('Paved route by the courts',courtBend,mainCourtWest,mainCourtEast,east(44,241)),
  lane('Eastern side of the principal court',mainCourtEast,mainCourtSouth),
  lane('South of the western gate',[-305,53],[-223,163],[-137,188],[1,143]),
  lane('Southern shoulder',[-238,271],[-151,273],[11,286],[115,263],courtBend),
  lane('Upper western blocks',[-138,38],[-120,131],[-137,188],[-106,261],[-69,356],[-62,412]),
  lane('Behind the old porticoes',[-61,42],[-58,128],[-59,193],[-44,282],[-45,346]),
  lane('North of the New Church',[74,36],[80,136],[101,211],[115,263],[127,329]),
  lane('Lower central homes',[149,27],[162,128],[174,193],[194,296]),
  lane('Parallel to the decumanus',[1,143],[80,136],[162,128],upperBend),
  lane('Slope to the courts',[11,286],[56,234],[101,211],[174,193],courtBend),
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
  lane('Inner eastern terrace',[-15,-198],[76,-177],[130,-192],[181,-148],east(-145,-115)),
  lane('Northern terrace approach',[181,-148],[234,-229],summit(-127,-212)),
  lane('Outer northern walk',[59,-557],[152,-441],[226,-351],[234,-229]),
  lane('Along the northern slope',[137,-592],[206,-531],[302,-507],[398,-395]),
  lane('Along the pools',[383,-691],[416,-546],[405,-465],[398,-395]),
  lane('Far northeast',[477,-672],[493,-565],[531,-517],eastern),
  lane('Across the shoulder',[264,-665],[252,-553],[265,-451],[226,-351]),
]
