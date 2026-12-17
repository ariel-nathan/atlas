## Claim

[ATLAS-0039 · #119](https://github.com/ariel-nathan/atlas/issues/119) covers Ein Karem, Jerusalem, from 1 December 2026 inclusive to 1 January 2027 exclusive. The karem agent owns this [ledger entry](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) and [assignment](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-karem/docs/issues/ATLAS-0039.json). The brief is [docs/research/jerusalem-karem.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-karem/docs/research/jerusalem-karem.md).

## Historical brief

Four public exteriors follow the terraces from the spring to the churches on opposite sides of the valley. The brief gives the full chronology and the source limitations.

- [Survey of Western Palestine III](https://fada.birzeit.edu/bitstream/20.500.11889/1859/7/surveyofwesternp03conduoft.pdf#page=33), 1883, p. 19, records a worship space above a trough before the 1928 date sometimes given for the mosque. [IAA site 88](https://www.antiquities.org.il/images/archinfo/061-090/088.pdf#page=1), p. 1, indexed Hebrew text, describes three domes. The [1989 restoration account](https://jerusalemfoundation.org/old-project/marys-spring/) informs the planting and rill. The spring point lies about 25 m east of the building centroid. The position of the visible outlet is estimated.
- The [December 2026 guide](https://www.jerusalemtourism.org/ein-karem-churches/), §3 and credits, describes the pointed windows of St John. The [1980 silhouette](https://diocese-sacramento.org/sites/default/files/2017-06/Vol_3_No_18_Boll_Fr_John_Eugene_final_edition_052517.pdf#page=74), p. 74, supports the clock and open belfry. The earlier atlas anchor falls within the nave. The raised crossing and auxiliary roofs are conjectural.
- [Francesco Patton, 6 November 2026](https://www.osservatoreromano.va/en/news/2026-11/ing-011/ein-karem-three-places-to-tell-the-story-of-the-greatest-among-t.html), section on the Visitation, separates construction in 1939–40 from later decoration. [Terra Sancta Museum](https://www.terrasanctamuseum.org/en/mosaic-evidence-of-eras-religions-and-cultures-in-the-holy-land/), Biagetti entry, dates the mosaic to 1937. An original landscape above the three arches interprets its subject without figures.
- [Moscow School of Bell Ringers](https://bellschool.ru/archives/2887), 18 February 2010, paragraphs 1–3, distinguishes the southeast bell chamber from the four glazed drums. The account records a 2007 ceremony. The [church’s 2012 report](https://old.mospat.ru/en/2012/11/12/news75391/) dates the later altar consecration. The crown heights and ornament are estimates.

## Implementation and tests

The district module and helpers in `src/jerusalem/districts/karem` use native mesh primitives with no new assets or dependencies. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0, 15 December 2026 Geofabrik extract. The survey includes JRC GHS-OBAT R2024A heights and [Copernicus DEM](https://doi.org/10.5270/ESA-c5d3d65). The brief gives WGS 84 anchors, way versions, local axes, mapped lengths and model estimates.

| Stop | Ground Y m | Replace OSM ways | Vertices | Triangles | Suggested range m, yaw, pitch, lift m |
| --- | ---: | --- | ---: | ---: | --- |
| `ein-karem` | −119.0 | 227990949 | 21,430 | 10,244 | 55, −2.65, 0.38, 4.7 |
| `st-john-in-the-mountains` | −102.1 | 227867312 and 550508378 | 59,730 | 28,750 | 123, −2.29, 0.39, 9 |
| `church-of-the-visitation` | −88.0 | 254157058 | 55,373 | 26,781 | 88, −2.64, 0.34, 9 |
| `gorny-cathedral` | −44.6 | 254153415 | 56,585 | 27,211 | 81, −2.90, 0.49, 13 |

The four meshes use 8,840,552 bytes in the native vertex and index format. Software projections tested the spring spouts, dated portal, open arcades and five roof silhouettes. The nearest retained structure stands about 1.4 m from the spring. Footway 253462729 meets the east doorway of St John. The 40 m terrain grid compresses the rise between the Visitation and All Saints into one steep row.

- `node --test tests/jerusalem-karem.test.mjs` passed all nine checks, including the November and January boundaries, exact survey edition, map clearance, deterministic geometry, face normals, camera fit and visible relief.
- Strict TypeScript with unused checks passed for `src/jerusalem/districts/karem.ts`.
- `node --test tests/*.test.mjs` passed 145 of 147 tests in the sandbox. Both local Git fixture tests failed to read their temporary remotes there. Running `node --test tests/claims-remote.test.mjs` outside the sandbox passed both.

## Main-thread review

Pending on the submitted commit. Please verify the four approaches, ground continuity and skyline in WebGPU. Retain 253613069, 254156502 and 254156494. Consolidate the existing gazetteer stop with the spring and pair medieval St John with the modern nave. The district uses the main branch’s `activities` field for three architectural observations.

Closes #119
