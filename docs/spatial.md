# Historical infill

`await createSpatial()` in [spatial.ts](../src/jerusalem/spatial.ts) loads the checked-in `/engine/geography.wasm`. Call `plan(period)` on that object for each scene. Tests can pass the module bytes to `createSpatial(bytes)`. The result is an ordinary `PackedHouse[]` independent of later calls.

The centre is `[x,z]` in tangent metres east and south of 35.231° E, 31.777° N. Width runs along `[cos(yaw),-sin(yaw)]`, depth along `[sin(yaw),cos(yaw)]`. The positive depth side faces the street for a frontage plot. Roofs may overhang by up to 0.35 m on each side. Ground elevation, roof shape and materials belong to the renderer. The [evidence brief](research/core-eraspatial.md) explains why these plots are illustrative.

## Placement

- The planner reserves explicit buildings, landmark disks, all non-building zones and the full width of every route, including round end caps. Pads set elevation only. Use an open zone for a plaza. Supply simple polygons with at least three vertices.
- Streets, lanes and paths get the first plots along both sides. A district then splits into smaller groups on the supplied axes, or the longest edge when no yaw is supplied. Rows bend slightly and some turn through a right angle. A 32 m spatial index narrows collision tests. Exact envelope checks reject straddling a boundary, intersecting an obstacle or overlapping another plot.
- Density is the probability of retaining an eligible plot. Varying only density preserves existing plot positions as more are added. Changing the geometry or the order of competing streets can change the packing. Labels and dates have no effect on seeds. The 32-bit variation seed can repeat and is unsuitable as an identifier. The mixer uses the [lowbias32 parameters from Chris Wellons, *Hash Function Prospector*](https://github.com/skeeto/hash-prospector#two-round-functions) under the Unlicense.

| Use | Tag | Default density | Typical storeys |
| --- | --- | --- | --- |
| dense | 1 | 0.92 | 2 |
| residential | 2 | 0.78 | 2 |
| suburb | 3 | 0.53 | 2 |
| village | 4 | 0.65 | 1 |
| ruin | 5 | 0.34 | 1, fixed |

## Rebuild and replay

Use Node 26 and Rust with the `wasm32-unknown-unknown` target. This revision was built with Rust 1.99.1. There are no third-party crates. From the repository root run

```sh
cargo test --locked --manifest-path engine/Cargo.toml
cargo run --locked --release --manifest-path engine/Cargo.toml -- --sample
node tools/build-spatial.mjs
node --test tests/jerusalem-spatial.test.mjs
```

The built-in sample returns 109 plots. The build tool rejects wasm imports and compares every output byte from a second, mixed-use scene with the native CLI before writing the public module.

For a custom replay, pass `encodeSpatial(period)` as little-endian 64-bit floating-point words on stdin to the native executable with `--replay`, or call Rust’s `geography::plan(&words)`. A scene starts with version word 1. Records follow until the end. A path is a point count and that many x, z pairs. Polygon closure is implicit.

| Tag | Following words |
| --- | --- |
| 1–5 | Density 0–1, yaw in radians or −1000 for inferred, storeys, polygon path |
| 6 | Excluded polygon path |
| 7 | Disk x, z, radius |
| 8 | Full width, frontage path |
| 9 | Full width, other route path |

Coordinates are local to the city and limited to ±32 km. The output consists of eight words per plot, ordered x, z, yaw, width, depth, integer storeys, seed and use tag. In wasm, `geo_prepare(count)` returns an input byte offset, `geo_plan()` returns the output word count or −1 on invalid input, and `geo_output()` returns its byte offset. Read a fresh memory view after each allocation and copy results before the next call.
