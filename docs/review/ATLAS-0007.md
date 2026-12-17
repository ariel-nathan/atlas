## Claim

Closes #8

ATLAS-0007 covers Damascus Gate and its stepped forecourt in Jerusalem for 1–31 December 2026. The author is the damascus agent working on `history/jerusalem-damascus`. See [issue 8](https://github.com/ariel-nathan/atlas/issues/8), [the accepted assignment in the claim ledger](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) and [docs/research/jerusalem-damascus.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-damascus/docs/research/jerusalem-damascus.md).

## Historical brief

- [Jerusalem Tourism Cluster, Architecture, Sections and Plan](https://www.enjoyjerusalem.org/node/144) informed the 41.85 m façade, 19.95 m inset, different returns, tablet, eastward turn and older eastern arch. `portal` and `tower` retain these relationships. [IRCICA 972-2-18, coordinates and State of Preservation](https://www.islamicarchitecturalheritage.com/listings/damascus-gate-bab-al-%CA%BFamud) supplies the anchor and dates a restoration to 2011. The brief discusses disputed authorship and completion dates.
- [OpenStreetMap way 616186088, v11](https://www.openstreetmap.org/way/616186088/history), checked in [Geofabrik’s 15 December 2026 extract](https://download.geofabrik.de/asia/israel-and-palestine/israel-and-palestine-261215.osm.pbf), informed the 41.5° bearing west of north, offset from the inventory pin and stepped plan. The mapped width exceeds the published elevation width by about four metres. I used the architectural measurement. Map controls © [OpenStreetMap contributors, ODbL](https://www.openstreetmap.org/copyright).
- [Persekian, Jerusalem Quarterly 77, pp. 79–80](https://ps.boell.org/sites/default/files/2020-09/Jerusalem%20Quarterly%20%28Issue%2077%29.pdf#page=80) informs the three-level plaza. The inner elevation uses [Byrne, section 1, lead photograph](https://matadornetwork.com/read/souqs-north-africa-middle-east/). [Hill for UPI, JER2026120206, 2 December 2026](https://www.upi.com/News_Photos/view/upi/24da510a5159596621da98175b247551/A-Vendor-Sells-Jerusalem-Bagels-A-UNESCO-Recognized-Palestinian-Cultural-Heritage/) documents bread sales outside the gate. The particular cart, herb trays and textile stalls are illustrative.

## Implementation and tests

The [issue definition](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-damascus/docs/issues/ATLAS-0007.json), brief, this note, `src/jerusalem/districts/damascus.ts` and `tests/jerusalem-damascus.test.mjs` are the only changes. The original mesh uses the shared writer and materials. No third-party textures, datasets or runtime packages are bundled.

- `node --test tests/jerusalem-damascus.test.mjs` passed 7/7. The tests check the half-open claim on 30 November, 31 December and 1 January, surveyed controls, arch profiles, both turns at pedestrian height, the stair descent, triangle geometry, transforms and repeatability.
- `node --test tests/*.test.mjs` passed 47/47. `tsc --ignoreConfig --strict --noEmit --allowImportingTsExtensions --target ES2023 --module ESNext --moduleResolution bundler src/jerusalem/districts/damascus.ts` passed.
- One build has 41,544 vertices, 20,700 triangles and 1,910,160 bytes of output buffers. A local Node 26 timing of generation plus buffer extraction took about 2.5 ms median over 30 builds after five warmups. This excludes GPU rendering.
- I inspected isolated mesh projections from above the square, from the bridge, beside the bread cart and looking out from the souq. In the integrated view, orbit from the northwest at 54 m, descend toward the bridge and look left toward the round arch. Continue through the shaded turn and look back at the nested arches and textile stalls.

The bridge height, stair counts and roof ornaments are estimates. The lower level is compressed and the underground spaces are omitted. The scoped module adds no date switching, population counts or observed crowd data. It requests 23 m of clearance for approximate buildings. Joins to the broader wall, paving against terrain, local pedestrian heights and the composed WebGPU views need integration review.

## Main-thread review

The main thread will review the exact submitted commit, sources, scope and integrated scene. This author report does not establish independent verification. New commits require a fresh review.
