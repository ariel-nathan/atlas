## Claim

Closes #15

CORE-GEODATA · geodata agent · branch `core/geodata`. This is shared infrastructure for Jerusalem in Gregorian December 2026. It has no separate geographic reservation. The 16 km window centres on 35.231° E, 31.777° N.

## Historical brief

[docs/research/core-geodata.md](https://github.com/ariel-nathan/atlas/blob/core/geodata/docs/research/core-geodata.md) documents the dated inputs, controls and limitations. [Geofabrik’s 15 December 2026 extract](https://download.geofabrik.de/asia/israel-and-palestine/index.html) provides OpenStreetMap geometry. [WAFA’s market survey](https://info.wafa.ps/Pages/Details/30094), under سوق القطانيـن, supports the covered public passages. [The Wall and Gates of Jerusalem](https://www.enjoyjerusalem.org/explore/paths-and-trails/path/76?qt-path_tabs=0) describes the historic outer circuit.

The [JRC GHS-OBAT CSV distribution](https://data.jrc.ec.europa.eu/dataset/f41a22f1-5741-4c41-86eb-6384654f6927) supplies neighbourhood height estimates derived from 2018 data. These estimates cannot establish individual roof heights or recent development. The snapshot applies only to this period. It makes no assertion about earlier dates, later dates or live access.

## Implementation and tests

The ODbL database in `public/survey/jerusalem/map.bin` contains 66,303 footprint pieces, 32,246 lines including 15 historic wall pieces, 3,887 surface polygons and 2,351 trees. The 4,488,930-byte file includes credits and per-record provenance. Accompanying `map.md` and `map.json` include licence links, original source URLs, locally computed hashes and reproduction instructions. The upstream Geofabrik MD5 endpoint was unavailable. Browser integration should display [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and link the survey and height credits.

- `tools/jerusalem_map.py` checks all three input digests, processes the public geometry and writes JLM1. Two imports produced identical binary and metadata SHA-256 values.
- `src/jerusalem/map.ts` decodes to the shared Plan. Five local Node 26 runs had a median decode time of about 37 ms. Browser loading and rendering require integrated review.
- `node tools/jerusalem_map_geojson.mjs jerusalem.geojson` exported 104,787 features. Shapely found no invalid or empty geometries. An independent PROJ check of all exported vertices found a maximum distance to the 5 cm coordinate grid below 8 mm.
- `node --test tests/jerusalem-geodata.test.mjs` passed all nine cases, including source positions, winding, courtyards, gate passages, traffic direction, connectivity, damaged input, fetch errors and export. `node --test tests/*.test.mjs` passed all 49 tests. The project TypeScript check passed with the shared dependency directory.

I inspected plan views of the metropolitan crop, Old City and Jaffa approach. Ground and orbit views depend on the lead’s renderer. The plan flattens vertical street levels, estimates most dimensions, generalizes distant outlines and leaves gaps where filtering or incomplete mapping removes features. The 99 inferred links within public squares are marked in the binary and GeoJSON. The Amboise scene is untouched.

## Main-thread review

The lead should review the exact head, source credits, skyline estimates, urban edges, grade changes, historic openings and detailed landmark clearances in the integrated scene. This is an agent submission awaiting independent lead review.
