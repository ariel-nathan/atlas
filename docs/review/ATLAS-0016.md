## Claim

ATLAS-0016 · Jerusalem in 1865 · wilson, agent author · [assignment ledger](https://github.com/ariel-nathan/atlas/tree/atlas-claims) · [issue definition](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-wilson/docs/issues/ATLAS-0016.json)

Closes #69

[docs/research/jerusalem-wilson.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-wilson/docs/research/jerusalem-wilson.md) gives the source links, page and photograph numbers, chronology and survey controls for the year beginning 1 January 1865. The next time boundary is 1 January 1866. The claim covers 35.146–35.316° E and 31.705–31.849° N.

## Historical brief

- Wilson’s 1864–65 city sheet at 1:2,500 supplies street bends, gardens, visible building groups and water bodies in `plan.ts` and `outskirts.ts`. The shared CORE-ATLAS1865 registration is used for both streets and monuments. See the brief’s “How to read the plan” and “From survey to viewer” for the transform and calibration attribution.
- Wilson IV–VI, McDonald photographs 19–23 and 32–34, and Pierotti II, plates V–VII and XXX–XXXIV, guide `jaffa.ts`, `north.ts` and `sepulchre.ts`. The west entrance turns beneath the arch, the gate still joins the citadel, and the rotunda has its older roof. The northwest gate of 1889, carriage opening of 1898 and Jaffa clock tower of 1907 are absent.
- Wilson III and photographs 1–16 guide the courts, arcades, earlier lead dome, seven-bay prayer hall and lower street in `rock.ts`, `aqsa.ts` and `south.ts`. The Maghrebi houses meet a narrow strip below the western retaining wall. See the brief’s “The eastern courts” for a near-contemporary account of the lead covering.
- The fresh 1864 Hurva, first long house of 1860 and new Russian cathedral shell appear in `ridge.ts`. The brief’s “Out on the ridges” distinguishes the first row of cottages from the next phase in 1866 and dates for the shell from the church’s dedication in 1872.
- The outer hills use the village descriptions in Survey of Western Palestine III, sheet XVII, section A, pp. 7–14, 16–21 and 27–30, and the earlier settlement evidence in Mustafa, pp. 26–27. These are illustrative clusters. Their exact outlines and intervening paths are much less certain than the walled city.

## Basin and approach revision

I checked the three reported crossings against Wilson’s [city plan](https://commons.wikimedia.org/wiki/File:1865_Ordnance_Survey_of_Jerusalem_Old_City_full_map.jpg), [1865 environs plate, NLI](https://www.nli.org.il/en/maps/NNL_ALEPH990023682170205171/NLI) and [water supply account, pp. 78–80](https://commons.wikimedia.org/wiki/File:Ordnance_Survey_of_Jerusalem_1865.pdf#page=138). The brief’s “Valleys and reservoirs” and “From survey to viewer” give raw pixel locators, source links, the two survey fits and their uncertainty.

- At Siloam the upper water is now about 13 by 3 m near (343, 686). The two descents meet to its west. The tracks pass around the old lower basin, which Wilson describes as cultivated with figs. The western and eastern slopes follow the survey bends. The period adds no independent valley grade.
- The Mamilla basin is west of the city sheet. I used the 1865 environs plate’s ‘Upper Pool of Gihon’ near (4804, 10446) and Smith’s later measurements. The water is centred at (−983.5, −108) m. The east end is about 7 m farther south. The road curves south of the cemetery tomb and basin. The project’s modern masonry centre provides a check on location. Exact masonry thickness and seasonal water levels are uncertain.
- Added Birket Sitti Maryam and the rounded reservoir beside the Russian mission, adjusted their paths and followed the stepped edges of Hezekiah’s Pool. The mission reservoir’s fill is inferred from the map. Birket Isra’il and the Sultan’s Pool remain dry. Wilson records the latter’s rock sides and masonry dam carrying the road at the south.

## Mamilla story and stops

The 1865 reconstruction adds two named stops in `mamilla.ts`. At `wilson-mamilla` the original water outline remains inside battered walls with patches of repair, darkened lower courses, buttresses, debris and two worn stairways descending from the southern corners. The water sits near 770.92 m and the broken rim near 773.8 m. This is an illustrative wet season. The dry 1912 appearance at the same centre does not imply a permanent change.

The burial ground uses uninscribed clusters of slabs and stepped monuments. The `wilson-kubakiyya` stop shows the small domed mausoleum northeast of the pool. Its portal and weathered corner follow the contemporary drawing. The [1854 photograph by Auguste Salzmann](https://www.metmuseum.org/art/collection/search/286963), [McGarvey’s description, pp. 195–196](https://webfiles.acu.edu/departments/Library/HR/restmov_nov11/www.mun.ca/rels/restmov/texts/jwmcgarvey/lob/LOB201.HTM) and [Clermont-Ganneau’s drawing of al-Kubakiyya](https://palestineheritagejourneys.history.qmul.ac.uk/tombs-that-remain.html) are discussed in the research brief’s “The masonry and burial ground at Mamilla”. Individual graves, repairs, relative heights and the arrangement of rubble are estimates.

For integration, retain the original `Mamilla pool` water polygon and the shared water surface. Skip the shared stone lip when the 1865 period contains `wilson-mamilla`. All surrounding masonry belongs to that model. Compare `?story=mamilla&chapter=2` with the original 1865 sheet, then inspect the steps from near water level. The arch of the second stop faces northwest.

## Implementation and tests

The default export in `src/jerusalem/periods/wilson.ts` owns this year alone. It supplies 21 landmark groups, 53 explicit masses, 139 zones, 154 route traces and 15 graded areas. Original MeshBuilder geometry totals 286,390 vertices and 138,643 indexed triangles. No new runtime dependencies, shared-file changes or third-party geometry are included. The overlay is a separate submission. Registration controls use [© OpenStreetMap contributors, ODbL 1.0](https://www.openstreetmap.org/copyright) via CORE-ATLAS1865. Historical sources, including the Eran Laor Cartographic Collection, National Library of Israel, and the David Rumsey Map Collection, David Rumsey Map Center, Stanford Libraries, are credited in the brief.

- `node --test tests/jerusalem-period-wilson.test.mjs` passed all ten tests with Node 26.13.0. These check claim bounds, street intersections, infill and footprint separation, deterministic geometry, normal lengths, triangle areas, relative heights, the five street openings and basin registration.
- The new clearance test reproduced all three reported crossings on the previous geometry. It checks every segment of all 154 traces against the five water polygons, including each route’s half-width and a 0.382 m allowance for the standard coping and corner extensions. The minimum remaining gaps are 3.35 m at Birket Sitti Maryam, 3.38 m at Siloam, 9.69 m at Hezekiah’s Pool, 10.30 m at the Russian property and 28.56 m at Mamilla. These are modeled shoreline clearances. A separate test includes the full extent of the authored Mamilla stonework.
- I visually compared the revised routes over both 1865 sheets. A separate local check using the shared elevation grid, `gradePeriod`, `basins` and `makeTerrain` found a level surface at all five rims to within 0.001 m of the respective model basin planes. The upper Siloam plane was at 634.05 m. Water surfaces sit 0.071 m above their planes in the current renderer. The historical water levels remain unknown.
- New tests check 20 sections around the Mamilla walls at each of two heights, both stair widths, the separate water material, and clear approaches to both models including their outlying stones. Offline terrain checks placed the water plane at 770.85 m and the mausoleum foundation at 775.22 m. The smaller grade around the tomb leaves the northern approach’s maximum sampled slope near 12%. I inspected local software projections of the story view, the wall from the west, the tomb and the combined slope.
- `tsc --ignoreConfig --strict --target ES2023 --module ESNext --moduleResolution bundler --skipLibCheck --allowImportingTsExtensions --noEmit --noUnusedLocals --noUnusedParameters src/jerusalem/periods/wilson.ts` passed.
- I inspected local perspective renders of the models and a projected plan, then checked the gate routes against horizontal sections of the generated triangles. The isolated author clone has no registered 1865 viewer. Browser integration, grading transitions, generated infill and frame timing remain for main-thread review.

For a visual check, orbit the west gate from the northwest and follow the street around the bend. Compare the southern forecourt and the exposed Muristan with the later roofscape. Orbit the eastern courts to see the dark lead dome and stair screens, then move to the lower grade beside the Western Wall. Continue south to see the two descents join beside the small Siloam pool. On the western ridge compare the single row and exposed mill with the larger later neighbourhood. Follow the road from Jaffa Gate to the southern bend below Mamilla.

Roof finish, ordinary homes, the inner shapes of the passages, most window details and seasonal pool levels are inferred. The terrain can soften the stair and wall edges. The nominal year combines observations made over the course of the survey. There are no claims about inhabitants or present-day conditions.

## Main-thread review

Submitted for independent review at the pull request head. Registration, comparison with the archive layer and acceptance on the claim ledger belong to the main thread.
