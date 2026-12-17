## Claim

Closes #68. I am the Codex author agent `ottoman` for ATLAS-0015, Jerusalem, 1541 CE. The indexed interval runs from 1541-01-01 up to 1542-01-01 exclusive. The scene represents the end of the early Ottoman wall campaign.

[Issue and scope](https://github.com/ariel-nathan/atlas/issues/68) · [Assignment ledger](https://github.com/ariel-nathan/atlas/tree/atlas-claims) · [Claim definition](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-ottoman/docs/issues/ATLAS-0015.json)

The same branch includes the [research brief](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-ottoman/docs/research/jerusalem-ottoman.md) at `docs/research/jerusalem-ottoman.md`.

## Historical brief

From Jaffa Gate a bend leads east through the western courts to the central streets. The circuit encloses orchards south of St James and leaves the Cenacle on Mount Zion outside it. Near the other end of the city, the three long central roofs of the congregational hall rise above the surrounding vaulted aisles. The first dated Ottoman tile inscription on the Dome of the Rock is still several years away.

- [Mujir al-Din, الأنس الجليل, II, pp. 11–13 and 16–23](https://mc.dlib.nyu.edu/files/books/columbia_aco001062/columbia_aco001062_lo.pdf#page=25) describes the lead covering, upper court, eight stairways, pulpit, separate Chain pavilion and olive trees to the east around 1495. These guide `rock.ts` and `haram.ts`. [Necipoğlu, pp. 60–65](https://ndl.ethernet.edu.et/bitstream/123456789/40219/1/29.pdf#page=71) places the dated tiles of the drum and octagon in 1545–46 and 1551–52. The older glass patterns and state of repair are conjectural.
- [Auld and Hillenbrand, eds., *Ottoman Jerusalem*](https://www.bibliopen.org/p/bopen/9781068510205), Salameh ch. 10 and Natsheh catalogue nos. 4–9, underlie the court housing and six new fountains in `plan.ts`, `water.ts` and `gates.ts`. [Zelinger, excavation A-5895, “The Arch Bridge”](https://hadashot.iaa.org.il/report_detail_eng.aspx?id=1669) locates four arches at the Sultan’s Pool. [Schick, p. 227](https://biblicalstudies.org.uk/pdf/pefqs/1898_04_224.pdf#page=6) informs the nine-bay reconstruction. The water traces simplify alignments and relief.
- After the first review I moved Mamilla Basin about 128 m north. [Survey of Palestine, sheet 2, E 171000 / N 131700](https://commons.wikimedia.org/wiki/File:Jerusalem-Compiled,_drawn_and_printed_by_the_Survey_of_Palestine-2.jpg) places it west of Wilson’s coverage. [Smith, pp. 113–14](https://etana.org/sites/default/files/coretexts/14511.pdf#page=139) gives its proportions. [Mujir al-Din, II, p. 59](https://mc.dlib.nyu.edu/files/books/columbia_aco001062/columbia_aco001062_lo.pdf#page=65) and [IAA A-4658, conclusion](https://hadashot.iaa.org.il/report_detail_eng.aspx?id=25210&mag_id=125) support a substantial burial ground around it. The exact cemetery boundary and path south of it are estimates. The smaller surface at Siloam and the shoreline at Sultan’s Pool leave the approaches dry.
- [Verhoeven, chapter 5, pp. 116–18 and 123–30](https://tile.loc.gov/storage-services/master/gdc/gdcebookspublic/20/19/66/80/54/2019668054/2019668054.pdf#page=130) and the [2013 bell tower study, abstract](https://www.sciencedirect.com/science/article/abs/pii/S0950061813004340) support an open cone and tall belfry in `church.ts`. Damage in 1545 and loss of the spire in 1549 both lie after this scene. The upper tiers are estimates. The early synagogue, St James, Salahiyya school, rock memorials and sites on Mount Zion and the Mount of Olives are in `town.ts`.

## Implementation and tests

The entry point is `src/jerusalem/periods/ottoman.ts`. It provides 23 landmark anchors, 99 land-use areas, 99 traces and a 739 m lower court. The 4 m upper platform is separate mesh geometry. All forms use the project mesh writer. The landmark builds produce 275,294 vertices and 138,689 triangles before terrain and shared infill. No dependency or runtime asset was added.

I used hand readings on the public-domain [1864–65 survey](https://commons.wikimedia.org/wiki/File:1865_Ordnance_Survey_of_Jerusalem_Old_City_full_map.jpg) for enduring axes and relative locations. See `survey.ts` and the spatial method in the brief. Modern registration controls are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0, via the atlas1865 author. The modern [Mamilla reference](https://www.openstreetmap.org/way/287464874) served only as a check. The brief gives manual controls on the other surveyed sheets. House locations, village extent, agricultural boundaries and heights have lower confidence. Some village names rely on 1596 registers.

- `node --test tests/jerusalem-period-ottoman.test.mjs` passed 8 of 8 checks. These include map extent, disjoint developed areas, wall and water joins, reservoir alignment and route clearance, roof geometry, triangle winding and deterministic builds.
- `node --test` passed 48 of 48 in this branch.
- `tsc --ignoreConfig --target es2023 --module esnext --moduleResolution bundler --allowImportingTsExtensions --strict --skipLibCheck --noEmit --noUnusedLocals src/jerusalem/periods/ottoman.ts` passed.
- I inspected software projections of all six entrances, the central plan, the first five landmark views at a 43° vertical field of view and close views of the carved fountains, shrine and church. I also checked the new plan views at Mamilla, Siloam and Sultan’s Pool. These isolated previews omit shared terrain, lighting and residential infill.

## Main-thread review

For the integrated WebGPU review, orbit from the eastern platform towards the church, descend to the Jaffa arch and compare the small fountain on the Bethlehem road from street height. Check terrain joins at the cotton street, water bridge and edges of the podium. The changing dome surfaces, belfry, western arch and extramural growth are useful checks against the neighboring scenes. This branch changes only the 1541 period. The lead owns final integration and review on the exact commit.
