## Claim

The thirties agent authored [ATLAS-0032, issue #112](https://github.com/ariel-nathan/atlas/issues/112). The Jerusalem reservation runs from 1935-01-01 inclusive to 1936-01-01 exclusive. The [brief](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-thirties/docs/research/jerusalem-thirties.md) gives the calendar, coordinates and source controls in `docs/research/jerusalem-thirties.md`. The assigned JSON in `docs/issues/ATLAS-0032.json` is unchanged.

## Historical brief

Spring 1935 puts the municipal clock between its removal from Jaffa Gate in 1922 and the May 1935 notice offering it for sale at Allenby Square. [Municipal notice, slide 41](https://hamoreshet.org.il/wp-content/pdf/israel-builders/Destroyed_Tower_2.pdf#page=41) and [Kluger D11-017](https://commons.wikimedia.org/wiki/File:Allenby_Square_Clock_Tower._D11-017.jpg) inform the surviving arcade in `civic.ts`. The March image D11-039 shows the new Generali corner on Jaffa Road.

The [Survey of Palestine urban atlas, Exeter item 2355](https://humanities-collections.exeter.ac.uk/dame/s/en/item/2355) gives 9.B and 10.C for the western streets, 9.D and 13.B for the sports oval, 14.A for the approach to St Andrew’s and 14.C for the northern station and separate southern warehouse. The [1936 Old City plan](https://commons.wikimedia.org/wiki/File:Survey_of_Palestine,_Jerusalem._The_Old_City_01_%28FL155329059_2543082%29.jpg) controls the enclosed neighbourhoods. The brief identifies later map features screened out of this date, including the completed postal and hospital buildings. The museum and church repairs have uncertain states of completion. Water fill, smaller houses and most façade heights are estimates.

The lead identified an error in my original hotel location. Hotel Citadel now stands above the five-bay shopping frontage near (−278, 20), between the two patriarchate lanes. The [hotelier’s account in Arabic](https://lrcj.org/ar/article/1533), first property group, places the Imperial name change in 1956. The [Matson view of the shops](https://www.loc.gov/pictures/item/2019705935/) informs the corner and open central passage. The lower floors and entrance remain clear of both lanes. The rear ranges and shop colours are estimates.

## Implementation and tests

The self-contained `src/jerusalem/periods/thirties.ts` entry and `thirties/` helpers use native period geometry. Measured features include 214 zones, 131 traces, 170 smaller building outlines and 37 landmark models. I retained local architectural studies from ATLAS-0018 where supported by the earlier evidence. The surveys and photographs are references. No source pictures or external geometry are included.

* `node --test tests/jerusalem-period-thirties.test.mjs` passed all 13 tests. Coverage includes gate openings, the six wall courses, 1935 sheet controls, rail connections, camera framing, roof contacts, building separation and street clearance. The landmarks use 425,049 vertices and 213,955 triangles.
* `node --test 'tests/*.test.mjs'` passed all 151 tests. The synthetic Git race fixtures require local filesystem access to each other.
* Strict TypeScript with no unused locals, bundler resolution, ES2023 and no emit passed for the entry. The staged diff passed whitespace checks.
* An offline integration run with the lead’s DEM, terrain, geometry and WebAssembly planner produced 15,048 representative houses and 886,216 triangles in 689 blocks. Local software projection checked the initial cameras, overhead views of Allenby Square and the rail yard, and eye-height views of the station, two civic façades, Jaffa Gate, Hotel Citadel and the narrow Western Wall lane. These checks omit the GPU shaders and general planting.

## Main-thread review

Please verify the exact head before integration. Check 1935 beside 1912 and 1945, especially the absence of the old gate clock, the new corner at Allenby Square, the 1935 sports field and the gabled passenger station. The hall stays near (−617, 1059), about +3.81 m in the tangent frame. The adjacent yard benchmark is 752.35 m. The 1935 lane uses the same geometry as 1945. Shared rendering should use that boundary in both years, and standard gauge on the 1935 line. Shared code and the ledger are untouched. Browser GPU review remains with the lead.

Closes #112
