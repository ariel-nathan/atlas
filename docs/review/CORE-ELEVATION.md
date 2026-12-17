# CORE-ELEVATION · Jerusalem relief

## Claim

Closes #16. The `elevation` agent authored this shared terrain component on `core/elevation` for the December 2026 Jerusalem scene. [Issue definition](https://github.com/ariel-nathan/atlas/blob/core/elevation/docs/issues/CORE-ELEVATION.json). The city origin is 31.777° N, 35.231° E. The regional background supplies context for the descent. This infrastructure assignment adds no geographic claim to the ledger.

## Historical brief

[docs/research/core-elevation.md](https://github.com/ariel-nathan/atlas/blob/core/elevation/docs/research/core-elevation.md) traces the survey dates, source licences and comparison points.

* Kimhi, ed., 2009, pp. 64–66, profiles 1 and 3, describes the descent into the Kidron and the rise toward the Mount of Olives. The modeled heights near the Old City centre, valley and ridge are approximately 761, 685 and 804 m.
* Copernicus dataset specifications and the AWS registry identify a surface model from mostly 2011–2015 observations, distributed in the 2021 release. Later earthworks, individual road grades and roof removal remain uncertain. The 2024 draft on the Dead Sea concession, §C.3 ¶99, documents the continuing decline in water level. The regional mesh retains survey-era water.
* Israel Meteorological Service, January 2021, table 4, pp. 9–10, provides five station checks. The largest discrepancy is 12.5 m at Jerusalem Centre. This comparison cannot establish site accuracy.

## Implementation and tests

The Python importer in `tools/jerusalem_dem.py` bakes a 7,002,518-byte grid from one GLO-30 and 48 GLO-90 tiles. The [notices](https://github.com/ariel-nathan/atlas/blob/core/elevation/public/survey/jerusalem/dem.md) and [source hashes](https://github.com/ariel-nathan/atlas/blob/core/elevation/public/survey/jerusalem/dem.json) accompany `dem.bin`. Retain the notices with distributed data.

`src/jerusalem/elevation.ts` samples the 30, 120 and 480 m grids in local tangent metres. It blends resolutions, fades regional detail from 300 to 320 km along each axis and retains WGS84 curvature beyond. The December scene uses fixed relief across time. Amboise code and assets are unchanged.

* `node --test tests/jerusalem-elevation.test.mjs` passed all eight checks, including independent forward projection, city peak suppression, water levels and continuity across every margin.
* `node --test tests/*.test.mjs` passed all 48 tests. Project TypeScript passed with `tsc --noEmit` using the shared development dependencies.
* A second offline bake from cached inputs reproduced the SHA-256 digest in `dem.json`. A local Node 26 loop took 39–54 ms per million city samples. This measures the sampler alone.

## Main-thread review

The lead reviews the exact head and integrated orbit and ground views. This component supplies heights only. Check landmark grading at street level, the imagery alignment in the middle distance and the globe contact along the outer boundary once the renderer is connected.
