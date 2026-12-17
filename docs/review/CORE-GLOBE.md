# CORE-GLOBE · Continuous orbital clouds

## Claim

Closes #17. The globe agent authored [CORE-GLOBE](https://github.com/ariel-nathan/atlas/blob/core/globe/docs/issues/CORE-GLOBE.json) on `core/globe`. This shared renderer supports Jerusalem in December 2026, the Amboise pilot in October–December 1495 and the sandbox. It adds no geographic claim or runtime dependency.

## Historical brief

Read [docs/research/core-globe.md](https://github.com/ariel-nathan/atlas/blob/core/globe/docs/research/core-globe.md) for source links, locators and interpretation.

- NASA/JPL PIA01814 and the 10 September 2000 MODIS scene place Jerusalem in the hills west of the Dead Sea. The georeferenced view retains the WGS 84 ray intersection and east-positive longitude. One 8K texel spans about 4.2 km east–west here. Regional and street detail belong to the local renderer.
- ISS040-E-74022, 22 July 2014, shows separate urban concentrations and a dark valley. The night pass uses a 2016 composite with diffuse glow under cloud. The existing electrical-light cutoff keeps these lights out of the 1495 scene.
- The Israel Meteorological Service described a long wet spell in the Jerusalem Hills on 1–10 December 2026. The shader animates archived cloud imagery for visual context. It does not reconstruct that event or represent live observations. ISS031-E-35310 and ISS023-E-57948 inform the displaced shadows and thin, warm sunset limb.

## Implementation and tests

`src/clouds.ts` measures display time independently of simulation ticks. `src/globe.ts` preserves the draw arguments and writes a bounded fractional turn into orbital camera slot 3. Two cloud layers have distinct motion and Sun and camera intersections. The shader adds directional cloud shading, approximate atmospheric scattering and a rough ocean reflection. The only change in `src/renderer.ts` synchronizes the sandbox transition mist. No camera, calendar, resident or ground art has changed.

The original [map credits](https://github.com/ariel-nathan/atlas/blob/core/globe/public/globe/credits.txt) still apply. CORE-ORBITAL owns the separately tested matched 8,192 × 4,096 assets. The two native-resolution GPU mip chains take about 256 MiB. Images decode in pairs. The 24-minute weather loop deliberately accelerates motion and caps contributions at 50 ms per draw. Cloud heights, the polar fill, mixed coastal pixels and the simulated wind are approximations.

### Checks on 16 December 2026

- `node --test tests/*.test.mjs` passed all 44 tests on Node 26. The four tests in `tests/globe.test.mjs` cover 24–240 Hz, repeated and invalid timestamps, long interruptions, the full phase wrap, camera writes through 2026 and 1495, map dimensions and cleanup after a failed decode. `npm run build` passed TypeScript and Vite.
- Headless Edge 159 on NVIDIA Lovelace at 1440 × 900 passed [development](https://github.com/ariel-nathan/atlas/blob/core/globe/docs/review/CORE-GLOBE/report.json) and [production](https://github.com/ariel-nathan/atlas/blob/core/globe/docs/review/CORE-GLOBE/production.json) checks with the pilot maps. Use `node tools/browser.mjs http://127.0.0.1:5617/` against Vite on that port and `node tools/production.mjs` after the build. The 2,095-frame production descent had median and 95th percentile callback intervals of 6.1 ms and a maximum of 18.2 ms. These are browser callback times on one machine.
- A local browser probe supplied the four CORE-ORBITAL JPEGs at their normal paths and recorded each orbital camera write after the flight settled. In the [Amboise sample](https://github.com/ariel-nathan/atlas/blob/core/globe/docs/review/CORE-GLOBE/phase.json), the town timer repeated on 76 of 120 ordinary intervals. The globe phase repeated on **zero of 480** intervals across play, pause, 300× and time preview. In the [sandbox sample](https://github.com/ariel-nathan/atlas/blob/core/globe/docs/review/CORE-GLOBE/sandbox.json) it repeated on zero of 360. No WebGPU errors were recorded. To compare, read slot 3 of the `Orbital camera` upload and multiply the wrapped turn difference by 1,440,000. The result in milliseconds should track the animation-frame interval capped at 50.

### Views

[Amboise orbit](https://github.com/ariel-nathan/atlas/blob/core/globe/docs/review/CORE-GLOBE/earth.png) and [street](https://github.com/ariel-nathan/atlas/blob/core/globe/docs/review/CORE-GLOBE/arrival.png) show the pilot. The [Jerusalem-centered globe](https://github.com/ariel-nathan/atlas/blob/core/globe/docs/review/CORE-GLOBE/jerusalem.png) and [day–night boundary](https://github.com/ariel-nathan/atlas/blob/core/globe/docs/review/CORE-GLOBE/terminator.png) are direct shader tests with CORE-ORBITAL imagery, a 31.777° N, 35.231° E target and illustrative lighting. The latter two views test the shared orbital pass alone. Asset credits include NASA Earth Observatory, NASA GIBS and Matt Eason's CC0 cloud maps.

## Main-thread review

The lead will review the exact source commit, verify the cited material and check the integrated Jerusalem flight. Any later source revision needs a new review.
