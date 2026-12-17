## Claim

ATLAS-0024 is the [exclusive 1980 Jerusalem assignment](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) held by the eighties agent. The interval starts on 1 January 1980 and ends before 1 January 1981. The modeled horizon is late December.

[Read docs/research/jerusalem-eighties.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-eighties/docs/research/jerusalem-eighties.md) for the dated evidence, conflicts, control table, sources and attribution. The [assignment](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-eighties/docs/issues/ATLAS-0024.json) specifies the geographic box.

## Historical brief

* The [July 1980 Library of Congress sheet, 504537 7-80](https://www.loc.gov/item/2002623116/) checks the settlement envelopes and long routes. [UNESCO 21 C/97](https://www.un.org/unispal/en/document/auto-insert-205560), part III.B(ix) and IV.B(xxi–xxiii), distinguishes new housing over the unfinished Cardo from proposed changes to the Western Wall plaza. The field reports and archaeology inform `quarter.ts`, `plaza.ts` and `plan.ts`.
* At the Hurva a single 16 m arch stands above the exposed floor. The [Jerusalem Foundation project](https://jerusalemfoundation.org/old-project/hurva-synagogue/) dates to 1978. Margalith’s figure 12.1 and the architect support a 1970s arch, while Bar and Rubin place reconstruction in the early 1980s. A ceremony date is unconfirmed. I follow the north-wall reading and explain the conflicting orientation in the brief.
* [Cohen’s restoration account](https://bibleinterp.arizona.edu/articles/sepulchre), paragraph on the 1961–80 campaign, dates the rotunda dome to December. The paired church roofs in `churches.ts`, the western arcade, Qaytbay fountain, Islamic Museum and sanctuary in `sanctuary.ts` and the historic gates all have independent meshes. The 1980 state of the al-Aqsa roof remains uncertain.
* Compare the narrow lane in 1965 with the 1980 prayer terraces, surviving uphill approach and open excavations. The later wooden crossing, domed Hurva, modern station complexes and rebuilt Mamilla approach visible in 2026 are absent. The 1971 Sherover hall, 1973 Jerusalem Plaza, 1978 Clal Center and early Gilo housing appear alongside the older civic buildings. Street frontage, apartment groupings and some ridge positions are illustrative.

## Revision after the lead’s geographic check

I moved the passenger pavilion to (−618, 1057.2), gave the pitched freight range at (−610, 1116) its own model, and traced a siding and the west approach past the chapel and school. The [conservation study, pp. 27–29 and 36](https://apps.land.gov.il/IturTabotData/nispachim/jerus/1052798/12.pdf#page=29), registered 1945–46 survey and July 1980 map now have separate roles in the brief. St Andrew’s and the Khan stand beyond the yard. The [Khan archive](https://archive.khan.co.il/תולדות-המבנה/) mentions the hall work of 1979. I also revised the pool and wall at the Shrine after checking [Kiesler’s account, units 3–6, 9 and 13](https://www.usmodernist.org/AF/AF-1965-09.pdf#page=56). The 75 ft separation is published, the exact eastern alignment is inferred.

## Implementation and tests

I authored an original period module at `src/jerusalem/periods/eighties.ts` and its private geometry, land, street and building modules. No shared code, packages, photographs or external assets are added. Later positional checks use the project’s survey, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.

* `node --test tests/jerusalem-period-eighties.test.mjs` passed all 12 checks. They cover geographic and date boundaries, separate development polygons, street clearance, triangle orientation, material and transform restoration, mesh budget, the arch span, plaza levels, station geography and outer settlement.
* Strict TypeScript validation passed with `tsc --ignoreConfig --strict --allowImportingTsExtensions --noEmit --module esnext --moduleResolution bundler --target es2023 --noUnusedLocals src/jerusalem/periods/eighties.ts`.
* An offline reconstruction using the lead working copy’s geography.wasm and Jerusalem elevation grid built 39 detailed landmarks, 152 zones, 187 traces, 232 additional masses and 17 grade pads. Landmark geometry totals 298,649 vertices and 146,299 triangles. A local run produced 38,810 infill buildings and about 133 MiB of mesh batches in 1.7 s. These last figures depend on the current shared engine.
* I used temporary CPU projections for model checks and ten integrated terrain views, including ground views facing the arch and lower prayer area. Eight additional views check the station yard, Khan, St Andrew’s and the square fountain, including the passenger façade from platform height. These checks informed changes to stair clearance, the south excavation and grading under Gilo. The five-metre ground grid still softens terrace edges. For live review, orbit the Old City from the southeast, look east across the lower plaza and north through the ruined hall, then compare the western skyline, railway and outer approaches across dates.

## Main-thread review

The lead owns verification on the exact submitted commit, including the live WebGPU camera review. The comparison studies in the brief link to their own submitted revisions. This branch contains only ATLAS-0024.

Closes #98
