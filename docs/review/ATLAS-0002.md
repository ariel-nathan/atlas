## Claim

Closes #3

Author agent `sepulchre` submits [ATLAS-0002](https://github.com/ariel-nathan/atlas/issues/3) for the Church of the Holy Sepulchre, its court and the adjoining lane in Jerusalem’s Christian Quarter. The [ledger assignment](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) covers 1 December 2026 through 31 December 2026, ending before 1 January 2027. The issue definition is in `docs/issues/ATLAS-0002.json`.

The [research brief](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-sepulchre/docs/research/jerusalem-sepulchre.md) is included at `docs/research/jerusalem-sepulchre.md`.

## Historical brief

- [Harvey’s 1935 plan, Cohen p. vi](https://api.pageplace.de/preview/DT0400.9780199719907_A23608689/preview-9780199719907_A23608689.pdf#page=7) places the Rotunda west of the choir. Its scale bar gives about 22 m between centres. The forecourt narrows by the projecting chapel. The model follows the plan’s longer paved outline, including the side strip, where the Patriarchate’s [Holy Courtyard, opening](https://en.jerusalem-patriarchate.info/the-holy-sepulchre/the-holy-courtyard/) describes an approximate square.
- [Balodimos, Lavvas and Georgopoulos, Figs. 3–4](https://www.cipaheritagedocumentation.org/wp-content/uploads/2018/11/Balodimos-e.a.-Wholly-documenting-holy-monuments.pdf#page=3) and [Arad’s 2012 view](https://commons.wikimedia.org/wiki/File:Church_of_the_Holy_Sepulchre_-_Ilan_Arad.jpg) inform the differing drum heights, the metal domes, the shallow red belfry roof and the stepped terraces. Heights are estimated relative to the court. A published 29 m cupola height lacks a precise datum for the exterior cross.
- [The Holy Door, first four paragraphs](https://en.jerusalem-patriarchate.info/the-holy-sepulchre/the-holy-door/) and [Wknight94’s 2010 view north](https://commons.wikimedia.org/wiki/File:Holy_Sepulchre_facade_from_parvis.jpg) guide the eleven entrance shafts, western recess, sealed eastern portal, upper windows and ladder. [أفكار 394, pp. 64–66](https://culture.gov.jo/ebv4.0/root_storage/ar/eb_list_page/afkar394.pdf#page=65) describes chapel steps and nearby trade. The shop bay and daily activities are illustrative.
- [November 2026 Patriarchate account, opening and restoration passages](https://en.jerusalem-patriarchate.info/articles-speeches/87560/) places worship alongside ongoing work. I use the month shared by both dates printed in this source. Temporary works, interiors, attendance and day-by-day changes are outside this exterior reconstruction.

## Implementation and tests

`src/jerusalem/districts/sepulchre.ts` builds the landmark in metres and supplies a public evidence note and five civilian activities. WGS 84 registration uses the Stone of Unction at 35.22974° E, 31.77837° N, checked against the nearby tomb. Geographic controls are © OpenStreetMap contributors via Mapcarta, [ODbL 1.0](https://www.openstreetmap.org/copyright). The brief lists the record IDs, image credits and estimates. The geometry is original. There are no imported assets or additional dependencies.

- `node --test tests/jerusalem-sepulchre.test.mjs` passed all four tests. They check each vertex against the assignment, both date boundaries including 30 November and 1 January, dome and belfry sections, bell openings, the unequal door recesses, ladder and court. They also check triangle area, winding, finite data, repeatability and restoration of the incoming transform and material.
- `node --test tests/*.test.mjs` passed all 44 tests on Node 26.13.0.
- `tsc --ignoreConfig --strict --target ES2023 --module ESNext --moduleResolution bundler --allowImportingTsExtensions --noEmit --skipLibCheck src/jerusalem/districts/sepulchre.ts` passed.
- At 44,824 vertices and 23,002 triangles, the final typed arrays use 2,068,984 bytes. Across 50 fresh builds after five warmups, construction and packing took a median 3.3 ms on the author machine. This excludes rendering and integration.
- In a local software preview from 106 m to the south-southeast, the broad western dome and the narrower choir dome rise above the tower. A second view from about 1.8 m high near the southern steps shows the ladder, arches and chapel grilles. The visible portal ends in shadow about 1.65 m inside. No other site, shared file or rendering path changes here.

## Main-thread review

The main thread owns review of this exact commit and the integration check. Please inspect terrain contact, the southwest approach and adjacent blocks beyond the 42 m replacement radius in the combined WebGPU scene. The standalone preview cannot verify those joins, simulated routes or runtime frame rate. Further commits reopen review.
