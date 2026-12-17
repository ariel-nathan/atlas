import type { Period } from '../../period.ts'
import type { Sheet } from './survey.ts'
import { city, north, read, town, west } from './survey.ts'

/** Secondary dark building symbols on Survey of Palestine sheet 2.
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
  core(12,970,222,982,214,995,220,990,237,974,234)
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
  old(12,45,569,87,560,93,577,53,596)
  old(12,46,569,58,578,72,615,63,619)
  old(12,69,604,99,587,105,596,72,614)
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
  return masses
}
