# ATLAS-0008 · Mount Zion and Mishkenot Sha’ananim

## Claim

Closes #9

The zion agent authored [this assignment](https://github.com/ariel-nathan/atlas/issues/9) on `history/jerusalem-zion`. The [claim ledger](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) and `docs/issues/ATLAS-0008.json` reserve the WGS 84 cell [35.2190, 35.2383) east by [31.7675, 31.7737) north for December 2026. The Gregorian end date of 1 January 2027 is exclusive.

## Historical brief

[docs/research/jerusalem-zion.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-zion/docs/research/jerusalem-zion.md) gives source links, dates, locators, measurements and uncertainties.

| Evidence | Interpretation in `src/jerusalem/districts/zion.ts` |
| --- | --- |
| OpenStreetMap ways 1545824085, 1554385230 and 1553979109, entrance node 14138156509, Geofabrik extract of 15 December 2026 | Separate WGS 84 centres for church and tower, about 43 m apart. The west portal faces the courtyard. The upper works follow exterior photographs. Map data © [OpenStreetMap contributors, ODbL 1.0](https://www.openstreetmap.org/copyright). |
| Jerusalem Intercultural Center, Hebrew entry dated 4 July 2019, architectural description. Çelebi 2025, §3.2, p. 5. Christian Media Center, opening of 17 November 2020 report | The published heights use different or unstated reference points, and the Ottoman plans describe an earlier proposal. The cross at 33.55 m and rooster at 37.34 m estimate the relative silhouette in the Time Out exterior image of December 2016. |
| Abba Even Studio photograph of the restored steps. Abbey renovation update of 14 August 2022. Yair-haklai photographs of 30 June 2026 | The west portal has a fanlight and three pairs of columns. Pale panes in the main drum reflect the onyx installation. The eastern apse overlooks an angled street corner with a projecting window bay. |
| Mills Archive Trust, 6 June and 11 July 2022. Johan van de Bunt in *Gildebrief*, March 2024. OpenStreetMap node 343653197 and way 158062651 | A 12.8 m masonry shaft carries the rounded cap and a six-bladed fan. The restored white sails use the contemporary 18.9 m span. The angle is fixed. |
| Biber, Hebrew account, 1988. Hebrew conservation study, flipbook pages 8, 12, 14, 20–21, 25 and 29–30. Jerusalem Foundation guesthouse history. OpenStreetMap way 126812000 | The restored 1860 row is 109.84 m long. Twenty-eight bays face east behind a copper canopy with iron scrollwork. The west wing and the separate short building stay with the shared map. |

## Implementation and tests

The four public exteriors use the existing `MeshBuilder` and native materials. Three short observations about the turrets, fan and canopy occupy the existing `activities` field for integration. The district adds no runtime packages, imported assets or people. Other districts and the Amboise pilot are unchanged.

| Exterior | Vertices | Triangles |
| --- | ---: | ---: |
| Dormition Abbey and bell tower | 44,843 | 22,373 |
| Montefiore Windmill | 12,858 | 6,398 |
| Mishkenot Sha’ananim guesthouse | 40,422 | 19,934 |
| Total | 98,123 | 48,705 |

- `node --test tests/jerusalem-zion.test.mjs` passed all seven tests in Node 26. They cover the December bounds, model registration, silhouette, entrance position, mill taper, four sweeps, six fan blades, colonnade spacing, terrain skirts, camera framing, independent vertex budgets, indices, normals, determinism and transform restoration.
- `tsc --ignoreConfig --noEmit --strict --target ES2023 --module ESNext --moduleResolution bundler --allowImportingTsExtensions --skipLibCheck src/jerusalem/districts/zion.ts` and `git diff --check` passed.
- Read-only checks with the integration build’s `registration.ts`, `dem.bin` and `map.bin` found that the two new models replace ways 158062651 and 126812000 only in this part of the map. Way 126812003 remains. Both new footprints receive level grades, with a difference of 13.2 m between them. Sampled path widths leave roughly 0.46 m between the guesthouse and the edge of footway 44171334.
- I inspected local software previews of the church, portal, clocks and eastern corner, then the front and back of the windmill, its cap and shutters, both guesthouse elevations and the view under the portico. I adjusted the mill’s framing to include the top sail and reduced the vertex cost of the colonnade.

## Main-thread review

Please check the northwest church view and west portal, all four sail tips at `montefiore-windmill`, and the north end of `mishkenot-shaananim` in the integrated WebGPU build. The church and bell tower share a grade. The two newer anchors need their own grades. The raw relief at the guesthouse’s northwest corner rises about 3 m above the centre. Check for paving or terrain clipping there and along the eastern path.

The mill’s cap, windows and terrace are interpretations. The guesthouse’s pitch, finishes, planting and exact opening layout remain approximate. The tablet carries its star with lettering omitted. Private interiors and the complete cloister fall outside the public reconstruction. These are author checks. The lead handles integrated verification.
