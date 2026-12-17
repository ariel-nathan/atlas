import { ll, type Period, type Trace, type Zone } from '../period.ts'
import type { Landmark, Point } from '../types.ts'
import { areaE, refaim, ridge } from './bronze/courts.ts'
import { field, passage, passageGround, spring, springGround } from './bronze/landscape.ts'

// Gently grade the bases of the sites on the eastern slope. The ridge and the
// little cultivation shelves use the ordinary level base of a landmark.
type Site = Landmark & { footing?(east: number, south: number): number }
const landmarks: Site[] = [
  {
    id: 'bronze-ridge', name: 'Houses on the ridge', lon: 35.235390, lat: 31.773436,
    clear: 15, range: 38, yaw: .23, build: ridge,
    note: 'Three yards open onto a stepped lane. Stone bases, earthen walls and timber roofs follow regional examples. The plans of Jerusalem’s houses are largely lost.'
  },
  {
    id: 'bronze-gihon', name: 'Gihon Spring', lon: 35.236572, lat: 31.773246,
    clear: 11, range: 27, yaw: 1.43, build: spring, footing: springGround,
    note: 'Early floors survive under a corner of the great Spring Tower. Later deposits there may date the tower or a repair. Here the spring still flows from an open cleft.'
  },
  {
    id: 'bronze-passage', name: 'The paired walls', lon: 35.236372, lat: 31.773282,
    clear: 12, range: 42, yaw: 1.04, build: passage, footing: passageGround,
    note: 'Two walls of huge stones end partway up the slope. Pottery beside the western end suggests a Middle Bronze date. The steps and completion by 1700 BCE remain uncertain.'
  },
  {
    id: 'bronze-area-e', name: 'The wall in Area E', lon: 35.236055, lat: 31.772534,
    clear: 17, range: 44, yaw: 1.12, build: areaE,
    footing(east, south) {
      const across = east * Math.cos(.113) + south * Math.sin(.113)
      return Math.min(1.45, Math.max(0, (-across - 2) * .2)) - .33 * Math.max(0, across - 1)
    },
    note: 'Excavators traced this face for about 30 metres. It may have held up a terrace or marked a town boundary. The narrower, earlier wall is shown here.'
  },
  {
    id: 'bronze-fields', name: 'Soil between the rocks', lon: 35.235474, lat: 31.771894,
    clear: 14, range: 31, yaw: .26, build: field,
    note: 'Barley and broad bean seeds survived on the eastern slope. The planted pockets here are imagined. Large systems of agricultural terraces in these hills generally date much later.'
  },
  {
    id: 'bronze-refaim', name: 'Naḥal Refa’im courtyard', lon: 35.173241, lat: 31.744162,
    clear: 13, range: 33, yaw: -.38, build: refaim,
    note: 'Here a courtyard oven and pit lie open. Later builders covered the oven with paving and filled the pit with stones and potsherds. This village may be slightly later than the ridge settlement.'
  }
]

// Tangent metres from the Atlas origin, x east, z south. The dispersed
// neighbourhoods are drawn around evidence, never to an assumed headcount.
function plot(name: string, use: Zone['use'], points: Point[]): Zone {
  return { name, use, points }
}
function homes(name: string, use: 'residential' | 'village', density: number, yaw: number,
  points: Point[]): Zone {
  return { name, use, density, yaw, floors: 1, points }
}
function way(name: string, width: number, points: Point[], kind: 'lane' | 'path' = 'path'): Trace {
  return { name, kind, width, points }
}
const valley = ll(35.173241, 31.744162)
const manahat = ll(35.178526, 31.751846)
const zimra = ll(35.247583, 31.822997)
const caves = ll(35.240738, 31.816542)
function near([u, v]: Point, points: Point[]): Point[] {
  return points.map(([x, z]) => [x + u, z + v])
}

const zones: Zone[] = [
  homes('North shoulder', 'village', .53, -.21,
    [[405, 286], [438, 281], [466, 309], [470, 335], [453, 352], [390, 344], [389, 320]]),
  homes('Upper courts', 'residential', .78, -.17,
    [[387, 349], [452, 356], [474, 384], [465, 423], [445, 441], [374, 432], [369, 394]]),
  homes('Below the crest', 'village', .56, -.09,
    [[370, 437], [443, 445], [466, 468], [461, 506], [432, 539], [393, 542], [369, 506], [359, 466]]),
  homes('South spur', 'village', .32, -.12,
    [[382, 546], [417, 548], [408, 581], [382, 609], [354, 583], [354, 560]]),
  plot('Exposed saddle', 'open', [[349, 220], [466, 211], [500, 257], [467, 277], [391, 280]]),
  plot('Crest clearing', 'square', [[404, 359], [427, 357], [432, 371], [408, 375]]),
  plot('Outcrop above the spring', 'open',
    [[461, 357], [501, 353], [528, 389], [518, 436], [480, 440], [456, 418], [463, 388]]),
  plot('Area E shelf', 'open', [[445, 471], [481, 463], [494, 508], [471, 527], [448, 512]]),
  plot('Southern rock shelves', 'open', [[412, 541], [468, 535], [458, 586], [421, 610], [403, 579]]),
  plot('West slope break', 'open', [[369, 414], [389, 414], [385, 434], [357, 447], [332, 431]]),

  // Scattered cultivation in the pockets and bottom lands. The junction
  // of the central valley and the Kidron remains dry and without a dam.
  plot('Spring margin', 'garden', [[524, 381], [549, 386], [558, 409], [548, 446], [526, 433]]),
  plot('Kidron floor', 'field', [[547, 447], [564, 454], [552, 500], [527, 517], [518, 497]]),
  plot('Under the bluff', 'garden', [[505, 514], [542, 527], [527, 553], [499, 547]]),
  plot('Lower Kidron', 'field', [[509, 562], [538, 554], [539, 589], [511, 630], [493, 616]]),
  plot('Patches by the bend', 'field', [[470, 636], [509, 640], [492, 690], [463, 711], [451, 691]]),
  plot('Confluence', 'grove', [[460, 732], [484, 720], [464, 767], [436, 819], [408, 805]]),
  plot('Lower valley plots', 'field', [[381, 749], [417, 729], [448, 748], [420, 781], [367, 785], [351, 766]]),
  plot('Southern margin', 'garden', [[332, 618], [376, 616], [396, 639], [366, 664], [325, 650]]),
  plot('West of the spur', 'field', [[314, 527], [348, 531], [351, 578], [316, 594], [289, 565]]),
  plot('Central valley plots', 'field', [[302, 442], [347, 429], [347, 465], [322, 504], [293, 501]]),
  plot('Western pockets', 'grove', [[320, 341], [362, 327], [376, 360], [350, 403], [305, 401]]),
  plot('Eastern shoulder', 'grove', [[502, 292], [545, 273], [551, 296], [528, 333], [503, 353]]),
  plot('Kidron north', 'garden', [[564, 351], [596, 314], [612, 327], [595, 363], [573, 388], [550, 381]]),
  plot('Opposite bank', 'grove', [[583, 415], [636, 380], [657, 404], [640, 457], [596, 478]]),
  plot('Across the ravine', 'grove', [[626, 535], [714, 559], [673, 612], [586, 607], [577, 576]]),
  plot('Northern hollow', 'grove', [[583, 14], [646, 44], [650, 126], [591, 174], [555, 141]]),
  plot('Northern slope', 'grove', [[208, 52], [293, 40], [317, 112], [270, 153], [196, 118]]),
  plot('Trees on the west hill', 'grove', [[-163, 147], [-71, 125], [-43, 199], [-91, 214], [-174, 185]]),
  plot('Sheltered ground', 'grove', [[58, 349], [134, 363], [182, 427], [125, 455], [61, 416]]),
  plot('Southern hollow', 'grove', [[67, 862], [153, 841], [215, 861], [199, 903], [143, 927], [86, 913]]),

  // Rural sites are independent examples from the wider pottery horizon.
  homes('Naḥal Refa’im houses', 'village', .33, -.13,
    near(valley, [[-93, -26], [-44, -44], [5, -28], [7, 22], [-54, 38], [-104, 23]])),
  homes('Valley house groups', 'village', .24, -.27,
    near(valley, [[20, -25], [62, -42], [115, -28], [89, 39], [28, 18]])),
  plot('Refa’im plots', 'field', near(valley, [[-135, 78], [36, 47], [125, 85], [97, 119], [-112, 149]])),
  plot('Rocky ground above the wadi', 'grove', near(valley, [[-180, -104], [-44, -156], [89, -93], [24, -57], [-148, -40]])),
  homes('Manahat on the spur', 'village', .28, .14,
    near(manahat, [[-67, -25], [-23, -58], [43, -51], [80, 17], [35, 61], [-56, 42]])),
  plot('Soil on the spur', 'field', near(manahat, [[-150, 52], [-38, 67], [74, 113], [43, 154], [-74, 139]])),
  homes('Wadi Zimra', 'village', .32, -.21,
    near(zimra, [[-36, -42], [27, -36], [58, -1], [19, 39], [-59, 27]])),
  plot('Hollow at Wadi Zimra', 'field', near(zimra, [[-25, 66], [28, 44], [130, 17], [135, 78], [22, 110]])),
  plot('Northern cave ground', 'cemetery', near(caves, [[-21, -19], [12, -15], [26, 24], [-6, 36], [-29, 16]]))
]

const routes: Trace[] = [
  way('Ridge lane', 2.3, [[432, 266], [426, 292], [431, 321], [420, 348], [416, 367],
    [417, 386], [415, 403], [411, 421], [405, 440], [407, 467], [393, 499], [392, 540],
    [385, 565], [377, 598], [361, 623]], 'lane'),
  way('Descent to the paired walls', 1.84, [[416, 367], [439, 365], [452, 370], [462, 382], [466, 392],
    [462, 415], [467, 427], [469, 439], [477, 433], [487, 421], [493, 406], [496.6, 401.2], [497, 405], [499.3, 410.4]]),
  way('Lower approach', 1.48, [[518.5, 414.2], [520.6, 412.3], [521, 407], [523.3, 399.3],
    [527, 396], [531, 396.5], [530, 403.5], [529.2, 408], [531, 412.3]]),
  way('Foot of the slope', 1.6, [[531, 412.3], [543, 411], [552, 426], [555, 448],
    [540, 474], [523, 484], [504, 515], [497, 540], [478, 584], [467, 620], [462, 656], [442, 694], [428, 735]]),
  way('Toward Area E', 1.62, [[407, 467], [425, 464], [436, 473], [441, 488], [445, 516],
    [450, 532], [454, 541], [457, 544], [460, 541.5], [465, 531], [472.5, 511]]),
  way('Around the outcrop', 1.39, [[425, 464], [442, 451], [456, 449], [467, 427]]),
  way('Lower fields', 1.68, [[392, 540], [405, 547], [410, 561], [406, 582], [415, 605], [441, 630], [462, 656]]),
  way('Upper courts', 1.46, [[374, 431], [391, 430], [411, 421], [435, 422], [462, 415]]),
  way('North yards', 1.33, [[385, 325], [404, 319], [431, 321], [446, 316], [469, 328]]),
  way('Westward descent', 1.53, [[405, 440], [388, 447], [366, 462], [343, 467], [334, 488], [326, 526]]),
  way('Central valley', 1.9, [[350, 301], [340, 368], [328, 418], [316, 470], [326, 526],
    [311, 574], [328, 601], [361, 623], [385, 668], [379, 701], [405, 718], [428, 735]]),
  way('North saddle', 1.61, [[432, 266], [416, 236], [401, 204], [382, 158], [348, 123], [330, 74],
    [285, 29], [234, -14], [177, -74], [151, -111], [94, -153], [52, -200], [-42, -244], [-138, -275]]),
  way('High ground to the west', 1.7, [[-138, -275], [-221, -274], [-287, -282], [-382, -323],
    [-459, -338], [-536, -379], [-656, -410], [-754, -475]]),
  way('Kidron bend', 1.83, [[543, 411], [556, 391], [574, 375], [587, 334], [625, 284], [645, 234],
    [675, 199], [685, 145], [703, 94], [721, 11], [751, -58], [750, -147], [779, -235]]),
  way('Down the valley', 1.9, [[428, 735], [411, 789], [409, 841], [386, 872], [389, 936], [411, 997],
    [440, 1046], [479, 1110], [523, 1176], [556, 1241]]),
  way('From the Refa’im court', 1.69, near(valley, [[-5.2, 10.9], [-2, 19], [9, 28], [11, 53], [32, 78]])),
  way('Along the wadi', 1.53, near(valley, [[-158, 141], [-98, 119], [-34, 104], [32, 78], [65, 64], [103, 58], [155, 16]])),
  way('Manahat footpath', 1.53, near(manahat, [[-73, -69], [-52, -39], [-18, -25], [-4, -3], [4, 31], [-15, 69], [-4, 139]])),
  way('Zimra footpath', 1.35, near(zimra, [[-72, -48], [-46, -45], [-21, -33], [-11, -11], [9, 6], [17, 31], [48, 67]]))
]

const bronze: Period = {
  id: 'bronze', issue: 'ATLAS-0020', year: -1700, style: 'bronze',
  name: 'The ridge above the Gihon',
  summary: 'A small town occupies the narrow ridge between two valleys. Paired walls lead down the eastern slope towards the Gihon Spring.',
  evidence: 'Pottery and radiocarbon dates support occupation around 1700 BCE, just before a possible gap. The passage date is uncertain. The tower may be later, and the houses and paths are inferred.',
  changes: [
    'Open ground stretches across the western hill.',
    'Stone foundations carry earthen walls and flat roofs.',
    'The spring emerges below the paired walls without a tower.'
  ],
  landmarks, zones, routes
}

export default bronze
