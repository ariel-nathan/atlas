# Atlas pedestrian engine

Rust owns the routes, individual movement and clock. Each browser instance has its own WebAssembly memory. The only runtime asset is [atlas.wasm](../public/engine/atlas.wasm). This crate uses the Rust standard library and has no external crates, JavaScript packages or host function imports.

## Reproduce the build

The submitted build used rustc 1.99.1, host `x86_64-pc-windows-gnu`, with target `wasm32-unknown-unknown`, and Node 26.13.0. A matching compiler and target are important when comparing binary hashes. Run these commands at the repository root.

```sh
cargo test --manifest-path engine/Cargo.toml --locked --offline
node tools/build-engine.mjs --check --bench
node --test tests/jerusalem-engine.test.mjs
```

The build script compiles both targets and compares 1,024 residents at 12 times, including a rewind and a jump across midnight. It compares every output byte before writing the asset. With `--check` it leaves the checked-in module alone and reports any difference. Omit `--check` to regenerate the asset. The optional benchmark measures WebAssembly in Node on a generated 200-link network, timed independently of rendering. It reports the 95th percentile for 360 ordinary updates and 60 large seeks at both population sizes.

## Browser contract

```ts
import {createEngine, AGENT_STRIDE} from './jerusalem/engine.ts'

const city = await createEngine(plan.roads, 8192)
city.seek(15 * 3600 + 45 * 60)
city.step(1 / 60)
const poses = city.agents()
const i = selectedId * AGENT_STRIDE
const x = poses[i], z = poses[i + 1]
```

Each zero-based id owns five consecutive 32-bit floats. They hold east and south metres, yaw in radians from south toward east, horizontal speed in m/s and the intended activity. Movement and waiting both keep the activity code. The view is live. Use `slice()` to retain a frame, and reacquire the view after any other module grows memory. Tracking an id is independent of the renderer's visibility or level of detail.

The simulation starts at 00:00 on 1 December 2026, local civil time. Signed `step` advances in seconds. A zero step pauses. Signed `seek` sets elapsed seconds directly. Both wrap across the 31-day boundary and ignore nonfinite values. Use the same wrapped time, floored to whole seconds, for profile queries. Native callers use `atlas::Engine::new(segments, count, seed)` and the same three methods.

| Code | Activity | Code | Activity |
| --- | --- | --- | --- |
| 0 | Sleep | 5 | Social |
| 1 | Home | 6 | Leisure |
| 2 | Work | 7 | Eat |
| 3 | Study | 8 | Errand |
| 4 | Shop | 9 | Volunteer |

## Linking the household model

The standalone crate includes a synthetic daily timetable in `src/schedule.rs`. In the integration revision with `src/life.rs`, replace the `mod schedule;` declaration in `src/lib.rs` with the following two lines. The household routine supplies the same fields, absolute interval boundaries, destination codes and household id.

```rust
pub mod life;
use life as schedule;
```

Rebuild with `node tools/build-engine.mjs`. The resulting exports include `life_init`, `life_seek` and `life_profile` on `city.wasm`. Initialize that profile interface once with `ENGINE_SEED` (0x41544c53) and the same population. Seek it to the wrapped whole second when requesting a profile, then read the selected id. The routing layer already calls the linked routine internally. It does not require profile queries each frame.

## Wire layout and bounds

`atlas_reserve(n)` allocates space for `n` consecutive six-float records and returns a byte offset. A record stores x and z at each end, full width in metres and surface (0 foot, 1 steps, 2 shared street). Send only walkable public segments. `atlas_init(count, seed)` consumes the records, prepares paths and returns 0 on success. Status 1 means no usable streets, 2 an invalid population and 3 a graph beyond the vertex cap. Reserve returns zero when the input exceeds a million segments. The graph caps at 500,000 vertices and the population at 32,768. Empty populations are valid.

`atlas_agents()` returns the pose buffer offset. `atlas_step(f64)` and `atlas_seek(f64)` update in place. Reinitializing the same instance invalidates earlier offsets.

## Model limits

The map supplies street coordinates and widths. The simulation uses shared mapped vertices, weighted local shortest-path trees and distinct offsets along their edges. It has no building interiors, terrain grade solver, sidewalk survey, collision solver or live observations. Foot traffic can overlap at junctions. A local route through the shared ancestor of two branches can be longer than the globally shortest path. See the [Jerusalem evidence brief](../docs/research/core-engine.md) for source dates and assumptions.
