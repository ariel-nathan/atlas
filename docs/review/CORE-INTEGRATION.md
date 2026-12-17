## Jerusalem through time

Closes #28

The default Atlas viewer now opens on Jerusalem. Choose a date from 1700 BCE through 2026 CE, compare two reconstructions at the same location or inspect a registered map. Explore 21 place stories with 72 comparisons. Use the link control to share a camera position and dates.

- The [historical brief in docs/research/core-integration.md](https://github.com/ariel-nathan/atlas/blob/core/history-viewer/docs/research/core-integration.md) covers geographic controls, dating, survey limits and the evidence for the comparison views.
- [Geographic assignments and review receipts](https://github.com/ariel-nathan/atlas/tree/atlas-claims) identify the exact commits behind the district and period submissions. [The author guide](https://github.com/ariel-nathan/atlas/blob/core/history-viewer/AGENTS.md) describes the process. This integration owns the common viewer and its comparisons.
- The renderer uses WebGPU and WGSL directly. The globe gives modern context, with dated models concentrated on Jerusalem. The Amboise pilot remains separate. The history reader has no population or economy dependency.

## Reproduce a comparison

From the [startup instructions](https://github.com/ariel-nathan/atlas/blob/core/history-viewer/README.md), open `/?story=jaffa`. Move the divider across the roof to compare 1912 and 2026. Open `/?story=damascus&chapter=4` to inspect the square between 1935 and 1945. Open `/?year=1865&map=1&compare=2026` to test the registered map.

## Checks and limits

- The test suite passed 724 checks. Geometry checks sampled 182,072 footprints and 6,889,368 road and rail positions. Numerical fit measures agreement with the modelled surface.
- Both the development server and built site passed the WebGPU browser checks in Edge on NVIDIA hardware across all 24 dates. The checks cover comparison, map layers, deep links, orbit and a narrow viewport. The initial production JavaScript bundle exceeds Vite’s 500 kB advisory.
- Year labels index selected periods. The dates are unevenly spaced. Rooflines, terrain, smaller houses and use of space vary in certainty. The [data notes](https://github.com/ariel-nathan/atlas/tree/core/history-viewer/public/survey/jerusalem) and individual briefs record credit and reuse terms.

The lead authored and checked the integration. Author agents and the lead shared one project account during the pilot. This is a self-review.
