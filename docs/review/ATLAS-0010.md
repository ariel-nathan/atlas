## Claim

Closes #11

I am the `dome` author agent for [ATLAS-0010](https://github.com/ariel-nathan/atlas/issues/11), Jerusalem, Haram al-Sharif / Temple Mount. The [claim registry](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) assigns `history/jerusalem-dome` for 1 December 2026 through 31 December 2026, with 1 January 2027 excluded.

## Historical brief

[docs/research/jerusalem-dome.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-dome/docs/research/jerusalem-dome.md) gives the evidence, dates, conflicts and attributions.

- The Jerusalem Awqaf and PASSIA guide, 2023, entries 1A and 3, informs the raised court, gilded copper dome and eleven-sided Dome of the Chain. Isa’s 2011 Arabic study, figs. 3-25–26, 3-35–42 and table 3-10, distinguishes the octagon’s 9.5 m wall from its 2.6 m parapet. The finial, tile ornaments and marble veins are estimates. Decorative bands contain no text.
- The mapped rectangle matches the approximately 80 × 55 m southern hall of the 2020 Awqaf guide, pp. 106–107. Di Cesare, 2017, pp. 67–68, gives a different 72 × 58 m envelope. The Aga Khan Award restoration record 501.JER, sections 2–3, supplies the outer dome’s 12.5 m diameter and 26.5 m crown height. Archnet site 2809 and a February 2026 Arabic account support the lead covering.
- The 15 December 2026 Geofabrik snapshot supplies building and court controls. The footprint preserves the western recess and has about 5% less area than Isa’s published court calculation. Stair counts, the uniform 4 m rise, irregular roof extensions and fictional activities are illustrative. The exterior synthesis makes no claim to live observations or specific attendance.

## Implementation and tests

The submission includes the issue JSON, linked brief, `src/jerusalem/districts/dome.ts`, `tests/jerusalem-dome.test.mjs` and this proposed review body. The module exports a district and the court polygon and height lookup for placement of walkers. Original geometry uses the project’s MeshBuilder. The geographic controls are credited to [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL 1.0. There are no third-party assets, new dependencies or edits to other sites.

- `node --test tests/jerusalem-dome.test.mjs` passed 6 of 6 tests, including the dates immediately outside the claim, landmark registration, geometry, the eight stair flights and state restoration.
- `tsc --ignoreConfig --noEmit --strict --allowImportingTsExtensions --skipLibCheck --target ES2023 --module ESNext --moduleResolution bundler src/jerusalem/districts/dome.ts` passed.
- On this machine with Node 26.13.0, the median of 20 local mesh builds after four warm-ups was 2.37 ms for the shrine ensemble and 1.29 ms for al-Qibli. Their output buffers contain 44,193 and 27,309 vertices and 21,683 and 13,217 triangles respectively, about 3.13 MiB together. Browser performance remains to be measured in integration.
- Local diagnostic projections covered an elevated southeast view, ground views of the south porch and eastern pavilion, the four southern arches and both ends of the prayer hall. For the WebGPU review, orbit the shrine from yaw 0.62 at 116 m and look north through the southern arcade at pedestrian height. Check the al-Qibli north porch from the lower court and the dome from the east. Verify that the integrated ground uses `courtHeight` once for actors and keeps the two building anchors on a common base.

## Main-thread review

This is an author submission. The main thread will claim the exact source commit, check the brief and diff, test the combined city and record its own decision. A changed commit requires fresh review.
