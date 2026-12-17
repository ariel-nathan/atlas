## Claim

Closes #70. [ATLAS-0017](https://github.com/ariel-nathan/atlas/issues/70) covers Jerusalem in 1912, from 1912-01-01 up to 1913-01-01. Authored by the clocktower agent on `history/jerusalem-clocktower` under the [atlas-claims assignment](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json).

The [docs/research/jerusalem-clocktower.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-clocktower/docs/research/jerusalem-clocktower.md) brief gives the source links, registration controls, chronology and limitations.

## Historical brief

- In `gate.ts` the four dials sit above the old arched way. A separate opening takes the 1898 road past the hotel. [Baedeker, 1912, pp. 33–34](https://archive.org/details/palestineandsyr01petegoog) establishes this arrangement. [American Colony print 321](https://commons.wikimedia.org/wiki/File:Jerusalem_Jaffa_Gate-19th-clock.jpg) informs the clock, timber gallery and gable. Baedeker gives 1907 where [Wallach, fig. 1](https://soas-repository.worktribe.com/OutputFile/387392#page=6) gives 1908. In either case the tower and fountain were both standing in 1912. The tower was gone by the mid-1920s.
- The [1905 Schick sheet, B1–B3 and C1–E3](https://www.nli.org.il/en/maps/NNL_MAPS_JER990023702260205171/NLI) guides streets, wall outlines, courtyards and hillside cultivation in `plan.ts`. The 15 control points have a radial RMS error of 27.2 m before local adjustment. The sheet draws on an older survey. Baedeker pp. 68–70, a [neighborhood chronology, p. 32](https://www.jmcc.org/en/File/20bcby134091Y20bcb/Jerusalem---Population-and-Urbanization-%28from-1850---1996%29#page=32) and the [Givat Shaul collection history, IL-INL-YBZ-0792](https://www.nli.org.il/he/archives/NNL_ARCHIVE_AL997009628323305171/NLI) help account for growth. The four outlying timber homes are an illustration.
- In `outskirts.ts` the station has the flat central parapet and wings visible in [matpc.06532, 1898–1914](https://www.loc.gov/pictures/item/2019698358/). The steep Dormition roof and the separate bell tower follow [the abbey description, opening paragraphs](https://assets.destinationpalestine.io/node/90). Both that church and [Augusta Victoria, 1910 entry](https://www.evangelisch-in-jerusalem.org/en/himmelfahrtkirche/) were in place by 1912. Additional work at the hospice continued into 1914.
- In `oldcity.ts` and `court.ts`, compare Baedeker pp. 38–47 and 53–68 with [the Holy Sepulchre, matpc.06571](https://www.loc.gov/item/2019698381/) and [Preuss’s 1914 roofscape, YBZ.1081.060](https://www.nli.org.il/he/archives/NNL_ARCHIVE_AL997009639055705171/NLI). The tiled octagon has a grey dome. The Maghrebi houses leave a narrow passage along the western edge. Hurva and Tiferet Yisrael both retain domes.

The second registration pass uses [Wilson’s 1864–65 plan](https://commons.wikimedia.org/wiki/File:1865_Ordnance_Survey_of_Jerusalem_Old_City_full_map.jpg) and the [Survey of Palestine’s 1936 sheet revised in 1945](https://www.nli.org.il/en/maps/NNL_ALEPH990023669910205171//NLI) at the gates, courts and roof centres. The brief links the individual sites and distinguishes the 0.398 m RMS of the printed grid from the 5.6 m landmark comparison. Surviving-feature checks use map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL 1.0, via Geofabrik. Jaffa Gate now turns about its diagonal threshold. Dung Gate has a west-facing porch and a clear return through the wall. The windmill and cottages stand on separate grades. Neither registered sheet reaches the 1912 station building, so its revised anchor uses Schick and the surviving block.

## Implementation and tests

The module `src/jerusalem/periods/clocktower.ts` and its sibling directory supply 28 original MeshBuilder sites, 134 zones, 188 traces, 86 additional footprints and two graded areas. The origin is 35.231° E, 31.777° N, with coordinates in east and south metres. No external assets, additional runtime packages or shared module changes are included. Research images were references only.

Checks passed in the isolated clone with Node 26.13.0 and TypeScript 7.0.2.

```sh
node --test tests/jerusalem-period-clocktower.test.mjs
npx --no-install tsc --ignoreConfig --noEmit --moduleResolution bundler --allowImportingTsExtensions --strict --module ESNext --target ES2023 --skipLibCheck --noUnusedLocals src/jerusalem/periods/clocktower.ts
```

Eight tests cover geographic bounds, chronology, development overlaps, individual building and street clearance, reference positions, historic features and the meshes. Two horizontal sections through the actual meshes check the angled passageways and wider carriage road. The landmark buffers contain 246,313 vertices and 122,872 triangles, or 11,326,984 bytes before runtime overhead. This excludes shared infill, walls and terrain.

I inspected scratch CPU projections of the actual geometry, including the west gate from outside, the view back past the balconies, the sepulchre forecourt, the upper terrace, Mount Zion and the railway. I repeated the corrected gate, court, mill, station and hospice views using the shared terrain, grading and street functions. These CPU projections omit generated infill and WebGPU lighting. For integrated review, orbit Jaffa Gate from the northwest at yaw −1.98 and range 74 m. At Dung Gate look into the west porch at yaw −1.19 and range 42 m. At street level follow the 1898 opening east and look back toward the dial. Check the transition at the 739 m enclosure and 747 m railway apron, narrow streets, canopy clearances and roofs on slopes. Individual houses, the smaller gates and the edges of the agricultural settlements are approximate. A comparison with 1865 and 1945 should show a clock here only at the intermediate date.

## Main-thread review

Pending independent review of this exact commit by the lead. The lead will check sources, integrated WebGPU terrain, neighboring dates and the verification record on the claims branch.
