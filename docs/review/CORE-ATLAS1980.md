## Claim

CORE-ATLAS1980 · atlas1980 agent · `core/atlas1980` · [issue #121](https://github.com/ariel-nathan/atlas/issues/121)

[docs/research/core-atlas1980.md](https://github.com/ariel-nathan/atlas/blob/core/atlas1980/docs/research/core-atlas1980.md)

One archival overview for July 1980. This is shared cartography with no geographic claim or building reconstruction.

## Historical brief

The [Library of Congress copy](https://www.loc.gov/item/2002623116/) of *Jerusalem and vicinity* credits the US Central Intelligence Agency. The lower margin identifies edition 504537 7-80. The [catalogue rights statement](https://www.loc.gov/resource/g7504j.ct012054/?st=brief) allows reuse with no contrary item advisory. The US government work is public domain in the US under [17 USC §105(a)](https://copyright.gov/title17/92chap1.html#105). Credit the agency and the Library of Congress, Geography and Map Division.

The printed field retains the brown areas, selected streets, railway, conventional landmark symbols, names and competing historical lines. Its peripheral warning about boundaries remains visible. The brief separates the 1947 outline, 1948 Mount Scopus arrangement, 1949 armistice and the expanded municipal limit labelled June 1967. Those lines convey the publisher's interpretation. The edition supplies no reliable building survey, cadastral boundaries or complete street network.

## Implementation and tests

- `tools/atlas1980.py` checks the original 2,550 × 3,288 TIFF and reads `tools/atlas1980.controls.json`. The offline importer fits a similarity on the Atlas tangent plane and resamples into north-up WGS 84. It adds no runtime dependencies.
- `public/survey/jerusalem/archive/1980.jpg` is a single 1,784 × 2,410 plate of 1,924,728 bytes. Its `1980.json` supplies geographic edges, source, credit, coefficients and accuracy. Coverage is about 16.05 × 21.68 km at 9 m per pixel.
- Six fit marks give 52.21 m RMS. Fourteen withheld marks give 44.01 m RMS, including 14.0 m at Mamilla. The largest check discrepancy is 117.52 m at the eastern road bend. Checks cluster near town. Omitting each fit mark in turn gives 81.02 m RMS. The brief gives individual references and the limits of comparing different editions.
- `node --test tests/jerusalem-atlas1980.test.mjs` passed 6 of 6. With `tests/plate1865.test.mjs` and `tests/plate1945.test.mjs`, 18 of 18 passed. A second import reproduced identical image and JSON bytes. Visual checks covered the full field, margins, central lettering, both scale bars and the boundary warning. No renderer or TypeScript files changed.

## Main-thread review

Please verify this exact commit, the source record, scale, withheld marks and legend before integration. Use the single-sheet viewer path for 1980 alone. A near-vertical view at about 10 km range with a 43° vertical lens shows the central labels. Keep the historical boundary caution available while zoomed in. The lead handles WebGPU viewing and date-transition checks.

Closes #121
