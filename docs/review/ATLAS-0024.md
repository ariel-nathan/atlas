## Claim

Closes #98. ATLAS-0024 is the [exclusive 1980 Jerusalem assignment](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) held by the eighties agent. The interval starts on 1 January 1980 and ends before 1 January 1981. The modeled horizon is late December.

[Read docs/research/jerusalem-eighties.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-eighties/docs/research/jerusalem-eighties.md) for the dated evidence, conflicts, control table, sources and attribution. The [assignment](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-eighties/docs/issues/ATLAS-0024.json) specifies the geographic box.

## Historical brief

* The [July 1980 Library of Congress sheet, 504537 7-80](https://www.loc.gov/item/2002623116/) checks the settlement envelopes and long routes. [UNESCO 21 C/97](https://www.un.org/unispal/en/document/auto-insert-205560), part III.B(ix) and IV.B(xxi–xxiii), distinguishes new housing over the unfinished Cardo from proposed changes to the Western Wall plaza. The field reports and archaeology inform `quarter.ts`, `plaza.ts` and `plan.ts`.
* At the Hurva a single 16 m arch stands above the exposed floor. The [Jerusalem Foundation project](https://jerusalemfoundation.org/old-project/hurva-synagogue/) dates to 1978. Margalith’s figure 12.1 and the architect support a 1970s arch, while Bar and Rubin place reconstruction in the early 1980s. A ceremony date is unconfirmed. I follow the north-wall reading and explain the conflicting orientation in the brief.
* [Cohen’s restoration account](https://bibleinterp.arizona.edu/articles/sepulchre), paragraph on the 1961–80 campaign, dates the rotunda dome to December. The paired church roofs in `churches.ts`, the western arcade, Qaytbay fountain, Islamic Museum and sanctuary in `sanctuary.ts` and the historic gates all have independent meshes. The 1980 state of the al-Aqsa roof remains uncertain.
* Compare the narrow lane in 1965 with the 1980 prayer terraces, surviving uphill approach and open excavations. The later wooden crossing, domed Hurva, modern station complexes and rebuilt Mamilla approach visible in 2026 are absent. The 1971 Sherover hall, 1973 Jerusalem Plaza, 1978 Clal Center and early Gilo housing appear alongside the older civic buildings. Street frontage, apartment groupings and some ridge positions are illustrative.

## Implementation and tests

I authored an original period module at `src/jerusalem/periods/eighties.ts` and its private geometry, land, street and building modules. No shared code, packages, photographs or external assets are added. Later positional checks use the project’s survey, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.

* `node --test tests/jerusalem-period-eighties.test.mjs` passed all 9 checks. They cover geographic and date boundaries, separate development polygons, street clearance, triangle orientation, material and transform restoration, mesh budget, the arch span, plaza levels, station geography and outer settlement.
* Strict TypeScript validation passed with `tsc --ignoreConfig --strict --allowImportingTsExtensions --noEmit --module esnext --moduleResolution bundler --target es2023 --noUnusedLocals src/jerusalem/periods/eighties.ts`.
* An offline reconstruction using the lead working copy’s geography.wasm and Jerusalem elevation grid built 36 detailed landmarks, 150 zones, 182 traces, 223 additional masses and 16 grade pads. Landmark geometry totals 292,561 vertices and 143,681 triangles. A local run produced 32,807 ordinary buildings and about 120 MiB of base mesh blocks in 2.6 s. These last figures depend on the current shared engine.
* I used temporary CPU projections for model checks and ten integrated terrain views, including ground views facing the arch and lower prayer area. These checks informed changes to stair clearance, the south excavation and grading under Gilo. The five-metre ground grid still softens terrace edges. For live review, orbit the Old City from the southeast, look east across the lower plaza and north through the ruined hall, then compare the western skyline, railway and outer approaches across dates.

## Main-thread review

The lead owns verification on the exact submitted commit, including the live WebGPU camera review. The comparison studies in the brief link to their own submitted revisions. This branch contains only ATLAS-0024.
