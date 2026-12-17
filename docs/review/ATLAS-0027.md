## Claim

[ATLAS-0027, issue #107](https://github.com/ariel-nathan/atlas/issues/107) covers Jerusalem in 350 CE. The assigned owner is `constantine` on `history/jerusalem-constantine`. The interval begins 0350-01-01 and ends before 0351-01-01.

[Accepted ledger](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) · [Issue definition](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-constantine/docs/issues/ATLAS-0027.json) · [docs/research/jerusalem-constantine.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-constantine/docs/research/jerusalem-constantine.md)

## Historical brief

The city retains the Roman street fork. Constantine’s new basilica now opens onto the high Cardo. On the opposite ridge a church stands above the cave at the Eleona. Below the old Temple platform, the great house overlooking the southern valley still has both courts.

- **The early churches.** [Eusebius, *Life of Constantine* III.25–43](https://www.newadvent.org/fathers/25023.htm), [Hagia Polis I (2026), pp. 67–78 and figs. 26–29, 34–37, 42–43](https://www.tsedizioni.it/download.php?doi=10.82021%2F9791254714621&id=88617#page=97) and [the Eleona excavation synthesis, Atrium, Nave and Bema](https://dig.corps-cmhl.huji.ac.il/churches/jerusalem-mount-olives-eleona) inform `sepulchre.ts` and `hills.ts`. I leave the tomb under a small cap in an open court. The great rotunda is later. Hall length, details of the shrine, the east end of Eleona and the form of the church on Zion remain open.
- **Before 363.** [Giv‘ati, 2013, Late Roman period and figs. 5, 9–10](https://hadashot.iaa.org.il/report_detail_eng.aspx?id=5432) and [the Hebrew Tyropoeon synthesis, figs. 10–20 and 28](https://cityofdavid.org.il/tyropoion/) support a western basement, one continuous residential floor, two courts, a southern entry and additional houses below. In `slope.ts` and `periphery.ts`, lengths and orientation follow the reports, with inferred roofs, width and stepped levels.
- **Two cardines and a bridge.** [A-8053, Stratum 12 and item 4](https://hadashot.iaa.org.il/Report_Detail.aspx?id=25927) gives the lower porticoes and reservoir. [Wilson’s Arch, 2019, Strata 5–3 and W4206](https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=25662) supports fill over the unfinished seating and a later enlargement of Building E. In `axis.ts` and `crossing.ts` the high road passes over diagonal paving. The enlargement is absent.
- **Outside the courts.** [Bordeaux itinerary, Jerusalem through Bethany](https://andrewjacobs.org/translations/bordeaux.html), [Gibson on Bethesda, pp. 30–32](https://www.academia.edu/22894959/The_Excavations_at_the_Bethesda_Pool_in_Jerusalem_Preliminary_Report_on_a_Project_of_Stratigraphic_and_Structural_Analysis_Text) and [the wall chronology, pp. 89–95, fig. 15](https://www.academia.edu/144017323/Delineating_the_Sacred_and_the_Profane_The_Late_Antique_Walls_of_Jerusalem_and_Constantinople) guide `waters.ts`, `gates.ts`, `tombs.ts`, `summit.ts` and `routes.ts`. The five walks at Bethesda may already have fallen. The site of a temple to Jupiter and the extent of any late Roman circuit remain disputed. The eastern platform carries low remnants and two plinths indicating a visitor’s report. Their locations are unknown.

The [brief](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-constantine/docs/research/jerusalem-constantine.md) contains the remaining locators, control table, assumptions and comparisons with [200 CE](https://github.com/ariel-nathan/atlas/pull/101) and [570 CE](https://github.com/ariel-nathan/atlas/pull/85). The earlier quarry and later rotunda frame the change here. The southern colonnade, full later walls, Nea, Imbomon, Kathisma and basilicas at Bethesda and Siloam are omitted.

## Implementation and tests

The default period is `src/jerusalem/periods/constantine.ts`. Its own directory holds the original native geometry and map. The placement, corridors and mathematical checks adapt my earlier Aelia controls. WGS 84 coordinates use the shared tangent origin 35.231° E, 31.777° N with x east and z south. This is a single dated scene, with no modifications to the shared renderer, other dates or ledger. No external artwork or new dependency is included.

- `node --test tests/jerusalem-period-constantine.test.mjs` passes all seven tests. They check the issue, bounds, district and pad intersections, date-specific plan, triangle normals, deterministic meshes, 43° orbit framing, clear ground-level sight lines and physical dimensions.
- Strict TypeScript passes with the existing compiler and `--ignoreConfig --strict --noUnusedLocals --allowImportingTsExtensions --moduleResolution bundler --target es2023 --module esnext --noEmit --skipLibCheck src/jerusalem/periods/constantine.ts`. Staged whitespace check passes.
- The 27 landmark meshes contain 299,293 vertices and 149,481 triangles. A read-only integration check with the shared terrain and WebAssembly planner produced 1,884 ordinary buildings, 93 routes and 107 zones. I checked generated lots against landmark hulls, inspected the graded streets and reviewed software projections of all stops. The church entry views, stair landing, bridge opening and bath perspective received closer checks. These counts describe scene geometry. GPU timing is still to be measured by the lead.
- Orbit from the upper street towards the western cave. At eye level, look through the eastern doors at the gold apse and then north under the bridge. Compare the two valleys, the small Zion church, the paired stairs of the Eleona and the approach to the peristyle house. Quarry rims, passing roads, rural buildings and heights are approximate. The reconstructed levels can leave steep transitions against the modern relief.

## Main-thread review

Ready for the lead to claim this exact commit, verify the source decisions and geographic controls, and run the shared WebGPU viewer. Please check the open arrangement at the tomb, both road levels, the location transitions and the comparisons with 200 and 570. No merge or ledger change by the author.

Closes #107
