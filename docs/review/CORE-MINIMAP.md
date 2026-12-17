## Claim

Closes #31

The minimap agent authored CORE-MINIMAP on `core/minimap` for [issue 31](https://github.com/ariel-nathan/atlas/issues/31). This shared sidebar control uses the December 2026 Jerusalem plan and makes no new geographic claim.

[Research brief](https://github.com/ariel-nathan/atlas/blob/core/minimap/docs/research/core-minimap.md) · `docs/research/core-minimap.md`

## Historical brief

The [museum's Hebrew directions](https://www.tod.org.il/directions/) describe the short walk at Jaffa Gate. [Jerusalem Tourism Cluster, Trail 1, item 7](https://enjoyjerusalem.org/sites/default/files/t1.pdf#page=2) places the gate in the western wall. Both sources are undated. The locator distinguishes the mapped wall from streets.

The market study in the brief (PalVision, November 2022, figure 1 and p. 24) shows how closely lanes run together. [Access Israel, 23 March 2024, Accessible JLM](https://aisrael.org/en/useful-info/accessible-tourism/the-old-city-of-jerusalem/) documents partial adaptations. At pedestrian scale the locator draws paths over roofs and marks mapped steps with crossbars. A flat drawing cannot establish access, surface conditions or connections between levels.

## Implementation and tests

`src/jerusalem/locator.ts` exports `createLocator(plan, navigate)`. Append its `element`, feed the camera target, distance and yaw to `update`, and call `dispose` at teardown. North stays up and the gold marker points along the sightline. The width is twice the camera range, bounded to 250 m through 5 km. Pointer selection moves the view to the selected map position. Arrow keys move on the map axes. Enter or Space moves forward.

The supplied Plan provides every street, building and open space. The preview used the [15 December 2026 OpenStreetMap extract](https://download.geofabrik.de/asia/israel-and-palestine/index.html). The map links [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) in the lower corner. This change adds no survey files, online map requests or runtime dependencies. The host chooses when to mount the control. It does not alter Amboise, the calendar or orbital rendering.

- `node --test tests/jerusalem-minimap.test.mjs` passed all five tests. They cover projection, scale, yaw, accessible navigation, paths crossing cell edges, simplification, five updates per second, teardown and indexing 100,000 features.
- `node --test tests/*.test.mjs` passed all 45 tests. Full TypeScript checking passed with the project's installed dependency tree.
- Headless Edge exercised real keyboard and pointer events, checked the accessibility tree and rendered the map at 220 and 300 CSS pixels wide. The credit stayed visible at both widths.
- In an isolated Edge run, the preliminary Plan supplied 66,289 footprints, 32,231 ways and 3,887 areas. Nine locator instances around the Old City and nearby streets took about 100 ms to construct cold and 18–29 ms each thereafter. Nine camera changes from walking scale to 5 km took 0.2–7.3 ms each for script plus forced SVG layout. These samples exclude painting and the host scene.

## Main-thread review

The author tested the component in isolation. The lead reviews the precise source commit and checks the integrated simulation, camera transitions, survey attribution and date selection. That review remains independent of this submission.
