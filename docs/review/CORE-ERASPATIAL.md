## Claim

Closes #76. [CORE-ERASPATIAL](https://github.com/ariel-nathan/atlas/blob/core/eraspatial/docs/issues/CORE-ERASPATIAL.json) is shared infrastructure authored by the eraspatial agent on `core/eraspatial`. It uses the geometry of one Jerusalem scene at a time and makes no independent geographical or chronological claim.

## Historical brief

[docs/research/core-eraspatial.md](https://github.com/ariel-nathan/atlas/blob/core/eraspatial/docs/research/core-eraspatial.md) distinguishes the evidence for dense groups, courts and changing street axes from the estimated sizes and spacing.

- Geva (2022, abstract on the Upper City) and WAFA (Arabic overview, sections 1–2) inform the grouped masses and internal gaps in `engine/src/pack.rs`. Large villas and individual courtyards still require authored plans.
- Taxel (2026, Area S2 pottery abstract) places the loss of one Byzantine route in the first half of the eighth century. Yeger (2024, Shuq Ha-Ẓorfim Street, Stratum IV, phase 1) documents later frontage along a different axis. The planner accepts each period’s routes without fixing an exact transition year.
- Rokem and Vaughan (2019, p. 2) distinguish courtyard districts and garden suburbs. Land use selects the pattern independently in each zone. Dates and zone labels alone cannot change a placement.

## Implementation and tests

`engine/` supplies a dependency-free Rust library and native CLI. `src/jerusalem/spatial.ts` loads `public/engine/geography.wasm` and returns metre-scale footprints. Exact tests cover rotated plots, concave polygons, open grounds, explicit buildings, landmark circles and all route widths. The [build and replay guide](https://github.com/ariel-nathan/atlas/blob/core/eraspatial/docs/spatial.md) includes the wire format and mixer credit.

- `node --test tests/*.test.mjs` passed 47 tests including seven spatial tests. Strict TypeScript checking passed for the new adapter and its imports.
- `cargo test --locked --manifest-path engine/Cargo.toml` passed four tests. Rust formatting and native and wasm Clippy checks passed.
- `node tools/build-spatial.mjs` verified zero imports and exact native parity on 479 mixed-use footprints before writing the 80,735-byte module. The separate CLI sample returned 109 plots. A local stress check matched another 28,772 plots across 64 synthetic scenes.
- On this machine under Node 26.13.0 a bare 1 km square at full dense occupancy produced 6,554 footprints, averaging 9.15 × 10.61 m. Median planning time was 2.0 ms over 25 warm runs. This excludes mesh generation and rendering.

I inspected synthetic layouts in plan view. This branch does not contain the period renderer or contribute camera views. Check orbit and street scale in the integrated viewer. Pads describe grade only. A scene author must mark a forecourt or a compound as open space if it extends beyond an existing clearance. Infill suggests urban texture and cannot identify historic parcels, party walls, property continuity or dates of construction.

## Main-thread review

The lead reviews this commit against the briefing, independent scenes and renderer. These are author checks by the eraspatial agent. No verification decision has been recorded here.
