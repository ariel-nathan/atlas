## Claim

Closes #18

CORE-COSTUME · Contemporary resident models · authored by the costume agent on `core/costume`.

This shared component supports the Jerusalem scene for December 2026. It adds no geographic claim or placement. The issue definition is `docs/issues/CORE-COSTUME.json`.

## Historical brief

[docs/research/core-costume.md](https://github.com/ariel-nathan/atlas/blob/core/costume/docs/research/core-costume.md) records source dates, locators, design choices and limitations.

The Israel Meteorological Service summary for December 2025, tables 1 and 4 and figure 1, and the Indiana University Jerusalem handbook, page 21, informed the different winter layers. A 2018 Arabic street report from Bab al-Amud informed the long embroidered hem. The Israel Museum exhibition on modest dress and a September 2025 essay about Jerusalem headwear informed the range of covered and uncovered hairstyles. The 2026 Jerusalem yearbook, table III/10, provides age context from 2024. These sources describe different times and groups. The fictional wardrobe does not estimate clothing frequencies or identify individuals.

## Implementation and tests

`src/jerusalem/pedestrians.ts` exports `emitPedestrian` using the existing mesh writer. Two detail levels share stable IDs, metre-scale poses, planted soles and an articulated walk cycle. Close views add shaped hair, facial features, glasses, layered clothing, bags and footwear. The artist-authored surfaces require no external assets or runtime dependencies.

- `node --test tests/jerusalem-costume.test.mjs` passed five tests covering geometry, winding, budget, animation, age, identity and placement.
- `node --test tests/*.test.mjs` passed all 45 tests in this branch.
- `tsc --ignoreConfig --noEmit --allowImportingTsExtensions --target es2023 --strict --moduleResolution bundler --module esnext --noUnusedLocals src/jerusalem/pedestrians.ts` passed with TypeScript 7.0.2.
- An author sweep over 64 adult IDs and 32 walking phases at both levels measured 436–496 vertices at distance and 1,853–2,821 close up. Every pose had a grounded sole. Local software rasterization covered front, profile, rear and elevated views. Native WebGPU frame time and in-world camera transitions await integration.

The component has no world registration, date switch or changes to other sites. The caller picks the scene and controls instance placement. The feet assume level ground. Speed mismatch between animation and the caller can cause sliding. Small accessory intersections are possible.

## Main-thread review

The lead will review this exact commit, inspect the linked evidence, rerun the checks and evaluate ground and elevated views in the integrated renderer. This is the author submission.
