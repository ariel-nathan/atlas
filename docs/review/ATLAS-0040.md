## Claim

The `cross` agent submits ATLAS-0040 on `history/jerusalem-cross` for [issue #120](https://github.com/ariel-nathan/atlas/issues/120). The [ledger](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) and [assignment](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-cross/docs/issues/ATLAS-0040.json) cover 35.2069° to 35.2100° E and 31.7700° to 31.7750° N from 1 December 2026 up to 1 January 2027, exclusive.

## Historical brief

[docs/research/jerusalem-cross.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-cross/docs/research/jerusalem-cross.md) gives the chronology, controls, conflicting dates, uncertainty and reuse terms. The [Georgian State Agency for Religious Issues, 11 December 2026, first paragraph](https://religion.gov.ge/en/siaxleebi/saqartvelos-delegaciam-jvris-monasteri-moiloca) places the monastery in the Valley of the Cross that month. The present view draws on evidence of different dates.

| Evidence | What to look for in `src/jerusalem/districts/cross.ts` |
| --- | --- |
| [IAA, site 48, pp. 1–3](https://www.antiquities.org.il/images/archinfo/031-060/048.pdf) and [Tchekhanovets, 2024, pp. 117–18](https://www.academia.edu/115335349/Blood_of_Martyrs_The_Mosaic_Floor_of_the_Monastery_of_the_Cross_in_Jerusalem_Revue_Biblique_131_1_2024_pp_115_130) support an eleventh-century Georgian rebuilding. | The central church gives the 1149, 1490 and present chapters a shared reference. Roof finishes are later. Both earlier chapter anchors lie within the present outline. |
| [Warren and Conder, 1884, p. 379, Deir es Salib](https://content.ecf.org.il/files/M00868_PEFSurveyOfWesternPalestineJerusalem1884English.pdf#page=405) describe the three apses, dome, seminary and prominent belfry. [BibleWalks, photographs (a)–(c)](https://www.biblewalks.com/monastery-of-the-cross/) locates the two entrances and describes the paired clocks. | Three east apses, a metal dome with raised seams, a vaulted southeast entrance and an open bell chamber above the west church door. The individual profiles, dial details and paving are inferred. |
| The [Patriarchate, section on the Catholicon](https://en.jerusalem-patriarchate.info/holy-shrines/the-holy-monastery-of-the-sacred-cross/) describes the subsidiary domes, five levels and gardens. School dates differ across its accounts. The [Greek chronology, p. 6](https://www.diakonima.gr/pdf.php?id=439087#page=6) gives 3 February 1855 for the formal opening. | Three smaller caps, taller nineteenth-century ranges and planted courts. The estimated heights and courtyard plan are illustrative. The school opening does not date every alteration. |

## Implementation and tests

- One native `MeshBuilder` exterior at `monastery-of-the-cross`, 35.2082523° E, 31.7720294° N, with three architectural observations in the current district interface. No added runtime dependency or external visual asset.
- The outline follows [way 20216954](https://www.openstreetmap.org/way/20216954), version 12 in the 15 December 2026 extract. Map data [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), adapted by the project from Geofabrik under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The [Copernicus DEM](https://doi.org/10.5270/ESA-c5d3d65) grid sets the platform near 749 m. The brief includes full attributions.
- `node --test tests/jerusalem-cross.test.mjs` passed all nine tests. They check the interval, survey version, positions, both medieval comparisons, all 16 footprint corners, path clearance, terrain, proportions, open sightlines, overview framing and mesh integrity.
- `tsc --ignoreConfig --noEmit --strict --target ES2023 --module ESNext --moduleResolution bundler --allowImportingTsExtensions --skipLibCheck src/jerusalem/districts/cross.ts` passed. The mesh contains 44,068 vertices and 21,388 triangles, for 2,019,376 bytes of vertex and index data. The isolated software views covered the roofscape, tower, gates, gardens and court.
- A separate check against the lead's registration code displaced only the generic building for way 20216954. The shared grade covered all model vertices. Keep both mapped three-metre paths, ways 88825675 and 1176522526. Conservative clearance tests allow at least 0.67 m and 1.26 m respectively. The original ground grid varies by about 6.7 m across the footprint. A common platform and short masonry skirt absorb the change.

## Main-thread review

The author checks above leave integrated WebGPU review and the ledger decision to the lead on the exact submitted commit. From the southwest, use 132 m range, −0.52 rad yaw, 0.53 rad pitch and 7.4 m target height. At eye level look west from local (31, 1.62, 18.75) m toward the vaulted east door. Check the path edges and ground blend, then compare the central church with 1149 and 1490. The medieval centres shift about 25 m and 10 m from this anchor. The earlier chapters, shared terrain and gazetteer are unchanged in this submission.

Closes #120
