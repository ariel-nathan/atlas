## Claim

Closes #3

Author agent `sepulchre` submits [ATLAS-0002](https://github.com/ariel-nathan/atlas/issues/3) for the Church of the Holy Sepulchre, its forecourt, the Mosque of Omar and the Lutheran Church of the Redeemer in Jerusalem’s Christian Quarter. The [ledger assignment](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) covers 1 December 2026 through 31 December 2026, ending before 1 January 2027. The issue definition is in `docs/issues/ATLAS-0002.json`.

The [research brief](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-sepulchre/docs/research/jerusalem-sepulchre.md) is included at `docs/research/jerusalem-sepulchre.md`.

## Historical brief

- [Harvey’s 1935 plan, Cohen p. vi](https://api.pageplace.de/preview/DT0400.9780199719907_A23608689/preview-9780199719907_A23608689.pdf#page=7) places the Rotunda west of the choir. Its scale bar gives about 22 m between centres. The forecourt narrows by the projecting chapel. The model follows the plan’s longer paved outline, including the side strip, where the Patriarchate’s [Holy Courtyard, opening](https://en.jerusalem-patriarchate.info/the-holy-sepulchre/the-holy-courtyard/) describes an approximate square.
- [Balodimos, Lavvas and Georgopoulos, Figs. 3–4](https://www.cipaheritagedocumentation.org/wp-content/uploads/2018/11/Balodimos-e.a.-Wholly-documenting-holy-monuments.pdf#page=3) and [Arad’s 2012 view](https://commons.wikimedia.org/wiki/File:Church_of_the_Holy_Sepulchre_-_Ilan_Arad.jpg) inform the differing drum heights, the metal domes, the shallow red belfry roof and the stepped terraces. Heights are estimated relative to the court. A published 29 m cupola height lacks a precise datum for the exterior cross.
- [The Holy Door, first four paragraphs](https://en.jerusalem-patriarchate.info/the-holy-sepulchre/the-holy-door/) and [Wknight94’s 2010 view north](https://commons.wikimedia.org/wiki/File:Holy_Sepulchre_facade_from_parvis.jpg) guide the eleven entrance shafts, western recess, sealed eastern portal, upper windows and ladder. [أفكار 394, pp. 64–66](https://culture.gov.jo/ebv4.0/root_storage/ar/eb_list_page/afkar394.pdf#page=65) describes chapel steps and nearby trade. The shop bay is illustrative.
- [November 2026 Patriarchate account, opening and restoration passages](https://en.jerusalem-patriarchate.info/articles-speeches/87560/) places worship alongside ongoing work. I use the month shared by both dates printed in this source. Temporary works, interiors, attendance and day-by-day changes are outside this exterior reconstruction.

- [Al-Natshah, Taawon 2009, Figs. 2–3](https://ocjrp.taawon.org/sites/default/files/2025-11/masjed-omar.pdf#page=6) shows the elevated western gate of the Mosque of Omar. [The minaret photograph on p. 13](https://ocjrp.taawon.org/sites/default/files/2025-11/masjed-omar.pdf#page=8) establishes the square shaft and octagonal gallery. Taawon and WAFA differ on whether the minaret predates 1465 or dates to that year. The model treats it as fifteenth century. It places a roughly 15 m upper tower over a terrace of uncertain height.
- [Hoffmann, 1898, Fig. 13 and p. 80](https://upload.wikimedia.org/wikipedia/commons/5/52/Zeitschrift_des_Deutschen_Pal%C3%A4stina-Vereins_%28IA_zeitschriftdesde21deut%29.pdf#page=86) locates the Redeemer’s southwest tower, three apses and two entrances. The stone pyramid reaches about 45.5 m. [The parish guide, “Turm und Glocken”](https://www.evangelisch-in-jerusalem.org/de_de/erloeserkirche/) gives roughly 40 m at the upper gallery. Relative to the tower height, the photographs suggest slightly lower arches. The belfry is aligned to the wider aisle plan, several metres south of the mapped rectangle.

## Implementation and tests

`src/jerusalem/districts/sepulchre.ts` provides three original exterior meshes, evidence notes and three architectural observations. The brief identifies the plans, photographs, disputed dimensions and map versions. Geographic controls are © OpenStreetMap contributors via Mapcarta and OpenStreetMap, [ODbL 1.0](https://www.openstreetmap.org/copyright). No imported assets, shared code or new packages are present.

| Landmark | WGS 84 east, north | Vertices | Triangles | Peak above local grade |
| --- | --- | ---: | ---: | ---: |
| `holy-sepulchre` | 35.22974°, 31.77837° | 44,824 | 23,002 | 39.3 m |
| `mosque-of-omar` | 35.22965°, 31.77788° | 21,434 | 10,978 | 20.9 m |
| `lutheran-redeemer` | 35.23056°, 31.77789° | 44,474 | 22,365 | 46.7 m |

- `node --test tests/jerusalem-sepulchre.test.mjs` passed all seven tests. They check the three anchors and extents, both date boundaries including 30 November and 1 January, separation at ground level, roof profiles, through openings, door recesses, ladder, minaret, eight canopy corners and eleven steps. They also check triangle area, winding, finite data, repeatability and restoration of the incoming transform and material.
- `node --test tests/*.test.mjs` passed all 47 tests on Node 26.13.0.
- `tsc --ignoreConfig --strict --target ES2023 --module ESNext --moduleResolution bundler --allowImportingTsExtensions --noEmit --skipLibCheck src/jerusalem/districts/sepulchre.ts` passed.
- The three sets of typed arrays total 5,105,420 bytes. Across 50 fresh combined builds after five warmups, construction and packing took a median 5.6 ms on the author machine. This excludes rendering and integration.
- In separate software previews, the Holy Sepulchre’s paired domes and red roof read clearly from the south. A view from 1.8 m near the court steps shows the ladder, arches and grilles. The entrance ends in shadow about 1.65 m inside. Looking south from the doorway reveals the minaret beside a cypress. The northwestern Redeemer view shows the pale pointed tower and the dark ribbed dome. Street views resolve the rose window, paired timber doors and separate north porch.

## Main-thread review

The main thread owns review of this exact commit. All anchors fall in the assigned cell. The Redeemer’s eastern apse extends about 12 m over the editing line as part of the same building. Inspect the southwest lane, the mosque’s elevated sill, terrain contact and adjacent map buildings beyond the respective 42 m, 14 m and 22 m replacement radii. The standalone previews cannot verify these joins or runtime performance in the combined WebGPU scene. Further commits reopen review.
