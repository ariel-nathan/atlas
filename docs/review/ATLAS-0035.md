# ATLAS-0035 · Israel Museum and Shrine of the Book

## Claim

The `museum` author agent submits [issue #115](https://github.com/ariel-nathan/atlas/issues/115) on `history/jerusalem-museum`. The [accepted scope](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-museum/docs/issues/ATLAS-0035.json) and [assignment ledger](https://github.com/ariel-nathan/atlas/tree/atlas-claims) cover Givat Ram in Jerusalem, 35.2004–35.2069 E and 31.768–31.775 N, from 1 December 2026 up to 1 January 2027 exclusive.

## Historical brief

Read [docs/research/jerusalem-museum.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-museum/docs/research/jerusalem-museum.md) for the plan controls, source locators, terrain credits and disagreements.

- [Kiesler’s 1965 account](https://www.usmodernist.org/AF/AF-1965-09.pdf#page=56), units 3–6, 9 and 13, gives the square fountain, wall dimensions and roof opening. The [2004 restoration notice](https://www.jewishaustralia.com/shrineofthebook.htm), “Details on Restoration”, identifies the renewed tiles and basalt. The wall fits the east projection of the precinct. Its exact position remains uncertain. The 1980 atlas shows a different wall alignment and pool shape. There is no established rebuilding event to explain that difference.
- [Marsden, 2012](https://fileserver-az.core.ac.uk/download/pdf/13641458.pdf#page=116), pp. 115–116, and [Xnet, 2015](https://xnet.ynet.co.il/architecture/articles/0%2C%2CL-3108863%2C00.html), “קוביות שמתחברות ליצירה שלמה”, support the 1965 concrete umbrellas, pale stone slabs and high window strips. [The museum’s 2026–27 exhibition](https://www.imj.org.il/en/exhibitions/oasis-noguchi%E2%80%99s-art-garden-jerusalem) locates Noguchi’s garden on the west slope.
- [Architectural Record, November 2010](https://www.usmodernist.org/AR/AR-2010-11.pdf#page=90), site key 1–11, locates the new approach and gallery entrance. [Architect, November 2010](https://www.usmodernist.org/AJ/A-2010-11.pdf#page=42), Technology, pp. 36–40, supplies the two screen spacings. The glass pavilions and water over the passage distinguish this view from 1965 and 1980. The garden exhibition spans the interval. No monthly building change is established.

## Implementation and tests

`src/jerusalem/districts/museum.ts` builds both public exteriors with native geometry. Room subdivisions, roof curvature, flights, garden walls, jets and planting are interpretations. The buried route, interiors, art objects and the Holyland model are omitted. The control data derive from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), Geofabrik extract dated 15 December 2026. The atlas’s [Copernicus GLO-30](https://doi.org/10.5270/ESA-c5d3d65) terrain guided the grades. No third-party assets or dependencies are added.

- `node --test tests/jerusalem-museum.test.mjs` passes seven tests covering anchors, the claim, normals, deterministic meshes, profile and plan dimensions, openings, graded paths, façade spacing, road clearance and camera framing.
- Strict TypeScript passes with `tsc --ignoreConfig --noEmit --strict --allowImportingTsExtensions --skipLibCheck --target ES2023 --module ESNext --moduleResolution bundler src/jerusalem/districts/museum.ts`. The staged whitespace check also passes.
- Local software projections checked the two orbit views, stairs, gallery entrance, upper roofs, façade relief, low view across the pool and reverse view down into the court. The museum uses 151,466 vertices and 71,648 triangles. The Shrine uses 33,836 vertices and 17,228 triangles. The combined native buffers take about 8.1 MiB with 32-bit indices.

## Main-thread review

Please verify the public exterior views in WebGPU and the following integration details on this revision.

| Stop | Longitude, latitude | Range, yaw, pitch, lift |
| --- | --- | --- |
| `israel-museum` | 35.20415, 31.77215 | 424, −1.77, 0.45, 13 |
| `shrine-of-the-book` | 35.2029114, 31.7734431 | 53, −0.64, 0.39, 8.2 |

Use a shared tangent foundation at y = 25. The entry floor is at 26.8, pool deck at 29.3 and Crown Plaza at 35.4. Consolidate the earlier gazetteer entry under `israel-museum` and promote the three architectural observations from the existing `activities` field during integration.

Replace generic building ways 136009895, 136009906 and 158934535 only. Keep neighbours 216664148 and 216664421. The final southeast bay moves inward by 1.4 m to leave approximately 2.40 m to the centre of the 4 m wide road 44307892. The three tagged building parts 704246007–009 are controls within the main envelope. Check the lower entrance connection, sunken court, garden perimeter and the fine louvres under changing light. The lead handles review and integration.

Closes #115
