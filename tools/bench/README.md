# Walking benchmark

This standalone test compares one native Rust build, the same Rust code compiled to WebAssembly, and a TypeScript implementation run by Node. It exercises local crowding, walking, waiting and repeated decisions. It never loads Atlas, a renderer, a map or actual pedestrian data. See the [Jerusalem workload rationale](../../docs/research/core-performance.md).

## Run

Use a little-endian machine with Node 26, stable Rust, a working native linker and the `wasm32-unknown-unknown` Rust target. No npm install, third-party crates or network access are needed once those tools are present. From the repository root, install the target if missing and run the checks.

```sh
rustup target add wasm32-unknown-unknown
node --test tests/core-performance.test.mjs
node tools/bench/run.mjs --smoke
node tools/bench/run.mjs
node tools/bench/run.mjs --json
```

The smoke test compares 1,000 walkers across 32 ticks with one warm-up and three samples. The test suite skips the compiled check if it cannot find the required target. The benchmark itself fails on a missing compiler, build error or parity mismatch. Both builds use Rust 2021, optimization level 3, one code generation unit and aborting panics. Binaries live in a temporary directory under `test-results/` and are removed after the run.

## What a tick does

1. Generate one binary input for each count with seed `0x20261216`. Each record contains eight little-endian 32-bit words for east and south position, destination on those axes, walking pace, waiting seconds, random state and completed trips. The last 4,096 words store the occupancy grid. Coordinates use 256 units per metre, measured from the northwest corner.
2. Each simulated second starts by counting all walkers, including those waiting, into 64 × 64 cells of 16 m. Each decision sees the same pre-movement counts. The final grid thus describes occupancy immediately before the last step.
3. On departure, generate a fresh xorshift32 value. Consider one east–west and one north–south destination between one and four cells away. Reflect at the edges. Prefer the less occupied destination, using one random bit for ties.
4. Walk along the selected axis at a base pace of 256 to 383 units per second. Each other occupant of the current cell subtracts eight units per second, capped at 128 units of slowdown. Clamp the last step to the destination and wait two to nine seconds on arrival.

These rules are synthetic. Agents can share a position. There are no hills, individual collision checks, real routes, travel schedules, jobs or economic updates. Raising the agent count on a fixed grid increases both density and the amount of work. The results describe this kernel and environment only.

## How to read the measurements

- Each size and runtime gets a fresh child process. The runner rotates runtime order by size and executes the workers serially. Before each batch the worker copies in the original input. All seven warm-up and eleven measured batches for each combination must agree byte for byte. The parent compares all returned bytes across runtimes, including random state and the grid. SHA-256 is for replay comparison. The benchmark checks batch endpoints, with separate tests for intermediate decisions.
- Each timed interval covers one call advancing 128 ticks, including the grid rebuilds and one WebAssembly boundary crossing for that runtime. The native worker uses `Instant`. The Node workers use `process.hrtime.bigint()`. Compilation, startup, initialization, input copying, parity checks, hashing and output are outside the timers. The JSON includes all samples in nanoseconds. Per-tick time is the batch median divided by 128. Throughput divides the number of agent updates in one batch by the median elapsed seconds.
- Working bytes are the measured capacity of the Rust vector or size of the TypeScript array, normally `32 × count + 16,384`. The separate WebAssembly linear memory includes that vector, stack space and allocator overhead. It measures memory exposed to the host, with no implication that all pages are resident.
- Peak resident memory covers the entire worker up to the measurement, including the runtime, initial input, comparison copy and any earlier allocations. For WebAssembly this includes Node and V8. It excludes the parent and compiler. The Node workers report [maxRSS](https://nodejs.org/api/process.html#processresourceusage) converted from KiB. Native uses [PeakWorkingSetSize on Windows](https://learn.microsoft.com/en-us/windows/win32/api/psapi/ns-psapi-process_memory_counters) or [VmHWM on Linux](https://man7.org/linux/man-pages/man5/proc_pid_status.5.html), an approximate high-water mark. Other native platforms report `null`. Peak, linear and working memory overlap. Never add them.

## One measured run

[Raw observations and hashes](sample.json) from 17 December 2026 UTC on an AMD Ryzen 7 9800X3D, Windows x64, Rust 1.99.1 GNU and Node 26.13.0. All three runtimes agreed at every size. Times are milliseconds for **128 ticks**, with the observed range of eleven samples. A repeated run may see different scheduler load and JIT behavior. The numbers do not predict browser frame times or a full simulation speedup.

| Walkers | Runtime | Median ms | Min–max ms | Working bytes | Peak process MiB |
| ---: | --- | ---: | ---: | ---: | ---: |
| 1,000 | Native Rust | 0.6838 | 0.6639–0.8080 | 48,384 | 5.07 |
| 1,000 | Rust WASM | 0.7271 | 0.7118–0.8979 | 48,384 | 66.46 |
| 1,000 | TypeScript | 1.1378 | 1.0996–2.0217 | 48,384 | 77.42 |
| 10,000 | Native Rust | 8.2677 | 8.1879–9.5354 | 336,384 | 5.90 |
| 10,000 | Rust WASM | 8.9804 | 8.8787–9.2352 | 336,384 | 67.63 |
| 10,000 | TypeScript | 12.9132 | 12.4702–13.9688 | 336,384 | 78.47 |
| 100,000 | Native Rust | 87.7562 | 86.8069–95.3133 | 3,216,384 | 18.52 |
| 100,000 | Rust WASM | 99.6692 | 96.4724–104.7870 | 3,216,384 | 78.86 |
| 100,000 | TypeScript | 130.7825 | 128.6803–137.9431 | 3,216,384 | 84.90 |

The counts produced 2,948, 27,137 and 171,928 arrivals respectively. The lower trips per walker at higher counts reflect the chosen congestion rule. The WASM linear memory sizes were 1,179,648, 1,507,328 and 4,390,912 bytes.
