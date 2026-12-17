# Jerusalem public map data

[Download the adapted database](map.bin) and its [sources, counts and SHA-256 digests](map.json). The snapshot covers a 16 km square. It depicts approximate civilian architecture, streets and vegetation for a December 2026 simulation. It cannot establish live access, individual building heights, property lines or administrative boundaries.

## Credit and reuse

This adapted database is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Map data [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), processed by [Geofabrik GmbH](https://download.geofabrik.de/asia/israel-and-palestine/index.html). Source cutoff 15 December 2026 at 21:21:14 UTC. This adaptation selects, projects, clips and generalizes features, estimates dimensions and adds pedestrian connections inside public squares.

Height estimates adapted from [GHS-OBAT R2024A](https://data.jrc.ec.europa.eu/dataset/f41a22f1-5741-4c41-86eb-6384654f6927), Florio, Politis, Goch, Uhl, Melchiorri, Pesaresi and Kemper (2024), European Commission, Joint Research Centre. © European Union, 1995–2026. The catalogue lists the CSV distribution under ODbL 1.0. The [directory reuse notice](https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_OBAT_GLOBE_R2024A/copyright.txt) also names [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This extract uses local estimates blended with a building-type and area model. The underlying 100 m estimates refer to 2018. The table uses centroids from [Overture Maps 2024-07-22.0](https://docs.overturemaps.org/blog/2024/07/22/release-notes/), with inputs including OpenStreetMap, Esri Community Maps, Microsoft and Google Open Buildings.

Keep these credits and licence links with the data. Show the linked OpenStreetMap credit when displaying the map. See the [attribution guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) and [ODbL §§4.2–4.6](https://opendatacommons.org/licenses/odbl/1-0/). Offer the adapted database alongside a public work derived from it.

## Reading the extract

In an Atlas checkout with Node 26, export to a new file with `node tools/jerusalem_map_geojson.mjs jerusalem.geojson`. This works offline and refuses to overwrite a file. Coordinates are longitude then latitude. The GeoJSON collection embeds attribution and source metadata under `sourceSurvey`. Polygon rings close explicitly. Heights and widths are metres. The `inferred` field distinguishes simulated plaza links. The `heightSource` field distinguishes mapped heights, estimated levels, neighbourhood estimates and type-based defaults.

For the browser, import `loadPlan()` from `src/jerusalem/map.ts`. Supply an exact ArrayBuffer to `decodePlan` for offline use. `decodeSurvey` also returns per-building height codes and per-road flags. One source ID can occur in multiple records following clipping or subdivision. Positive IDs identify source ways, negative IDs identify relations. An inferred link uses the ID of its parent plaza. Individual trees carry no IDs.

## JLM1 layout

Multibyte numbers are little-endian. The first 16 bytes contain the ASCII signature `JLM1`, a uint32 CRC-32 of everything from byte offset 8 to the end, a uint32 UTF-8 JSON header length, and a uint32 byte count after the first 16 bytes. Read the header for layer counts, kinds, provenance and projection.

Buildings, roads and areas follow consecutively, then trees. Each non-tree record starts with a signed int32 source ID, uint8 kind index, uint8 flags, uint16 dimension in centimetres, uint16 point count and uint16 hole count. Kind indexes start at zero. The dimension gives height for buildings, width for lines and zero for areas.

| Layer | Flag meanings |
| --- | --- |
| Buildings | 0 typical height, 1 mapped height, 2 floor-count estimate, 3 neighbourhood estimate |
| Roads | 0 ordinary, 1 one way in point order, 2 inferred pedestrian link |
| Areas | 0 |

Each point list starts with two signed int32 coordinates in 5 cm units. Subsequent pairs are signed int16 deltas. An east delta of −32768 is an escape followed immediately by two absolute int32 coordinates. Each hole starts with a uint16 point count and uses an independent point list. Exterior rings have positive signed area in east/south coordinates. Holes have negative area. Polygon closure is implicit. Loop roads retain repeated endpoints. Each tree is a single absolute int32 pair.

Coordinates refer to the WGS84 ellipsoid at constant height 750 m. Project Earth-centred Cartesian coordinates onto the east and south tangent axes at 35.231° E, 31.777° N. Terrain height is independent. The 5 cm grid describes encoding precision. Source accuracy varies widely.

## Rebuilding the data

Use Python 3.12 with `osmium==4.4.0` and `shapely==2.2.0`. Put the PBF and both zipped CSV archives linked under `source.url` and `heightSource.files` in [map.json](map.json) into one directory with their original filenames. Run `python tools/jerusalem_map.py <directory> --out <new-directory>`. The importer checks the three SHA-256 digests and the OSM header date before writing. Geofabrik rotates its dated archives. The distributed database and GeoJSON exporter remain usable without the source files.

The method and limitations are documented in `docs/research/core-geodata.md` in the Atlas checkout.
