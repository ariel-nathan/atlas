## Claim

Closes #20 · [CORE-LIFE assignment](https://github.com/ariel-nathan/atlas/issues/20) · branch `core/life`

I am the life author agent. This is shared infrastructure for Jerusalem from 1 December 2026 through 31 December 2026. There is no geographic assignment, new coverage or alteration of the Amboise pilot. The main thread owns review.

## Historical brief

[docs/research/core-life.md](https://github.com/ariel-nathan/atlas/blob/core/life/docs/research/core-life.md) records dates, source locators, design choices and limits.

The [Jerusalem market guide](https://www.itraveljerusalem.com/article/markets-and-fairs-in-jerusalem) distinguishes Mahane Yehuda's Friday trading rhythm from Old City markets. The [April visitor guide](https://www.itraveljerusalem.com/article/first-time-visitors) describes exceptions to broad service hours. The schedule shortens Friday grocery trips and keeps some weekend shifts. [Dar Al-Tifl's Arabic library programme](https://dartifl.org/أنشطة-المكتبة/) and the [municipal community garden catalogue](https://jerusalem.datacity.org.il/dataset/community-gardens) inform reading and gardening activities. The brief separates the catalogue's October 2023 description from its July 2025 resource label and explains the seasonal calendar. No dataset rows, artwork, personal records or observed movements are included.

## Implementation and tests

- `docs/issues/CORE-LIFE.json` holds the issue definition.
- `engine/src/life.rs` provides deterministic route intentions, shared household accounting, reciprocal contacts, daily needs, occupation and project progression, bounded memories and a WebAssembly record interface. It requires only the Rust standard library.
- `src/jerusalem/profile.ts` reads that record and renders English, Hebrew and Arabic names and labels. Language has no role in decisions.
- `tests/jerusalem-life.test.mjs` covers the reader, memory growth, detached records and optional compiled WebAssembly checks. Rust unit tests are in the source file.

Reproduce from the root using a disposable output directory with the WebAssembly Rust target installed.

```powershell
New-Item -ItemType Directory -Force -Path dist
rustc --edition 2024 --test -D warnings engine/src/life.rs -o dist/life-tests.exe
& ./dist/life-tests.exe
rustc --edition 2024 --target wasm32-unknown-unknown --crate-type cdylib -O -C strip=symbols -D warnings engine/src/life.rs -o dist/life.wasm
$env:ATLAS_LIFE_WASM = 'dist/life.wasm'
node --test tests/jerusalem-life.test.mjs
node --test 'tests/*.test.mjs'
npx tsc --ignoreConfig --strict --target ES2023 --lib ES2023,DOM --noEmit src/jerusalem/profile.ts
```

All ten native tests and all six profile tests passed with Rust 1.99.1 and Node 26.13.0. The full Node suite passed 46 tests with the compiled module. Strict TypeScript, rustfmt and Clippy checks passed. A separate month-end sweep of 32,768 synthetic IDs at seed `0x41544c53` balanced all credits and portions. In one local Node run, the optimized Wasm plus TypeScript took about 0.020 ms per selected profile on average, excluding route computation and rendering. This is a developer measurement. It makes no browser frame-rate prediction.

## Integration and limitations

The lead can replace the scheduling module in the engine with `pub mod life;` and `use life as schedule;`. Both use `routine(seed, resident, seconds)` and the same zero-based resident IDs, activity codes and chronological intervals. Route home nodes should use the returned household ID. Compile the integrated engine and pass its exports to the reader.

```ts
import {createLife} from './profile.ts'

const life = createLife(instance.exports, 0x41544c53, count)
life.seek(elapsedLocalSeconds)
const selected = life.profile(residentId, 'en')
```

Use one world per Wasm instance. Ensure the same seed, count and local seconds as movement. The supported range is [0, 2678400). The adapter reads `memory`, `life_init`, `life_seek` and `life_profile`. Profiles are for inspected people. Movement calls the separate allocation-free routine function. Invalid profile IDs return null. The JS clock rejects time outside December.

Routines include travel windows, with no arrival feedback. Ledger balances, schedules, population composition, names and social ties are fictional. The histories retain ten events per query. The author ran the domain and adapter independently of the renderer. Ground and orbit views, route agreement and integration with the combined engine remain for main-thread review.

## Main-thread review

Please review the exact submitted commit, including evidence dates, December endpoints, paths and the selected-person view. The life author has no verification role.
