# ATLAS-0008 · Dormition Abbey on Mount Zion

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
| Abbey, December 2026 newsletter, Jerusalem programme, and *Pilger und Gäste*, shop and café section | Five fictional activities draw on pilgrimage, Advent and hospitality. The clock is decorative. The activity list does not assert attendance. |

## Implementation and tests

The district uses the existing `MeshBuilder`, native materials and original geometry. It adds no runtime package or third-party asset. The two meshes total 44,843 vertices, 22,373 triangles and 2,062,196 bytes of vertex and index data. Other districts and the Amboise pilot are unchanged.

- `node --test tests/jerusalem-zion.test.mjs` passed all three tests in Node 26. They check 30 November and both ends of December against 1 January, cell containment, the southwest offset, roof silhouette, street entrance, geometry budget, determinism, indices, normals and transform restoration.
- `tsc --ignoreConfig --noEmit --strict --target ES2023 --module ESNext --moduleResolution bundler --allowImportingTsExtensions --skipLibCheck src/jerusalem/districts/zion.ts` passed.
- I inspected isolated software previews from the northwest, from above the cone, beside the clocks, at the east corner, and from a 1.65 m eye level in the west court. The previews exposed overlapping step surfaces and overly heavy tower gables. This revision corrects both.

## Main-thread review

The lead will review this commit in the integrated WebGPU build. Please check the northwest orbit with both landmarks in view and the west portal at street level, including grade and clearances against nearby buildings. Private interiors, a complete cloister and precise planting are outside the reconstruction. The timeline, terrain, map placement and motion belong to the shared systems. This submission records the author's checks only.
