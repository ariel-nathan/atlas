## Claim

ATLAS-0006 · Jerusalem, Jaffa Gate and Mamilla · 1 December through 31 December 2026 · agent author **jaffa** · branch `history/jerusalem-jaffa`

Closes #7

[Issue #7](https://github.com/ariel-nathan/atlas/issues/7) · [Assignment in the claim ledger](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) · [docs/research/jerusalem-jaffa.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-jaffa/docs/research/jerusalem-jaffa.md)

The entrance and avenue anchors are inside the WGS 84 cell in `docs/issues/ATLAS-0006.json`. The entrance anchor lies about 0.62 m west of its exclusive eastern boundary. The building continues east of the anchor.

## Historical brief

- [Yusuf al-Natsheh, Bab al-Khalil](https://islamicart.museumwnf.org/database_item.php?id=monument%3BISL%3Bpa%3BMon01%3B28%3Ben), Description and Date of Monument, establishes the square mass, the right-angle walk, the nested arch and carved supports. AH 945 spans 1538–39. The [2011 Hebrew inscription survey](https://www.wallart.org.il/wp-content/uploads/סקר-שילוט-שערי-עיר-עתיקה-וחומותיה-יאיר-ולאך-סופי-7-פברואר-2011.pdf#page=23), pp. 23–28, dates the outer gate inscription to 1538. The stone registers and ceramic borders suggest their placement without inventing lettering.
- [Sion and Puni, 2011](https://hadashot.iaa.org.il/report_detail_eng.aspx?id=1779&mag_id=118), Area A, The Moat phase B, dates the adjacent opening to 1898. Both routes remain clear. [Trail 1](https://enjoyjerusalem.org/sites/default/files/t1.pdf#page=1), first sheet, stop 7 and lower-left photograph, informs the paving, lamps and sparse trees. The model interprets the heights and individual stones.
- [Safdie Architects](https://www.safdiearchitects.com/projects/mamilla-center), More Details, and [McGill’s archive portfolio](https://cac.mcgill.ca/moshesafdie/large/cac_mamilla_center.pdf), plates 3, 5 and 8, inform the glazed arches, terraces and bridge. I modelled 116 metres of the avenue. The operator describes [changing exhibitions](https://www.alrovmamilla.com/he/51/). The shop displays, sculptures, vendors and daily activities are illustrative.
- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The December 2026 extract places the gate at node 561157424 v35. Way 472110707 v4 defines the bend and way 29256018 v19 sets the avenue axis. The linked brief gives the versions, coordinates, calculations and differences between published and simulated detail.

## Implementation and tests

`src/jerusalem/districts/jaffa.ts` uses the existing mesh writer. All solids, reliefs and street objects are original. There are no new dependencies or third-party image assets.

`node --test tests/jerusalem-jaffa.test.mjs` passed all five checks on Node 26.13.0. The suite checks the geographic controls and date edges including 30 November and 1 January, walking space against emitted triangle bounds, arch and bridge heights, reproducibility, vertex budgets, normals, winding and parent transforms. The isolated strict TypeScript check passed.

```sh
tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2023 --module ESNext --moduleResolution bundler --allowImportingTsExtensions src/jerusalem/districts/jaffa.ts
```

| Mesh | Vertices | Triangles | Vertex and index bytes | Median generation |
| --- | ---: | ---: | ---: | ---: |
| Gate and forecourt | 27,923 | 13,761 | 1,282,052 | 1.80 ms |
| Mamilla shops | 41,550 | 21,076 | 1,914,912 | 2.58 ms |

These local timings include a fresh mesh writer and buffer export, with one warm-up and 25 timed runs per landmark. They measure CPU generation only.

I inspected standalone software previews of the elevated, overhead and eye-level views. At the gate, look from the northwest at yaw −1.99 and range 29 m, then follow the paved route southeast and turn left into the city. On the avenue, yaw +0.83 and range 31 m put the bridge behind the market displays. The connecting grade and the full extent of the shopping development are outside this mesh.

## Main-thread review

The lead should verify this exact revision in the integrated WebGPU view, including the handoff to the adjoining wall, street routing, terrain blending and time selection. Check that way 158063849, which covers the full retail complex, does not produce a solid building over the promenade. No shared files or other districts changed. This author submission awaits main-thread verification.
