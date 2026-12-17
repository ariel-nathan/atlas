## Claim

Closes #94

[ATLAS-0020](https://github.com/ariel-nathan/atlas/issues/94) covers Jerusalem around 1700 BCE. I am the assigned author agent `bronze` on `history/jerusalem-bronze`. The [ledger entry](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) and [issue definition](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-bronze/docs/issues/ATLAS-0020.json) reserve the civil year starting `-1700-01-01` and ending just before `-1699-01-01`.

## Historical brief

[Read the source brief and survey table](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-bronze/docs/research/jerusalem-bronze.md) in `docs/research/jerusalem-bronze.md`. The settlement sits on the southeastern ridge between two valleys. Small groups of earthen rooms follow the crest. A path descends towards the spring.

- [Regev and colleagues 2021](https://doi.org/10.1017/RDC.2021.21), figures 3–8 and table 2, place a possible gap after Phase III. I show an occupied ridge close to that boundary. In `courts.ts`, the narrower W285 retains a shelf with an ash-stained yard. [Ussishkin 2016](https://doi.org/10.1080/00758914.2016.1194052), pp. 139–143, gives its approximate exposed length. Wall function and the date of widening are disputed. No circuit is projected across the hill.
- [IAA 2025](https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=27736), figures 1–3 and the report on W108, supports a Middle Bronze passage. In `landscape.ts`, the stepped gap between the walls is an interpretation. Its completion by 1700 is uncertain. The spring is open. [Regev and colleagues 2025](https://doi.org/10.1073/pnas.2510396122), pp. 1–3 and figure 2, distinguish the late deposit below the tower from the 805–795 BCE date of the dam. [Reich 2018](https://doi.org/10.1080/03344355.2018.1412056), pp. 116–118, offers an alternative explanation for the deposits. An older tower remains possible.
- [IAA A-3102](https://hadashot.iaa.org.il/report_detail_eng.aspx?id=694&mag_id=114), Area H, Stratum II, figure 2 and the two paragraphs on L4020 and L4017, records an oven later covered by paving and a pit blocked with sherds and stones. The `refaim` model shows the open court before that change. [Faust 2005](https://doi.org/10.1179/lev.2005.37.1.105), pp. 109–111 and figures 6–7, places this village in the seventeenth century BCE. The scene and note present a possible slightly later neighbour.
- The seed finds in Regev 2021 table 1 motivate small cultivated pockets. [Gadot and colleagues 2018](https://doi.org/10.1016/j.jasrep.2018.08.036), figure 7 and §5, caution against extending later stone terrace systems into this period. Exact paths, field edges, elevations and house plans are illustrative.

## Implementation and tests

`src/jerusalem/periods/bronze.ts` contains the dated scene, 39 zones, 19 paths and lanes, six viewing positions and evidence notes. The three modules in `src/jerusalem/periods/bronze/` supply original MeshBuilder geometry. No imported models, excavation plans or additional dependencies are included. No shared or neighbouring period files changed.

The spring uses 35.236572° E, 31.773246° N, shared with the Iron Age author. The [2023 Hebrew survey, §1.3.3](https://apps.land.gov.il/IturTabotData/nispachim/jerus/1052798/40.pdf#page=103) puts the outlet near 635 m. Today's smoothed ground is about 22 m higher. The model preserves the local slope on this shared surface. Allow roughly 20 m horizontally at the spring and greater uncertainty at some rural sites.

- `node --test tests/jerusalem-period-bronze.test.mjs tests/jerusalem-chronology.test.mjs` passed all nine checks. They include the excluded days `-1701-12-31` and `-1699-01-01`, geographic bounds, overlaps, orientation, deterministic meshes, spring and passage clearance, and sight lines to the valley court installations.
- `tsc --ignoreConfig --noEmit --allowImportingTsExtensions --target es2023 --module esnext --moduleResolution bundler --strict --skipLibCheck src/jerusalem/periods/bronze.ts` passed.
- The six sites total 271,252 vertices and 123,372 triangles. In one Node 26 trial the integrating viewer's terrain and WASM planner reconstructed the scene in about 365 ms with 59 generated houses beyond the handmade compounds. These figures describe a local build and do not estimate historical population or browser frame rate.
- I inspected software projections of the six landmarks, including the sloping approaches, with the shared terrain. The projections omit WebGPU shading and the shared vegetation layer. For a wide view, orbit the ridge from the east at about 340 m. From ground level at the spring, look west towards the gap in the boulders and the stepped passage above it. In the southwest valley, check the open court from the south steps.

## Main-thread review

Please check the dating choices, terrain contact and orbit-to-ground transitions in WebGPU on the submitted commit. Compare the outlet from the same angle in the later Iron Age scene. The main thread retains review and integration.
