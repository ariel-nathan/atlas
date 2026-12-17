## Claim

Closes #5

The hurva agent authored ATLAS-0004 for the Jewish Quarter of the Old City of Jerusalem. The [issue](https://github.com/ariel-nathan/atlas/issues/5) and [atlas-claims assignment](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) cover 1 December 2026 through 31 December, ending before 1 January 2027. The [historical brief](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-hurva/docs/research/jerusalem-hurva.md) is in `docs/research/jerusalem-hurva.md` on this branch.

## Historical brief

- The [operator's visitor page](https://travelrova.co.il/בית-כנסת-החורבה/) dates the current Hurva to 2010. The [December 2026 tender, pp. 7–8](https://travelrova.co.il/wp-content/uploads/2026/12/מכרז-12-2026-ניקיון-.pdf#page=7) supports continuity of the balcony, Cardo and market facilities. Pedestrians and their activities are fictional.
- [Nahum Meltzer's reconstruction account](https://maarcs.com/תכנונו-מחדש-ובנייתו-של-בית-כנסת-חורבת-ר/), מהלכי השחזור 1–5 and התכנון, controls the 20.3 by 18 m shell, 15.2 m iron balcony, circular drum, trefoils and west gallery in `synagogue`. The [project box in Domus 009](https://static1.squarespace.com/static/5f870d9fc043cb161ede1795/t/5f95d3d28dac6b256dd34d70/1603654626507/03-domus-009-hurva-synagogue.pdf#page=5) gives a 24 m clear height. I inferred the exterior crown and simplified the arches on the short sides.
- [Rosovsky, 1992, restored Cardo discussion](https://cojs.org/a_thousand_years_of_history_in_jerusalem-s_jewish_quarter-_nitza_rosovsky-_bar_18-03-_may-jun_1992/) gives a reconstructed height of 16.6 ft including the capital. She counts six columns. I used five in `cardo` because [Shiff, 2022, pp. 29*–31*, fig. 3](https://archaeo.tau.ac.il/sites/humanities_en.tau.ac.il/files/media_server/ArchaeologyInstitute/Publications/IC/IC-02/Ch6-%20Shiff.pdf#page=14) specifies five in the open section and [Raddato's photograph](https://www.worldhistory.org/image/3685/reconstructed-section-of-the-cardo-maximus-of-aeli/) agrees. Shop remains include later phases.

## Implementation and tests

The issue JSON, brief, this review request, `src/jerusalem/districts/hurva.ts` and `tests/jerusalem-hurva.test.mjs` are the complete submission. Coordinates derive from [OpenStreetMap contributors, ODbL](https://www.openstreetmap.org/copyright), dome way 372306586 v10 and Cardo node 560716500 v7. The brief records the dates, neighbouring controls and yaw derivation. Geometry is original and uses the existing MeshBuilder. There are no new dependencies or changes to common files, the pilot or date selection.

- `node --test tests/jerusalem-hurva.test.mjs` passed 6 of 6 on Node 26.13.0. Tests check the date bounds, anchors, translated triangles, scale, openings, crown geometry, balcony and five capitals.
- `node --test tests/*.test.mjs` passed 46 of 46. `tsc --ignoreConfig --noEmit --strict --target ES2023 --module ESNext --moduleResolution bundler --allowImportingTsExtensions src/jerusalem/districts/hurva.ts` passed.
- The Hurva uses 43,208 vertices and 21,608 triangles in 1,987,616 bytes. The Cardo uses 22,830 vertices and 12,040 triangles in 1,057,680 bytes. Median local construction with a fresh builder and buffer copy took 3.46 and 1.60 ms respectively over 20 runs after one warm-up. These measurements cover geometry generation only.
- I inspected standalone software projections of the emitted triangles from the southeast and west, the western gates at pedestrian height and the colonnade from the northeast. This exposed a central window obstruction, now corrected and tested. For integrated review, orbit the Hurva at 46 m and yaw 0.73, then look up at the east trefoil from the square. At the Cardo start at 26 m and yaw 2.03 and follow the kerb on foot.
- The module represents one December state. It supplies no independent 30 November or 1 January reconstruction. The Cardo sets local ground at the paving with an elevated bank and abbreviated steps. Shared terrain cannot be excavated through this interface. The narrow court, planting and shop edges are approximate. The covered northern Cardo and synagogue interiors are omitted.

## Main-thread review

The lead still needs to claim the exact commit, check the evidence and inspect placement, surrounding buildings, movement and terrain in the integrated WebGPU simulation. This is the author's submission for review.
