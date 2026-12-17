# ATLAS-0003 · Walk through Jerusalem’s Cotton Merchants’ Market

## Claim

Closes #4

The `souk` author agent submits [ATLAS-0003](https://github.com/ariel-nathan/atlas/issues/4) from `history/jerusalem-souk` to `main`. See the [assignment](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) and [issue definition](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-souk/docs/issues/ATLAS-0003.json). Coverage is the Muslim Quarter market in Jerusalem’s Old City from 1 December 2026 until 1 January 2027, exclusive. The editing cell spans 35.23065°–35.2348° E and 31.77705°–31.78085° N.

## Historical brief

Read [docs/research/jerusalem-souk.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-souk/docs/research/jerusalem-souk.md) for evidence, locators and attribution. The model represents a plausible day in December. No merchant, schedule or display is identified from real-time observations.

| Evidence | Interpretation in the model |
| --- | --- |
| [Al-Natsheh, Museum With No Frontiers, Mon01/6, Date and Description](https://islamicart.museumwnf.org/database_item.php?id=monuments%3BISL%3Bpa%3BMon01%3B6%3Ben) | The 1336–37 market has a western round window above a seven-piece lintel and a much richer eastern canopy. The thirty roof sections have real openings. Reports disagree on how many let in sun. Six are larger in this interpretation. |
| [Sroor, Ostour 12, 2020, PDF p. 11, note 16](https://ostour.dohainstitute.org/ar/Issue012/Pages/Ostour-12-2020-Sroor.pdf#page=11) and [Daʿadli and Barbé, 2017, pp. 87–90](https://www.academia.edu/32841782/The_development_of_S%C5%ABq_al_Qa%E1%B9%AD%E1%B9%AD%C4%81n%C4%ABn_quarter_Jerusalem) | A 94.5 m floor, 5.5 m passage and a change in shop arch profiles after bay sixteen. Other accounts give a greater width. Shop depth, height and curvature are estimates. |
| [ALECSO guide, p. 55, entry هـ](https://www.alecso.org/publications/uploads/2024/09/qods.pdf#page=55) and [Abbas, Al-Quds University, 2025, abstract](https://dspace.alquds.edu/items/c7cf63ad-c180-43d8-88a1-50a7f8b65716) | Embroidered clothing, sweets, gift counters and some shuttered shops. The number of active businesses is invented. |

## Implementation and tests

- `src/jerusalem/districts/souk.ts` uses the existing mesh writer. The author created every face in code. The indexed mesh has 44,607 vertices and 22,907 triangles, using 2,059,164 bytes in the final arrays. No runtime dependency or imported visual asset was added.
- The anchor at 35.2336713° E, 31.7779422° N uses [way 291837739](https://www.openstreetmap.org/way/291837739) from Geofabrik’s 15 December 2026 extract. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The straight floor follows the endpoint chord. The mapped walk bows north by up to 4.2 m, enough to intersect the modeled stalls. The lead has the endpoints for aligning the shared path and clipping adjacent generic buildings to the long footprint.
- `node --test tests/jerusalem-souk.test.mjs` passed all six tests. They cover the 30 November and 1 January exclusions, both December limits, all mesh positions, both portal clearances, the vault lights, west oculus, shop arches, repeatability, transforms and mesh integrity. `node --test tests/*.test.mjs` passed all 46 tests on this branch.
- The focused strict TypeScript check passed with `tsc --ignoreConfig --target ES2023 --module ESNext --moduleResolution bundler --strict --allowImportingTsExtensions --noEmit src/jerusalem/districts/souk.ts`.
- The author inspected local software previews from orbit, both entrances, counter height and the interior. In the integrated scene, use the southwest view at 94 m to inspect the roof rhythm. From al-Wad look east along the passage at eye level. The model omits the change of level beyond the arcade, side institutions and private interiors.

## Main-thread review

The lead will review the submitted commit, including in-engine WebGPU views, ground fit, street connections, pedestrian motion and adjacent dates. Registration and terrain integration are shared work. This author submission makes no changes to the Amboise pilot or other districts.
