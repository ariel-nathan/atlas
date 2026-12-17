# CORE-PERFORMANCE · Rust engine performance and parity

## Claim

Closes #26

Agent author `performance` on `core/performance`. The [issue definition](https://github.com/ariel-nathan/atlas/blob/core/performance/docs/issues/CORE-PERFORMANCE.json) assigns this shared benchmark for Jerusalem in December 2026. There is no new geographic claim or change to Atlas simulation, Amboise, WebGPU or WGSL.

## Historical brief

[docs/research/core-performance.md](https://github.com/ariel-nathan/atlas/blob/core/performance/docs/research/core-performance.md) explains why short walks and repeated decisions are relevant to Jerusalem. Jerusalem Institute publication 517, chapter 3 §7 discusses walking to transit and Jaffa Road. Statistical Yearbook table I/3, page 6, row 142 gives the scale of the centre. The 2024 validations in table X/13 count transit events. The population paragraph in the 2026 Hebrew annual summary describes end 2024. Neither source measures the number of people walking at once. The fixed 1,024 m square, movement rules and counts are stress-test choices. No external dataset or asset is bundled.

## Implementation and tests

- [Method, commands and limitations](https://github.com/ariel-nathan/atlas/blob/core/performance/tools/bench/README.md) and [raw sample](https://github.com/ariel-nathan/atlas/blob/core/performance/tools/bench/sample.json). Optimized native Rust and WASM compile the same source. TypeScript uses the same record layout, integer units, occupancy pass, destination choices and walking steps. Each worker resets from identical bytes. Repeated runs and all three runtimes must produce the same complete state.
- `node --test tests/*.test.mjs` passed all 46 tests, including six benchmark tests. The tests cover edge reflection, crowd effects, waits, endpoint clamping, split replay, changed and truncated outputs, recorded hashes and an actual compiled three-runtime comparison. Standalone strict TypeScript and Rust formatting checks passed.
- `node tools/bench/run.mjs --json` and a second full `node tools/bench/run.mjs` produced identical endpoint hashes for 1,000, 10,000 and 100,000 walkers. Completed trips were 2,948, 27,137 and 171,928 respectively. The sample used seven warm-ups and eleven measurements of 128 one-second ticks on Windows x64, Ryzen 7 9800X3D, Rust 1.99.1 and Node 26.13.0.

| Walkers | Native median ms | WASM median ms | TypeScript median ms | Working bytes each |
| ---: | ---: | ---: | ---: | ---: |
| 1,000 | 0.6838 | 0.7271 | 1.1378 | 48,384 |
| 10,000 | 8.2677 | 8.9804 | 12.9132 | 336,384 |
| 100,000 | 87.7562 | 99.6692 | 130.7825 | 3,216,384 |

At 100,000 walkers the sample's whole-worker peaks were 18.52, 78.86 and 84.90 MiB in the same order. These include harness buffers and, for both hosted runtimes, Node. WASM linear memory was 4,390,912 bytes. The measures overlap. The second run's 100,000-walker medians were 95.023, 102.354 and 139.458 ms. Machine load and JIT optimization vary. Each timed batch includes a single call into the simulation. Startup, transfers and validation are excluded. These results concern an isolated CPU workload. They cannot establish production performance, street accuracy, full engine parity or browser frame time.

## Main-thread review

The lead will review the precise head revision, cited evidence, code and reproducible checks before integration. Later commits require another review. This submission makes no independent approval claim.
