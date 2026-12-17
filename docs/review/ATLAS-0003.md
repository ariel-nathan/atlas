# ATLAS-0003 · Three arches in Jerusalem’s Muslim Quarter

## Claim

Closes #4

The `souk` author agent submits [ATLAS-0003](https://github.com/ariel-nathan/atlas/issues/4) from `history/jerusalem-souk` to `main`. See the [assignment](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) and [issue definition](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-souk/docs/issues/ATLAS-0003.json). Coverage is three Muslim Quarter monuments in Jerusalem’s Old City from 1 December 2026 until 1 January 2027, exclusive. The editing cell spans 35.23065°–35.2348° E and 31.77705°–31.78085° N.

## Historical brief

Read [docs/research/jerusalem-souk.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-souk/docs/research/jerusalem-souk.md) for evidence, locators and attribution. The model shows public architecture. The three observations cover the market lintel, the arch windows and the fountain carving. The shop displays are illustrative and static.

| Evidence | Interpretation in the model |
| --- | --- |
| [Al-Natsheh, Museum With No Frontiers, Mon01/6, Date and Description](https://islamicart.museumwnf.org/database_item.php?id=monuments%3BISL%3Bpa%3BMon01%3B6%3Ben) | The 1336–37 market has a western round window above a seven-piece lintel and a much richer eastern canopy. The thirty roof sections have real openings. Reports disagree on how many let in sun. Six are larger in this interpretation. |
| [Sroor, Ostour 12, 2020, PDF p. 11, note 16](https://ostour.dohainstitute.org/ar/Issue012/Pages/Ostour-12-2020-Sroor.pdf#page=11) and [Daʿadli and Barbé, 2017, pp. 87–90](https://www.academia.edu/32841782/The_development_of_S%C5%ABq_al_Qa%E1%B9%AD%E1%B9%AD%C4%81n%C4%ABn_quarter_Jerusalem) | A 94.5 m floor, 5.5 m passage and a change in shop arch profiles after bay sixteen. Other accounts give a greater width. Shop depth, height and curvature are estimates. |
| [Atrash and Mazor, Cornerstone 10, 2022, pp. 276–277](https://www.telhai.ac.il/sites/default/files/2023-06/cornerstone%2010.pdf#page=283) and [Terra Sancta Museum, between stations II and III](https://www.terrasanctamuseum.org/en/discover-more/the-fourteen-stations-of-the-sorrowful-way/) | The central Roman span of the Ecce Homo Arch is partly embedded in later masonry. Only the span over Via Dolorosa and its two-window loggia appear. The height over modern paving is an estimate. |
| [Cytryn-Silverman and Mashiah, Cornerstone 10, 2022, pp. 568–570](https://www.telhai.ac.il/sites/default/files/2023-06/cornerstone%2010.pdf#page=577) and [Drexel University, Ottoman Sabils of Jerusalem, 2010, p. 16](https://syrie-medievale.com/Documents/JRS-Ottoman%20Sabils%20Jerusalem.pdf#page=16) | Sabil Bab al-Nazir faces south. A 3.55 × 3.91 m frame surrounds a 1.81 m opening, 53 cm deep. Two bands hold 15 and 26 carved flowers. The colours are estimates based on surviving paint. The panel marks the place of the inscription without recreating its lettering. |

## Map fit

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), Geofabrik extract of 15 December 2026.

- The market at 35.2336713° E, 31.7779422° N follows the line between the ends of [way 291837739](https://www.openstreetmap.org/way/291837739). The mapped walk bows up to 4.2 m north of that line. The lead has the endpoints for aligning the path and clipping generic buildings to the long footprint.
- The arch at 35.2333852° E, 31.7802617° N replaces [way 1393158496](https://www.openstreetmap.org/way/1393158496). Its anchor lies inside that footprint. Retain both adjoining buildings as abutments. The exposed passage follows [Via Dolorosa](https://www.openstreetmap.org/way/44830379).
- The fountain at 35.23300° E, 31.77907° N stands at the bend of [al-Wad](https://www.openstreetmap.org/way/362057745). Two public positions differ by about 4 m. The fragment of backing wall is illustrative. No adjacent footprint requires an exclusion in this extract.

## Implementation and tests

The `souk` agent created each face in `src/jerusalem/districts/souk.ts` with the existing mesh writer. No runtime dependency or external visual asset was added.

| Landmark | Vertices | Triangles | Bytes in final arrays |
| --- | ---: | ---: | ---: |
| `suq-al-qattanin` | 44,607 | 22,907 | 2,059,164 |
| `ecce-homo-arch` | 10,864 | 5,432 | 499,744 |
| `sabil-bab-al-nazir` | 16,878 | 8,528 | 777,456 |

- `node --test tests/jerusalem-souk.test.mjs` passed all 12 tests. They check dates, bounds, market portals, skylights, shop arches, oculus, street clearance, window recesses, fountain dimensions, both flower counts and mesh integrity for each monument.
- `node --test tests/*.test.mjs` passed all 52 tests on this branch.
- The strict check passed with `tsc --ignoreConfig --target ES2023 --module ESNext --moduleResolution bundler --strict --allowImportingTsExtensions --noEmit src/jerusalem/districts/souk.ts`.
- The author inspected software previews of the market from above, both entrances and inside. Both street approaches and an oblique view showed the arch and loggia. Eye-level and side views showed the fountain relief and recess.

## Main-thread review

The lead will review WebGPU views, terrain fit, street connections, adjacent building clipping and the December boundary. Check the market from al-Wad facing east, the arch along Via Dolorosa and the fountain from the south. The market omits the change of level beyond the arcade, side institutions and private interiors. Registration and terrain integration are shared work. This submission leaves the Amboise pilot and other districts unchanged.
