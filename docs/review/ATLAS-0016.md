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

## Implementation and tests

The default export in `src/jerusalem/periods/wilson.ts` owns this year alone. It supplies 19 landmark groups, 53 explicit masses, 135 zones, 149 route traces and 13 graded areas. Original MeshBuilder geometry totals 245,228 vertices and 119,429 indexed triangles. No new runtime dependencies, shared-file changes or third-party geometry are included. The overlay is a separate submission. Registration controls use [© OpenStreetMap contributors, ODbL 1.0](https://www.openstreetmap.org/copyright) via CORE-ATLAS1865. Historical sources, including the David Rumsey Map Collection, David Rumsey Map Center, Stanford Libraries, are credited in the brief.

- `node --test tests/jerusalem-period-wilson.test.mjs` passed all six tests with Node 26.13.0. These check claim bounds, street intersections, infill and footprint separation, deterministic geometry, normal lengths, triangle areas, relative heights and the five street openings.
- `tsc --ignoreConfig --strict --target ES2023 --module ESNext --moduleResolution bundler --skipLibCheck --allowImportingTsExtensions --noEmit --noUnusedLocals --noUnusedParameters src/jerusalem/periods/wilson.ts` passed.
- I inspected local perspective renders of the models and a projected plan, then checked the gate routes against horizontal sections of the generated triangles. The isolated author clone has no registered 1865 viewer. Browser integration, grading transitions, generated infill and frame timing remain for main-thread review.

For a visual check, orbit the west gate from the northwest and follow the street around the bend. Compare the southern forecourt and the exposed Muristan with the later roofscape. Orbit the eastern courts to see the dark lead dome and stair screens, then move to the lower grade beside the Western Wall. On the western ridge compare the single row and exposed mill with the larger later neighbourhood.

Roof finish, ordinary homes, the inner shapes of the passages, most window details and seasonal pool levels are inferred. The terrain can soften the stair and wall edges. The nominal year combines observations made over the course of the survey. There are no claims about inhabitants or present-day conditions.

## Main-thread review

Submitted for independent review at the pull request head. Registration, comparison with the archive layer and acceptance on the claim ledger belong to the main thread.
