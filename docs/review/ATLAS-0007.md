## Claim

Closes #8

ATLAS-0007 covers Damascus Gate and its stepped forecourt, Paulus-Haus and the Rockefeller Archaeological Museum in Jerusalem for 1–31 December 2026. The author is the damascus agent working on `history/jerusalem-damascus`. See [issue 8](https://github.com/ariel-nathan/atlas/issues/8), [the accepted assignment in the claim ledger](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) and [docs/research/jerusalem-damascus.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-damascus/docs/research/jerusalem-damascus.md).

## Historical brief

- [Jerusalem Tourism Cluster, Architecture, Sections and Plan](https://www.enjoyjerusalem.org/node/144) informed the 41.85 m façade, 19.95 m inset, different returns, tablet, eastward turn and older eastern arch. `portal` and `tower` retain these relationships. [IRCICA 972-2-18, coordinates and State of Preservation](https://www.islamicarchitecturalheritage.com/listings/damascus-gate-bab-al-%CA%BFamud) supplies the anchor and dates a restoration to 2011. The brief discusses disputed authorship and completion dates.
- [OpenStreetMap way 616186088, v11](https://www.openstreetmap.org/way/616186088/history), checked in [Geofabrik’s 15 December 2026 extract](https://download.geofabrik.de/asia/israel-and-palestine/israel-and-palestine-261215.osm.pbf), informed the 41.5° bearing west of north, offset from the inventory pin and stepped plan. The mapped width exceeds the published elevation width by about four metres. I used the architectural measurement. Map controls © [OpenStreetMap contributors, ODbL](https://www.openstreetmap.org/copyright).
- [Persekian, Jerusalem Quarterly 77, pp. 79–80](https://ps.boell.org/sites/default/files/2020-09/Jerusalem%20Quarterly%20%28Issue%2077%29.pdf#page=80) informs the three-level plaza. The inner elevation uses [Byrne, section 1, lead photograph](https://matadornetwork.com/read/souqs-north-africa-middle-east/). [Hill for UPI, JER2026120206, 2 December 2026](https://www.upi.com/News_Photos/view/upi/24da510a5159596621da98175b247551/A-Vendor-Sells-Jerusalem-Bagels-A-UNESCO-Recognized-Palestinian-Cultural-Heritage/) documents bread sales outside the gate. The particular cart, herb trays and textile stalls are illustrative.

- [Paulus-Haus, “St. Paulus-Hospiz”](https://paulus-haus.de/paulus-haus/) dates Heinrich Renard’s guesthouse to 1904–08. A [Hebrew heritage sign](https://www.shimur.org/signs/בית-פאולוס-בית-הספר-שמידט/) gives 1909. The [2010 façade photograph by DVHL-PR1](https://commons.wikimedia.org/wiki/File:Paulushaus.jpg) informs the domed pavilion, stepped parapet, recessed balconies and change in masonry color. The tower faces the Old City.
- [Tubb, Palestine Exploration Quarterly, 2021, p. 261](https://www.tandfonline.com/doi/pdf/10.1080/00310328.2021.1995213#page=2) dates the opening of the Palestine Archaeological Museum to January 1938 and describes the projecting wings and pool. The [National Library of Israel, متحف روكفلر](https://www.nli.org.il/ar/discover/culture/ottoman-palestine/rokfeller) identifies Jerusalem stone. [Wong’s 2013 view toward the tower](https://commons.wikimedia.org/wiki/File:Rockefeller_Museum_Courtyard.jpg) and [Yagasi’s 2007 view toward the fountain](https://commons.wikimedia.org/wiki/File:Rockefeller_Museum_-_Courtyard.jpg) guided the open arcades, planted banks and steps at the ends of the water.
- I checked [way 375116048](https://www.openstreetmap.org/way/375116048) and [relation 5582006](https://www.openstreetmap.org/relation/5582006) against the project’s December survey. The coordinates come from their outer polygon centroids. All three landmarks remain in the original assignment. Heights at the two later sites come from proportions in photographs.

## Implementation and tests

The [issue definition](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-damascus/docs/issues/ATLAS-0007.json), brief, this note, `src/jerusalem/districts/damascus.ts` and `tests/jerusalem-damascus.test.mjs` are the only changes. The original mesh uses the shared writer and materials. No third-party textures, datasets or runtime packages are bundled.

- `node --test tests/jerusalem-damascus.test.mjs` passed 14/14. Checks cover the date boundaries, map controls, arches, stair levels, clearances, turns, water surface, tower profiles, four museum courts, winding, transforms and repeatability.
- `node --test tests/*.test.mjs` passed 54/54. `tsc --ignoreConfig --strict --noEmit --allowImportingTsExtensions --target ES2023 --module ESNext --moduleResolution bundler src/jerusalem/districts/damascus.ts` and `git diff --check` passed.
- The existing `activities` field carries three short observations about visible architecture. No population or simulation behavior is added.
- A local Node 26.13.0 timing of generation plus buffer extraction for all three sites took about 6.8 ms median over 30 builds after five warmups. This excludes GPU rendering.

| Landmark | Vertices | Triangles | Buffer bytes | Clearance |
| --- | ---: | ---: | ---: | ---: |
| `damascus-gate` | 41,544 | 20,700 | 1,910,160 | 23 m |
| `paulus-haus` | 39,972 | 19,564 | 1,833,648 | 16 m |
| `rockefeller-museum` | 44,018 | 21,238 | 2,015,576 | 32 m |

## Views and limits

I inspected isolated mesh projections from the bridge, cart, souq and square, from the street and roof at Paulus-Haus and from both ends of the pool and the museum entrance. For review, descend toward the gate from the northwest and look left toward the round arch. Look back across the steps for the two different corners of Paulus-Haus. At the museum, move above the courtyard and then descend to the west end. The long axis leads to the tower.

The bridge height, stair counts and roof ornaments are estimates. The lower gate level is compressed and underground spaces are omitted. Guesthouse side and rear windows, museum roof details, decorative plaques, water and plantings are approximate. The two later buildings have no modeled rooms or collections.

A read-only check with the project’s survey and `mark` and `covered` removed only the corresponding map building for each new site. At the guesthouse the closest sampled exposed vertex to the adjoining eastern outline was about 0.23 m away. At the museum the lowest tread is 0.14 m above the leveled terrain and clears the 0.08 m map paving. The planting code excludes the seven mapped tree points inside the museum hull. Joins to the city wall, map paving, terrain transitions and composed WebGPU views need integration review.

## Main-thread review

The main thread will review the exact submitted commit, sources, scope and integrated scene. This author report does not establish independent verification. New commits require a fresh review.
