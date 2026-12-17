## Claim

Closes #71

The mandate agent authored [ATLAS-0018](https://github.com/ariel-nathan/atlas/issues/71) on `history/jerusalem-mandate`. See the [ledger assignment](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) and the [research brief](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-mandate/docs/research/jerusalem-mandate.md) at `docs/research/jerusalem-mandate.md`.

The claim covers Jerusalem, 35.146–35.316° E and 31.705–31.849° N, from 1 January 1945 up to 1 January 1946, exclusive.

## Historical brief

* The [Survey of Palestine’s Old City sheet](https://www.nli.org.il/en/maps/NNL_ALEPH990023669910205171/NLI), 100 m grid and index, underlies `oldCity.ts`. A 1945 revision of a 1936 plan cannot date each individual house. Outside the walls, `outer.ts` and `institutions.ts` draw on the [four sheets at 1:10,000](https://commons.wikimedia.org/wiki/Category:Survey_of_Palestine_1945-46_map_of_Jerusalem_1-10,000). Survey and publication span several years. The brief gives each sheet’s registration controls.
* The [December 1930 report](https://unispal.un.org/pdfs/59A92104ED00DC468525625B00527FEA.pdf), §II and Appendix V, and Old City J9 establish the short, roughly 4 m wide pavement between the Western Wall and the Mughrabi Quarter. In `quarters.ts` and `east.ts`, houses, a courtyard wall and masonry enclose that space. The [1931 aerial view](https://www.loc.gov/item/2006686289/) and [Michigan catalogue item 275](https://image-database.nes.lsa.umich.edu/items/show/275), description, inform the eastern precinct and its lead roof.
* The lane sits at about 729 m above sea level. Warren and Conder’s [1884 direct pavement reading, p. 187](https://content.ecf.org.il/files/M00868_PEFSurveyOfWesternPalestineJerusalem1884English.pdf#page=203) gives 2,392.5 ft and six exposed courses. I used this over the more general height on p. 193. The [2015 excavation report](https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=18755&mag_id=122&print=all), L9500 and L9051, places adjacent surfaces near 729 m. The historical grade is an estimate.
* Compare the 1912 and 1965 views at Jaffa Gate and beside the two synagogues in Old City K6–K7. The [clock was removed in 1922](https://www.megalim.org.il/wp-content/uploads/2020/07/Kenes9_Gurevich_en.pdf#page=9). The [Hurva](https://jerusalemfoundation.org/old-project/hurva-synagogue/), paragraphs 1–3, and [Tiferet Yisrael](https://meyda.education.gov.il/files/Tiyulim/goren.pdf#page=10), entries 8–9, both still stood in 1945. The braces at the Holy Sepulchre in `churches.ts` follow [Matson negative 03256](https://hdl.loc.gov/loc.pnp/matpc.03256), 1944.
* Along Julian’s Way the [YMCA account](https://www.ymca3arches.com/history-and-architecture), paragraphs 1–4, fixes the tower height. A [1931 photograph of the King David Hotel](https://omp.charlotte.edu/library/catalog/download/10/16/254-1?inline=1#page=27), fig. 10, shows multiple tiers of windows. I followed the photograph over a later two-storey description for `julian.ts`. The full comparison and additional source locators are in the brief.

* Sheet 4 and the [larger survey plates 14.A, 14.C and 13.D](https://humanities-collections.exeter.ac.uk/dame/s/en/item/2355), pp. 33, 36 and 32, separate the passenger hall, customs house, St Andrew’s, the khan and the assembly hall by the German Colony. The 1945 pavilion has a concrete roof based on the [local station history](https://www.firststation.co.il/our-history/). The [1937 Government Printing Office](https://makom.hamoreshet.org.il/landmark/government-printing-office-jerusalem/) faces the widened forecourt. The pavilion lies at (−617, 1059) on the common grade, locally +3.814 m or about 753.93 m above sea level. The nearby 752.35 m benchmark informs a separate pad under the turntable.

The lead identified an error in my original hotel location. Hotel Citadel now stands above the five-bay shopping frontage near (−278, 20), between the two patriarchate lanes. The [hotelier’s account in Arabic](https://lrcj.org/ar/article/1533), first property group, places the Imperial name change in 1956. The [Matson view of the shops](https://www.loc.gov/pictures/item/2019705935/) informs the corner and open central passage. The lower floors and entrance remain clear of both lanes. The rear ranges and shop colours are estimates.

I read 770.75 m at the outer jamb of Jaffa Gate on [10.C, survey of 1935](https://humanities-collections.exeter.ac.uk/dame/s/en/item/2355), p. 25. [Wilson’s 1865 plan](https://commons.wikimedia.org/wiki/File:1865_Ordnance_Survey_of_Jerusalem_Old_City_full_map.jpg), Bab al-Khalil, places the gate and hotel street within 0.22 m of that reading. In `levels.ts` a shared court and interpolated lane surfaces join the uphill observations at 2,537 ft and 2,540 ft. The hall and freight warehouse likewise share the +3.814 m station terrace. Track heights are interpolated from the turntable to the running line. Between z 844 and 1,395 m the reconstructed centre lines sampled at intervals of at most 0.4 m had peak gradients near 2.4% on the running line and 2.6% on the siding approaches. These are rendering checks. No engineered profile survives in the source sheets checked here.

## Implementation and tests

The new period in `src/jerusalem/periods/mandate.ts` and its companion directory provide 149 zones, 115 traces, 86 terrain polygons including the narrow interpolated strips, 129 secondary building volumes and 28 detailed landmarks. The custom meshes together have 336,104 vertices and 169,364 triangles before shared terrain and housing. All geometry is original. The government sheets are public domain as catalogued on Commons. No image files, external dependencies or changes to other years are included.

All fourteen period tests passed. The repository suite passed all 54 tests. TypeScript reported no errors.

```sh
node --test tests/jerusalem-period-mandate.test.mjs
node --test 'tests/*.test.mjs'
tsc --ignoreConfig --moduleResolution bundler --target es2023 --module esnext --strict --allowImportingTsExtensions --noEmit --noUnusedLocals src/jerusalem/periods/mandate.ts
```

I inspected the individual models in a local CPU preview at 43° vertical field of view and 0.55 radians pitch. At 1.65 m eye height, look north along the pavement from its south end, then north from the parvis toward the braced doors. An additional run used the integrated terrain, DEM and WebAssembly planner. It yielded 16,235 representative houses and 880,670 triangles in 657 blocks. I checked the seven railway area cameras, their shared aerial view and the station and Hotel Citadel at eye height. The preview omits most planting and shader effects. The full WebGPU view and frame rate remain for integration review.

Room divisions, façade colours, many heights and both grades along the retaining face are estimates. The outer survey may displace a street frontage by tens of metres. Peripheral villages and agriculture are selective.

## Main-thread review

The first integrated review found that the wall crossed the entrance to Jaffa Gate and the lane by the Western Wall sat too low. I moved the wall to the northern corner shown on the plan, adjusted both camera views, raised the lane from 725 m to 729 m and rebuilt the six large courses. New tests check the full width of the connecting wall at the gate façade and count the exposed masonry courses relative to the pavement. Local previews now include the adjoining wall and both levels of the precinct. A subsequent comparison identified a station pin too far south. I separated the northern pavilion from the customs warehouse and traced six siding connections and the approach roads. Tests check that the tracks, roads and surrounding buildings stay clear, the six rail joints match the height and inner gauge of the adjoining track, and the concrete roof replaces the earlier gable. Independent browser review of the updated commit remains pending.
