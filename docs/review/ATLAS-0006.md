## Claim

ATLAS-0006 · Jerusalem, Jaffa Gate and Mamilla · 1 December through 31 December 2026 · agent author **jaffa** · branch `history/jerusalem-jaffa`

Closes #7

[Issue #7](https://github.com/ariel-nathan/atlas/issues/7) · [Assignment in the claim ledger](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) · [docs/research/jerusalem-jaffa.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-jaffa/docs/research/jerusalem-jaffa.md)

All five anchors are inside the WGS 84 cell in `docs/issues/ATLAS-0006.json`. The entrance anchor lies about 0.62 m west of its exclusive eastern boundary. The building continues east of the anchor. This revision extends the same claim west to the Jerusalem International YMCA, King David Hotel and Notre Dame of Jerusalem Center.

## Historical brief

- [Yusuf al-Natsheh, Bab al-Khalil](https://islamicart.museumwnf.org/database_item.php?id=monument%3BISL%3Bpa%3BMon01%3B28%3Ben), Description and Date of Monument, establishes the square mass, the right-angle walk, the nested arch and carved supports. AH 945 spans 1538–39. The [2011 Hebrew inscription survey](https://www.wallart.org.il/wp-content/uploads/סקר-שילוט-שערי-עיר-עתיקה-וחומותיה-יאיר-ולאך-סופי-7-פברואר-2011.pdf#page=23), pp. 23–28, dates the outer gate inscription to 1538. The stone registers and ceramic borders suggest their placement without inventing lettering.
- [Sion and Puni, 2011](https://hadashot.iaa.org.il/report_detail_eng.aspx?id=1779&mag_id=118), Area A, The Moat phase B, dates the adjacent opening to 1898. Both routes remain clear. [Trail 1](https://enjoyjerusalem.org/sites/default/files/t1.pdf#page=1), first sheet, stop 7 and lower-left photograph, informs the paving, lamps and sparse trees. The model interprets the heights and individual stones.
- [Safdie Architects](https://www.safdiearchitects.com/projects/mamilla-center), More Details, and [McGill’s archive portfolio](https://cac.mcgill.ca/moshesafdie/large/cac_mamilla_center.pdf), plates 3, 5 and 8, inform the glazed arches, terraces and bridge. I modelled 116 metres of the avenue. The operator describes [changing exhibitions](https://www.alrovmamilla.com/he/51/). The shop displays and sculptures are illustrative.
- [YMCA history](https://www.ymca3arches.com/history-and-architecture), first five paragraphs, and [Abusharr, 2022](https://thisweekinpalestine.com/wp-content/uploads/2022/05/May-2022-289.pdf#page=45), pp. 88–89, support the 1933 dedication, two domed halls, twelve cypresses and 152-foot tower. The reconstruction follows the published 46.3 m over the map’s 53 m. The [six-winged relief](https://jerudesign.org/item/structural-decorative-beam-12/) is abstracted.
- [Dan Hotels, 2026](https://www.danhotels.com/Blog/israels-standard-of-luxury-hospitality/), King David Hotel Jerusalem section, describes the pink stone. [The garden view](https://isaiah-berlin.wolf.ox.ac.uk/sites/default/files/Bib.273%28s%29%20-%20Supplementary%20Letters%201960-1975%20%5BIBO%5D_1.pdf#page=29), printed p. 28, and [Globes, 2020](https://en.globes.co.il/en/article-king-david-hotel-adjusts-to-hosting-israeli-guests-1001338867) support the red awnings, projecting corners and the later pair of upper floors. The exact extent of the gardens and seasonal shading are uncertain.
- [Notre Dame’s art guide](https://www.notredamecenter.org/experience/art-archaeology/), Our Lady of Jerusalem Statue, and [the May 2009 courtyard photograph](https://www.radiovaticana.va/it1/terra_santa/WEB-VADEMECUM_1-TERRA%20SANTA.pdf#page=45), p. 45, locate the six-metre sculpture between twin round towers. The map controls the unequal wing lengths. The model estimates the heights and simplifies the change of grade.
- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The December 2026 extract places the gate at node 561157424 v35. Way 472110707 v4 defines the bend and way 29256018 v19 sets the avenue axis. The linked brief gives the versions, coordinates, calculations and differences between published and simulated detail.

## Implementation and tests

`src/jerusalem/districts/jaffa.ts` uses the existing mesh writer. All solids, reliefs and street objects are original. The existing `activities` field now carries three short architectural observations for integration. No people, simulation, dependencies or third-party image assets were added.

`node --test tests/jerusalem-jaffa.test.mjs` passed all 12 checks on Node 26.13.0. The suite checks geographic controls, date edges including 30 November and 1 January, opening clearances against emitted triangles, arch and bridge heights, reproducibility, vertex budgets, normals, winding and parent transforms. It checks the carillon, two domes, cypresses, hotel roof profile, eleven awnings, mapped street, chapel towers, sculpture, galleries and open court. The isolated strict TypeScript check and `git diff --check` passed.

```sh
tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2023 --module ESNext --moduleResolution bundler --allowImportingTsExtensions src/jerusalem/districts/jaffa.ts
```

| Mesh | Vertices | Triangles | Vertex and index bytes | Median generation |
| --- | ---: | ---: | ---: | ---: |
| Gate and forecourt | 27,923 | 13,761 | 1,282,052 | 1.47 ms |
| Mamilla shops | 41,550 | 21,076 | 1,914,912 | 1.92 ms |
| Jerusalem International YMCA | 40,792 | 20,362 | 1,876,024 | 2.11 ms |
| King David Hotel | 43,106 | 20,684 | 1,972,448 | 2.25 ms |
| Notre Dame of Jerusalem Center | 44,780 | 23,098 | 2,068,376 | 2.86 ms |

These local timings include a fresh mesh writer and buffer export, with one warm-up and 25 timed runs per landmark. They measure CPU generation only.

I inspected standalone software previews of the elevated, overhead and eye-level views. At the gate, look from the northwest at yaw −1.99 and range 29 m, then follow the paved route southeast and turn left into the city. On the avenue, yaw +0.83 and range 31 m put the bridge behind the market displays. The connecting grade and the full extent of the shopping development are outside this mesh.

I checked the three new buildings together in a software preview. Use yaw +1.022 and range 117 m for the YMCA courtyard, +1.29 and 112 m for the King David Hotel gardens and +2.101 and 101 m for the court at Notre Dame. The preview assumes flat grade. Integration will determine the terrain, shader colours and neighbouring rooflines.

## Main-thread review

The lead should verify this exact revision in the integrated WebGPU view, including the handoff to the adjoining wall, street alignment, terrain blending and time selection. Check that way 158063849, which covers the full retail complex, does not produce a solid building over the promenade.

The new models replace ways 44169052 and 546089880 at the YMCA, 38548747 at the King David Hotel and 55496091 at Notre Dame. The YMCA and hotel anchors are 91.57 m apart. Their circular replacement radii of 59 m and 50 m overlap, while their actual geometry leaves a 35.68 m strip along mapped street 917439802. Keep independent elevations there. The Notre Dame radius is 55 m. No shared files or other districts changed. This author submission awaits main-thread verification.
