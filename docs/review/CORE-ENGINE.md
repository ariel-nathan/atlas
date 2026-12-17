## Claim

Closes #12

CORE-ENGINE is shared infrastructure for Jerusalem, 1 December 2026 through the start of 1 January 2027, exclusive. The engine agent authored this branch. It has no geographic ledger claim. The source brief is [docs/research/core-engine.md](https://github.com/ariel-nathan/atlas/blob/core/engine/docs/research/core-engine.md).

## Historical brief

[Access Israel, 23 March 2024](https://aisrael.org/en/useful-info/accessible-tourism/the-old-city-of-jerusalem/), opening paragraphs, and [the Hebrew University Urban Clinic presentation](https://en.urbanclinic.huji.ac.il/sites/default/files/urbanclinic/files/merav_transportation.pdf#page=4), slide 4, describe ramps, steps and varied accessibility in the Old City. The graph models steps as slower links. [Jerusalem Convention Bureau, 14 October 2026](https://conventions.itraveljerusalem.com/article/the-magic-of-jerusalem-in-q-4), “Christmas Market at the New Gate”, supports the plausibility of evening walks around the Old City. Specific market times were unconfirmed. [Murtagh et al.](https://link.springer.com/article/10.1007/s40279-020-01351-3), 2021, abstract and §4, provides a broad outdoor pace comparison. All people, street destinations and activities are synthetic.

## Implementation and tests

- Added a dependency-free Rust library, native replay example, browser WebAssembly module, rebuild script, TypeScript adapter and tests. The [engine notes](https://github.com/ariel-nathan/atlas/blob/core/engine/engine/README.md) describe the five-float layout and household integration.
- Routes follow mapped street junctions in local east and south metres. Dead ends permit return trips. Forward and reverse updates share the absolute clock. The supplied demonstration schedule can be replaced by the separately authored household module.
- All 9 native tests passed with `cargo test --manifest-path engine/Cargo.toml --locked --offline`. Both targets passed Clippy with warnings denied. The adapter passed strict TypeScript checking. All 45 Node tests passed, including 5 engine tests.
- `node tools/build-engine.mjs --check --bench` matched all 12,288 native and WebAssembly poses byte for byte. A clean build reproduced the 71,399-byte module. SHA-256 is `e610e547a88c36da5e34da97bfc69fdc877c31544209755ada2e082a1eae3dbe`.
- The final standalone synthetic-grid run on this machine measured 95th-percentile step and seek times of 0.76 and 3.79 ms at 8,192 residents, then 2.94 and 13.39 ms at 32,768. These are Node simulation timings. Simultaneous workloads increased timings in other runs. They exclude terrain, rendering and browser frame delivery.
- A separate scratch build against the life author's module and preliminary road preview exercised the integration. All 19 native tests and 5 adapter tests passed. All 7,680 sampled activities agreed with profile output and 470 sampled home calls stayed at home. That combined module and the road preview are outside this submission.

## Limitations

Street-front activity points do not identify real homes, jobs or people. Routes may be indirect, pedestrians and vehicles can overlap, and the model does not establish access, accessibility or live street conditions. Input roads and elevation come from other authors. No renderer, Amboise scene or third-party dataset changed. Orbit and street views require the main-thread integration.

## Main-thread review

Please check the sources, exact commit, reproducible module, visible street behavior, selected resident profiles and frame budget after integration. This submission records author checks only.
