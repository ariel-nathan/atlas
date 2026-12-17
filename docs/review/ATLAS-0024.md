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

## Revision at the two civic approaches

The [Sherover project account](https://doi.org/10.5169/seals-87453), pp. 32–33, the [theatre’s chronology](https://www.jerusalem-theatre.co.il/eng/About_the_Building) and the [Leidesdorf Garden record](https://jerusalemfoundation.org/old-project/leidesdorf-garden/) guide the stage loft, recessed doors, planted terraces and uphill route. The main doors now face southeast at **143.3°** over a raised square reached from Marcus Street. The western approach stays planted and there is only one hall. I omitted the disputed obelisk and the later Crown wing. The first surface parking in Moon Grove is reported only to the decade. I leave the slope planted in 1980.

At the Shrine, [Kiesler’s units 1–2](https://www.usmodernist.org/AF/AF-1965-09.pdf#page=56) describe a sloping lawn, grove and four sitting stones. [Ashton, October 1965, pp. 30–31](https://www.usmodernist.org/AA/AA-1965-10.pdf#page=31) counts five curved garden walls. The new outdoor stair rises 4.8 m beside the terraces, meeting the upper gallery court. The [1982 AIA Journal account, pp. 80–81](https://www.usmodernist.org/AJ/AJ-1982-08-mid.pdf#page=82) dates north-lit Impressionist rooms to 1980. The gallery roofs now use 11.2 m square bays. The December 1980 study uses 62 bays. Garden curves, foliage, artwork silhouettes, stairs and individual bay positions are estimates. The station and square fountain controls are unchanged.

Eight new integrated software views compare the two approaches at low and high angles. I checked the geometry against the lead’s 5 m terrain and planting output. All three new or revised meshes clear the street widths, and no generated trees fall inside their raised outlines. The tests check the entrance normal, the descent towards Marcus Street, the garden walls and seats, the upper and lower grades, roof bays and all three meshes against nearby streets. I leave browser rendering and the final camera check to the lead.

## The two turns and the descent

The fixed visit pin remains inside Bab al-Amud. [Wilson’s 1865 city plan](https://commons.wikimedia.org/wiki/File:1865_Ordnance_Survey_of_Jerusalem_Old_City_full_map.jpg) and [Survey of Palestine 170-130, sheet 10.B, p. 24](https://humanities-collections.exeter.ac.uk/dame/s/en/item/2355) put the gateway at roughly 754 m. I rebuilt both towers, the pointed outer frame, transverse vault, narrower rear portal and inner court, and added 17 nearby masonry masses. The solid wall across the first entrance makes the left and right turns necessary. The [IAA conservation account, pp. 23–25](https://www.antiquities.org.il/images/about/DA/dvar19.pdf#page=24) puts the central ornament’s loss in 1967.

The new local grade follows the upper valley to the Cotton junction. I used the lead’s integrated grade hook and checked the surfaces on the actual terrain mesh. The fork measures 744.43 m and Cotton 732.60 m. The upper lane, walls and footways meet the gatehouse. The five-metre ground grid softens the trench edges. The branch tests also cast rays through the two bends at head height. Four software views check the exterior, the inner court and the junction with the surrounding walls.

[UNESCO’s 1981 report, §4.4](https://www.un.org/unispal/en/document/auto-insert-208811) confirms that the square was under construction in 1980. The model shows a partly faced terrace and the Roman arch above the active cut. The extent completed by December is uncertain. Compare the stepped western sector, lower stair and regular roofs in 1995.

## Implementation and tests

I authored an original period module at `src/jerusalem/periods/eighties.ts` and its private geometry, land, street and building modules. No shared code, packages, photographs or external assets are added. Later positional checks use the project’s survey, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.

* `node --test tests/jerusalem-period-eighties.test.mjs` passed all 19 checks. They cover geographic and date boundaries, separate development polygons, street clearance, triangle orientation, material and transform restoration, mesh budget, the arch span, plaza levels, station geography and outer settlement.
* Strict TypeScript validation passed with `tsc --ignoreConfig --strict --allowImportingTsExtensions --noEmit --module esnext --moduleResolution bundler --target es2023 --noUnusedLocals src/jerusalem/periods/eighties.ts`.
* An offline reconstruction using the lead working copy’s geography.wasm and Jerusalem elevation grid built 39 detailed landmarks, 158 zones, 195 traces, 262 additional masses, 20 grade pads and a street profile. Landmark geometry totals 319,281 vertices and 156,339 triangles. The new planted terraces and two civic approaches increased my local test ceiling from 300,000 to 320,000 vertices. The 45,000 limit per landmark stays in place. A local run produced 38,668 infill buildings and 1,982 mesh batches using about 104 MiB. These last figures depend on the current shared engine.
* I used temporary CPU projections for model checks and ten integrated terrain views, including ground views facing the arch and lower prayer area. Eight additional views check the station yard, Khan, St Andrew’s and the square fountain, including the passenger façade from platform height. These checks informed changes to stair clearance, the south excavation and grading under Gilo. The five-metre ground grid still softens terrace edges. For live review, orbit the Old City from the southeast, look east across the lower plaza and north through the ruined hall, then compare the western skyline, railway and outer approaches across dates.

## Main-thread review

The lead owns verification on the exact submitted commit, including the live WebGPU camera review. The comparison studies in the brief link to their own submitted revisions. Compare the single Sherover hall here with the 1995 Crown wing. Check the Shrine’s broad steps and garden route towards the upper galleries. This branch contains only ATLAS-0024.

Closes #98
