## Claim

CORE-ALIGNMENT · [issue 35](https://github.com/ariel-nathan/atlas/issues/35) · authored by the alignment agent on `core/alignment`. This shared review tool checks public architecture in Jerusalem for December 2026. It adds no geographic claim or runtime behavior.

Closes #35

## Historical brief

[docs/research/core-alignment.md](https://github.com/ariel-nathan/atlas/blob/core/alignment/docs/research/core-alignment.md) records the control survey, feature versions and node indices, dated architectural evidence, attribution and measured discrepancies. The controls use © OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), from the [15 December 2026 Geofabrik extract](https://download.geofabrik.de/asia/israel-and-palestine/israel-and-palestine-261215.osm.pbf). Wikidata P625 labels provide a coarse CC0 cross-check. The compact map shares the OSM source.

## Implementation and tests

`tools/jerusalem-alignment.mjs` measures projected anchor offsets, actual mesh wall normals and facade distances, upper spans and map replacement effects. It uses no additional runtime packages. Unit tests cover all nine controls, displaced and rotated fixtures, holes, sloping faces, large neighboring blocks and overlapping secondary landmarks.

- `node --test tests/jerusalem-alignment.test.mjs` passed 11 tests.
- `node --test tests/*.test.mjs` passed 51 tests.
- `node tools/jerusalem-alignment.mjs --map --fine --json` and the coarser default ran in a temporary integration copy with nine district modules and the 66,303-building map. SHA-256 identifiers are in the brief.

The largest anchor offset was 5.88 m. Jaffa's adjoining walls and trees extend beyond its gate-line reference. The proposed clearance rule leaves two market overlaps near 35% and removes three footprints without sampled overlap. An enclosing mass at the Dormition tower deserves visual review. The tests use horizontal plan coverage and cannot establish visible collisions. This branch changes neither the renderer nor any district.

## Main-thread review

Please repeat the audit on the precise integrated revision and inspect the flagged locations in orbit and at street level. The documented run used in-progress district inputs. The lead retains responsibility for verification.
