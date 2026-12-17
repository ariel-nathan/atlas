import type { Period } from '../../period.ts'
import type { Sheet } from './survey.ts'
import { amud, city, fourteenA, fourteenC, metres, north, read, south, tenB, thirteenD, town, west } from './survey.ts'

/** Secondary roof symbols on Survey of Palestine sheets.
 * Preserve enclosed and open yards instead of infilling the compounds.
 * Heights in metres are illustrative, not elevations printed on the sheet. */
export function institutions():NonNullable<Period['buildings']> {
  const masses:NonNullable<Period['buildings']>=[]
  function group(project:Sheet) {
    return (height:number,...uv:number[])=>{
      masses.push({points:read(project,uv),height,kind:'institution'})
    }
  }
  const scopus=group((u,v)=>north(1135+u/2,733+v/2))
  // Hadassah, the separate school building and the university further south.
  scopus(14,131,182,230,137,235,148,136,193)
  scopus(14,141,209,238,164,244,175,146,220)
  scopus(15,203,148,237,131,247,132,256,166,222,180)
  scopus(12,158,177,169,172,181,198,171,202)
  scopus(9,165,283,208,264,212,272,169,293)
  scopus(9,98,339,144,317,148,327,103,348)
  scopus(9,129,335,138,331,146,342,136,347)
  scopus(11,349,601,373,582,389,598,381,604,374,597,358,610)
  scopus(12,352,608,363,601,385,620,373,625)
  scopus(11,446,597,479,579,486,590,455,606)
  scopus(12,445,601,458,595,467,613,453,624)
  scopus(10,522,528,546,518,561,538,548,548,540,529)
  scopus(10,534,552,552,541,558,548,542,558)

  const core=group((u,v)=>town(49+u/1.42,130+v/1.42))
  // Orphanage, western colleges and the line of institutions along
  // the Street of the Prophets. Only the principal masses are resolved.
  core(14,149,40,165,40,166,88,149,89)
  core(13,144,23,191,21,192,34,144,36)
  core(12,166,37,195,37,195,48,166,50)
  core(11,223,107,271,105,271,116,223,117)
  core(10,222,126,270,136,269,145,224,135)
  core(9,139,184,159,182,160,195,139,197)
  core(10,174,390,200,398,197,409,173,404)
  core(13,266,459,279,467,261,488,252,480)
  core(11,460,479,485,479,485,487,459,487)
  core(13,504,416,528,421,526,441,500,437)
  core(15,768,420,780,422,772,471,759,470)
  core(14,475,536,489,541,477,554,467,548)
  core(10,615,415,632,410,638,425,623,435)
  core(11,693,400,707,397,716,416,705,421)
  // Cathedral School and St George's, north of the walls.
  core(10,945,231,955,233,948,265,937,264)
  core(12,977,222,981,223,981,229,990,230,989,214,996,224,995,242,988,238,975,235)
  core(16,976,234,1013,244,1014,251,976,246)
  core(11,978,245,993,246,990,267,976,266)
  core(12,1016,424,1049,424,1048,440,1016,440)
  // Russian Compound, respecting the cathedral in the middle.
  core(12,630,595,666,577,670,584,635,603)
  core(11,639,621,676,601,681,608,644,628)
  core(12,656,657,696,638,701,646,660,666)
  core(11,679,679,711,664,716,674,685,689)
  core(11,659,664,668,661,679,682,671,686)
  core(11,700,645,706,641,719,664,712,668)
  core(10,633,664,671,683,668,693,628,672)
  core(14,689,693,715,683,720,696,693,705)

  // Old City sheet gives the edges of St Louis, the Austrian Hospice,
  // St Anne and the Armenian convent ranges more clearly.
  const old=group(city)
  const frontage=group(metres)
  // The hospital has a recessed court and two separate projecting wings.
  frontage(12,-550,-291,-540,-293,-530,-274,-524.8,-251.5,-533,-247,-550,-278)
  frontage(12,-535,-276,-528,-278,-523,-280,-525,-298,-511,-304,-503,-272,-530,-258)
  frontage(12,-511,-304,-500,-310,-492,-272,-501,-265)
  old(12,710,480,720,467,758,480,752,503,714,492)
  old(10,1143,358,1179,349,1190,372,1156,387)
  old(11,423,1158,445,1149,462,1160,451,1179,425,1179)
  old(11,407,1188,476,1180,478,1193,408,1201)
  old(10,397,1210,406,1209,407,1280,397,1278)
  old(9,416,1286,446,1289,444,1299,414,1297)
  old(9,411,1324,440,1325,439,1335,411,1333)
  old(9,411,1294,420,1294,417,1326,409,1325)
  old(9,436,1296,446,1296,443,1328,435,1328)
  old(9,493,1416,517,1414,520,1433,493,1434)
  old(11,919,22,950,23,949,48,919,48)

  const out=group(west)
  out(11,985,200,1013,224,1005,233,978,211)
  out(13,805,566,836,547,844,556,813,576)
  out(12,1472,974,1495,974,1495,992,1472,992)

  // Quarter-sheets at 1:1,250 provide the finer outline of structures
  // carried through into sheet 4. The last viewport reads sheet 4 itself.
  function view(sheet:Sheet,u:number,v:number,scale:number,kind='institution'){
    const project:Sheet=(a,b)=>sheet(u+a/scale,v+b/scale)
    return (height:number,...uv:number[])=>{
      masses.push({height,points:read(project,uv),kind})
    }
  }
  // Both sides of the Bethlehem road, above the station. Keep the two
  // St John hospital ranges separate, including the central courtyard.
  const ridge=view(fourteenA,167,1130,1.24)
  ridge(8,219,405,232,398,255,398,255,423,219,419)
  ridge(9,460,410,507,383,513,392,465,418)
  ridge(9,467,422,475,417,494,454,486,459)
  ridge(9,499,405,513,397,537,440,523,446)
  ridge(9,488,460,533,444,537,449,493,468)
  ridge(11,531,345,563,322,578,338,543,361)
  ridge(11,552,372,582,341,605,365,594,378,582,367,559,382)
  ridge(10,566,397,583,386,615,450,594,468)
  ridge(9,609,435,644,414,655,436,620,450)
  ridge(7,604,250,616,241,639,276,628,283)
  ridge(9,470,67,497,53,538,138,515,149)
  // 14.C. School buildings below the assembly hall, small station
  // structures and the electrical works. The printing office has its own mesh.
  const yard=view(fourteenC,54,313,.86)
  yard(8,61,303,86,301,86,311,62,314)
  // The second school lies just over the seam on 13.D.
  yard(8,41,422,56,421,56,431,41,432)
  yard(9,60,457,100,456,100,470,81,471,81,485,100,485,99,492,68,491,69,471,60,471)
  yard(7,46,508,60,509,60,528,45,528)
  yard(7,68,523,82,523,82,545,89,549,86,557,68,541)
  yard(6,80,504,99,504,99,518,80,518)
  yard(7,81,579,96,579,96,588,81,588)
  yard(6,154,605,174,606,174,617,154,617)
  yard(11,159,671,202,672,200,688,193,688,191,746,156,745)
  yard(8,261,682,281,683,276,752,257,751)
  yard(7,255,833,280,835,277,885,252,884)
  yard(5,296,190,306,188,308,204,316,204,316,216,306,218)
  yard(6,350,357,370,357,370,370,350,370)
  yard(7,425,421,442,424,435,451,418,448)
  yard(10,418,460,446,464,444,475,429,474,428,487,443,490,440,500,414,498)
  yard(8,456,510,474,512,471,533,453,532)
  yard(8,455,604,475,605,474,625,454,625)
  yard(8,445,640,472,641,471,668,444,667)
  yard(7,405,649,427,650,426,671,403,670)
  // Outer reservoir, the smaller trackside blocks north of the
  // pavilion, and the long single-storey annex south of Customs.
  const trackside=view(fourteenC,54,313,1.3)
  trackside(5,531,147,565,143,569,177,535,181)
  trackside(4,304,121,318,120,320,134,305,135)
  trackside(4,309,96,316,96,316,106,310,106)
  trackside(4,303,73,313,73,313,87,304,87)
  trackside(4,346,551,363,550,370,708,354,708)
  // Along the main German Colony street and the two tennis courts.
  const colony=view(thirteenD,892,383,1.2,'tiled')
  colony(10,55,198,85,179,100,198,72,221)
  colony(8,125,251,145,234,176,265,157,283)
  colony(8,68,291,81,281,110,299,99,314)
  colony(8,16,367,51,354,55,369,19,379)
  colony(7,28,390,65,378,73,405,36,417)
  colony(8,107,445,129,430,142,445,120,462)
  colony(10,333,377,381,322,402,339,352,395)
  colony(10,369,380,398,344,418,360,391,395)
  colony(9,515,368,530,342,549,351,548,389)
  colony(8,435,457,465,431,492,453,468,489)
  colony(10,237,470,274,424,302,446,261,493)
  colony(8,286,482,309,455,331,472,311,501)
  colony(8,230,514,244,499,285,531,277,543)
  colony(7,198,585,219,560,238,575,214,603)
  colony(8,391,519,410,491,435,506,413,534)
  colony(7,340,579,357,560,380,578,365,595)

  const east=view(south,363,40,2.12)
  east(7,566,547,579,547,579,559,566,559)
  east(7,567,564,579,564,579,579,565,579)
  east(7,564,603,577,603,577,616,563,616)
  east(9,564,622,575,623,574,638,563,639)
  east(7,564,643,575,643,575,652,564,652)
  east(7,565,655,574,655,574,665,564,665)
  east(8,562,674,572,674,572,686,561,686)
  east(7,589,675,603,675,603,686,588,686)
  east(8,619,551,626,551,626,572,619,572)
  east(7,628,553,642,553,642,565,629,565)
  east(7,647,551,673,549,673,563,647,565)
  east(9,663,614,677,615,672,625,664,625)
  east(8,664,638,678,634,686,642,672,652)

  // Salmon J3–4. The rectangle enclosing the uphill court lies apart
  // from the five balcony bays. The low strip by the gate stays separate.
  frontage(11,-333.66,-35.44,-311.34,-63.56,-310.17,-46.79,-320.83,-33.21)
  frontage(11,-310.69,-63.73,-290.31,-46.27,-304.09,-42.07,-309.91,-46.93)
  frontage(11,-290.33,-45.57,-311.67,-17.44,-314.83,-28.21,-304.17,-41.79)
  frontage(11,-312.33,-17.27,-333.67,-34.73,-320.91,-32.93,-315.09,-28.07)
  frontage(9,-329,13,-315,0,-298,20,-313,26)
  frontage(5,-317,29,-298,22,-296,27,-313,32)
  frontage(10,-256,24,-260,1,-249,0,-247,24)
  frontage(11,-243,24,-241,10,-218,7,-217,24)
  // 10.A–B. The road junction outside Damascus Gate. The wedge
  // facing both streets is modeled in squares.ts.
  frontage(8,-120,-620.6,-111.3,-625.2,-103.6,-606.4,-113.4,-607.6)
  frontage(8,-177.8,-612.6,-172.1,-629.4,-151.4,-620,-155.4,-602.1)
  frontage(8,-200.4,-623.3,-196.2,-635.6,-175.8,-630.8,-180.6,-613)
  frontage(8,-223,-634.6,-218.9,-649,-197.8,-644.6,-203,-624.4)
  frontage(10,-168.2,-715.6,-156,-720.3,-137,-673,-152,-664)
  frontage(9,-185.4,-521.1,-171.2,-539.2,-162.2,-531.4,-176.2,-514.2)
  frontage(8,-170.2,-540.6,-157.6,-555.5,-149.4,-548.8,-161.2,-534.3)
  frontage(5,-241,-463,-236,-535,-230,-535,-234,-463)
  // Government offices, the narrow ranges beside the road and mill.
  const offices=group(tenB)
  offices(11,118,916,216,878,231,916,139,966)
  offices(6,183,949,215,929,218,934,187,956)
  offices(5,253,914,286,897,289,904,255,919)
  offices(10,235,808,266,794,280,825,249,838)
  offices(7,221,817,234,811,242,827,228,831)
  offices(8,109,698,121,693,130,721,119,724)
  offices(8,110,745,122,741,128,760,114,763)

  // 10.C. Wall-side frontage outside Jaffa Gate. The last short row
  // and the paved crossing are drawn at street scale in squares.ts.
  frontage(8,-430,-46,-424,-51,-398,-28,-396,-18)
  // The 1945 plan shows an open interval in this line.
  frontage(10,-437,-7,-417,0,-428,16,-446,7)
  frontage(10,-413,8,-359,40,-367,55,-417,25)
  frontage(8,-401,62,-387,49,-368,58,-366,80,-378,77)
  frontage(9,-375,98,-364,96,-364,125,-380,126)
  // The street just inside Damascus Gate. The first bays follow
  // the grade directly in gates.ts. These roofs continue their line.
  const inner=group(amud)
  inner(8,9.11,-42.09,20.38,-34.12,24.23,-43.44,13.92,-51.32)
  inner(7,5.12,-60.78,11.37,-62.31,15.27,-58.99,8.7,-53.48,4.12,-50.05)
  inner(8,-22.4,-46.87,-11.42,-44.41,-9.23,-54.63,-22.7,-54.24)
  inner(8,-22.95,-55.08,-12.66,-55.07,-12.1,-59.73,-23.6,-59.53)
  inner(7,-15.23,-60.94,-5.41,-60.33,-3.42,-68.04,-13.93,-68.6)
  inner(7,-38.76,-49.82,-31.16,-47.58,-31.23,-63.76,-38.47,-62.46)
  return masses
}
