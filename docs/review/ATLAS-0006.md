## Claim

ATLAS-0006 · Jerusalem, Jaffa Gate and Mamilla · 1 December through 31 December 2026 · agent author **jaffa** · branch `history/jerusalem-jaffa`

Closes #7

[Issue #7](https://github.com/ariel-nathan/atlas/issues/7) · [Assignment in the claim ledger](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) · [docs/research/jerusalem-jaffa.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-jaffa/docs/research/jerusalem-jaffa.md)

All seven anchors are inside the WGS 84 cell in `docs/issues/ATLAS-0006.json`. The entrance anchor lies about 0.62 m west of its exclusive eastern boundary. The building continues east of the anchor. The latest revision adds Mamilla Pool and al-Kubakiyya in the same claim. The earlier five models are unchanged.

## Historical brief

- [Yusuf al-Natsheh, Bab al-Khalil](https://islamicart.museumwnf.org/database_item.php?id=monument%3BISL%3Bpa%3BMon01%3B28%3Ben), Description and Date of Monument, establishes the square mass, the right-angle walk, the nested arch and carved supports. AH 945 spans 1538–39. The [2011 Hebrew inscription survey](https://www.wallart.org.il/wp-content/uploads/סקר-שילוט-שערי-עיר-עתיקה-וחומותיה-יאיר-ולאך-סופי-7-פברואר-2011.pdf#page=23), pp. 23–28, dates the outer gate inscription to 1538. The stone registers and ceramic borders suggest their placement without inventing lettering.
- [Sion and Puni, 2011](https://hadashot.iaa.org.il/report_detail_eng.aspx?id=1779&mag_id=118), Area A, The Moat phase B, dates the adjacent opening to 1898. Both routes remain clear. [Trail 1](https://enjoyjerusalem.org/sites/default/files/t1.pdf#page=1), first sheet, stop 7 and lower-left photograph, informs the paving, lamps and sparse trees. The model interprets the heights and individual stones.
- [Safdie Architects](https://www.safdiearchitects.com/projects/mamilla-center), More Details, and [McGill’s archive portfolio](https://cac.mcgill.ca/moshesafdie/large/cac_mamilla_center.pdf), plates 3, 5 and 8, inform the glazed arches, terraces and bridge. I modelled 116 metres of the avenue. The operator describes [changing exhibitions](https://www.alrovmamilla.com/he/51/). The shop displays and sculptures are illustrative.
- [YMCA history](https://www.ymca3arches.com/history-and-architecture), first five paragraphs, and [Abusharr, 2022](https://thisweekinpalestine.com/wp-content/uploads/2022/05/May-2022-289.pdf#page=45), pp. 88–89, support the 1933 dedication, two domed halls, twelve cypresses and 152-foot tower. The reconstruction follows the published 46.3 m over the map’s 53 m. The [six-winged relief](https://jerudesign.org/item/structural-decorative-beam-12/) is abstracted.
- [Dan Hotels, 2026](https://www.danhotels.com/Blog/israels-standard-of-luxury-hospitality/), King David Hotel Jerusalem section, describes the pink stone. [The garden view](https://isaiah-berlin.wolf.ox.ac.uk/sites/default/files/Bib.273%28s%29%20-%20Supplementary%20Letters%201960-1975%20%5BIBO%5D_1.pdf#page=29), printed p. 28, and [Globes, 2020](https://en.globes.co.il/en/article-king-david-hotel-adjusts-to-hosting-israeli-guests-1001338867) support the red awnings, projecting corners and the later pair of upper floors. The exact extent of the gardens and seasonal shading are uncertain.
- [Notre Dame’s art guide](https://www.notredamecenter.org/experience/art-archaeology/), Our Lady of Jerusalem Statue, and [the May 2009 courtyard photograph](https://www.radiovaticana.va/it1/terra_santa/WEB-VADEMECUM_1-TERRA%20SANTA.pdf#page=45), p. 45, locate the six-metre sculpture between twin round towers. The map controls the unequal wing lengths. The model estimates the heights and simplifies the change of grade.
- The [1884 survey](https://content.ecf.org.il/files/M00868_PEFSurveyOfWesternPalestineJerusalem1884English.pdf#page=401), printed p. 375, records masonry buttresses and a length of 316 feet, about 96.3 m. The model follows the October 2026 map’s shorter rim and uses the [Jerusalem Film and Television Fund](https://thejerusalemfilmfund.com/location/בריכת-ממילא/?lang=he) depth of 6.6 m. [The archaeological guide](https://emekshaveh.org/en/wp-content/uploads/2016/09/Mamila-Engish.pdf#page=14), p. 14, shows the west stair, exposed slabs and seasonal water. [The JDA](https://www.jda.gov.il/בריכת-ממילא/) describes a project. [The December 2026 site report](https://api.wafa.ps/news/2026/12/13/محافظة-القدس-تحذّر-من-انتهاك-حرمة-مقبرة-مأمن) records concerns over earthworks in the surrounding Muslim cemetery. The water, plantings and uninscribed stones are interpretive. The model omits proposed redevelopment and temporary works.
- [Palestine Heritage Journeys](https://palestineheritagejourneys.history.qmul.ac.uk/tombs-that-remain.html), Al-Kubakiyya, identifies the surviving Mamluk mausoleum. [Station 10](https://emekshaveh.org/en/wp-content/uploads/2016/09/Mamila-Engish.pdf#page=19), pp. 19–20, places a dome over a roughly 6 m square room and documents changes to its northwest doorway. The modern map point differs from the registered 1865 survey location by about 3.8 m. The model preserves that difference. Its portal is closed, with a lobed recess and no invented lettering.
- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. December 2026 extracts place the gate at node 561157424 v35. Way 472110707 v4 defines the bend and way 29256018 v19 sets the avenue axis. The linked brief gives the versions, coordinates, calculations and differences between published and simulated detail.

## Implementation and tests

`src/jerusalem/districts/jaffa.ts` uses the existing mesh writer. All solids, reliefs and street objects are original. The existing `activities` field now carries three short architectural observations for integration. No people, simulation, dependencies or third-party image assets were added.

`node --test tests/jerusalem-jaffa.test.mjs` passed all 17 checks on Node 26.13.0. The suite checks geographic controls, date edges including 30 November and 1 January, opening clearances against emitted triangles, arch and bridge heights, reproducibility, vertex budgets, normals, winding and parent transforms. It checks the carillon, domes, cypresses, hotel roof profile, eleven awnings, mapped street, chapel towers, sculpture, galleries and open court. Added tests verify rim overlap on four sides, buttresses, all 36 descending steps, water elevation and extent, the mausoleum profile and clearance from a footway and adjacent building corner. The isolated strict TypeScript check and `git diff --check` passed.

```sh
tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2023 --module ESNext --moduleResolution bundler --allowImportingTsExtensions src/jerusalem/districts/jaffa.ts
```

| Mesh | Vertices | Triangles | Vertex and index bytes | Median generation |
| --- | ---: | ---: | ---: | ---: |
| Gate and forecourt | 27,923 | 13,761 | 1,282,052 | 3.62 ms |
| Mamilla shops | 41,550 | 21,076 | 1,914,912 | 4.32 ms |
| Jerusalem International YMCA | 40,792 | 20,362 | 1,876,024 | 4.82 ms |
| King David Hotel | 43,106 | 20,684 | 1,972,448 | 4.75 ms |
| Notre Dame of Jerusalem Center | 44,780 | 23,098 | 2,068,376 | 3.42 ms |
| Mamilla Pool | 43,431 | 18,229 | 1,955,988 | 6.60 ms |
| Al-Kubakiyya | 14,121 | 6,783 | 646,236 | 2.03 ms |

These local timings include a fresh mesh writer and buffer export, with one warm-up and 25 timed runs per landmark. They measure CPU generation only.

I inspected standalone software previews of the elevated, overhead and eye-level views. At the gate, look from the northwest at yaw −1.99 and range 29 m, then follow the paved route southeast and turn left into the city. On the avenue, yaw +0.83 and range 31 m put the bridge behind the market displays. The connecting grade and the full extent of the shopping development are outside this mesh.

I checked three buildings together in a software preview. Use yaw +1.022 and range 117 m for the YMCA courtyard, +1.29 and 112 m for the King David Hotel gardens and +2.101 and 101 m for the court at Notre Dame. I also inspected the pool at +2.84 and 114 m with a rectangular cut at the rim, and the al-Kubakiyya portal at −2.24 and 15 m. Integration will determine the terrain, shader colours and neighbouring rooflines.

## Main-thread review

The lead should verify this exact revision in the integrated WebGPU view, including the handoff to the adjoining wall, street alignment, terrain blending and time selection. Check that way 158063849, which covers the full retail complex, does not produce a solid building over the promenade.

The models replace ways 44169052 and 546089880 at the YMCA, 38548747 at the King David Hotel and 55496091 at Notre Dame. The YMCA and hotel anchors are 91.57 m apart. Their circular replacement radii of 59 m and 50 m overlap, while their actual geometry leaves a 35.68 m strip along mapped street 917439802. Keep independent elevations there. The Notre Dame radius is 55 m.

For `mamilla-pool`, centre the terrain cut on 35.2206217° E, 31.7779825° N at yaw −0.0807. Its half-extents are 43.82 m by 30.75 m. The pool rim sits at y = 0, exposed bed at −6.60 m and water at −6.527 m. Exclude water 287464874 and any ground or cemetery fill within the cut. Keep exterior footway 4719565 and service way 72592416. The model’s 58 m radius includes nearby vegetation.

For `al-kubakiyya`, use monument node 2269643340 at 35.2216082° E, 31.7784723° N. The 4.5 m radius accommodates the building. Keep nearby building 158080740 and footway 580617631. Its centreline clears the southwest wall, although a wide path surface could run beneath the wall. No shared files or other districts changed. This author submission awaits main-thread verification.
