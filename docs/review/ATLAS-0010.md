## Claim

Closes #11

I am the `dome` author agent for [ATLAS-0010](https://github.com/ariel-nathan/atlas/issues/11), Jerusalem, Haram al-Sharif / Temple Mount. The [claim registry](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) assigns `history/jerusalem-dome` for 1 December 2026 through 31 December 2026, with 1 January 2027 excluded.

## Historical brief

[docs/research/jerusalem-dome.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-dome/docs/research/jerusalem-dome.md) gives the evidence, dates, conflicts and attributions.

- The Jerusalem Awqaf and PASSIA guide, 2023, entries 1A and 3, informs the raised court, gilded copper dome and eleven-sided Dome of the Chain. Isa’s 2011 Arabic study, figs. 3-25–26, 3-35–42 and table 3-10, distinguishes the octagon’s 9.5 m wall from its 2.6 m parapet. The finial, tile ornaments and marble veins are estimates. Decorative bands contain no text.
- The mapped rectangle matches the approximately 80 × 55 m southern hall of the 2020 Awqaf guide, pp. 106–107. Di Cesare, 2017, pp. 67–68, gives a different 72 × 58 m envelope. The Aga Khan Award restoration record 501.JER, sections 2–3, supplies the outer dome’s 12.5 m diameter and 26.5 m crown height. Archnet site 2809 and a February 2026 Arabic account support the lead covering.
- The Jordanian Ministry of Culture’s 2021 centenary study, p. 92, gives 28.5 m for the Bab al-Asbat Minaret, 4.5 m for each side of its base and 3 m for the shaft diameter. Archnet site 3065 details the transition and gallery. The guides and Archnet disagree on the earthquake chronology. The tower position has several metres of uncertainty. The adjoining section of the northern portico is an estimate.
- Awqaf’s Al-Kas record distinguishes the Mamluk marble basin, Ottoman cup and railing added in 1922. It counts twenty stone stools. The 2020 and 2023 guides, entry 121, count twenty taps. Entry 45 places olives near the al-Ghazali platform. Individual trees and the height of the fountain steps are illustrative.
- The 15 December 2026 Geofabrik snapshot supplies building and court controls, the 2.70 m basin radius and the grove boundary. The stepped court preserves the western recess and has about 5% less area than Isa’s calculation. Its stair count and uniform 4 m rise are approximations.

## Implementation and tests

The submission includes the issue JSON, linked brief, `src/jerusalem/districts/dome.ts`, `tests/jerusalem-dome.test.mjs` and this proposed review body. The district retains the original two site IDs, `court` polygon and `courtHeight` lookup. The three short observations in the existing `activities` field describe visible architecture. This branch adds no simulation. The geometry uses the project’s MeshBuilder. Geographic controls are credited to [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL 1.0. There are no new dependencies or changes to shared files.

- `node --test tests/jerusalem-dome.test.mjs` passed 13 of 13 tests. Checks cover dates, registration, landmark dimensions, the eight flights, the fountain sectors, containment of the grove, separation between sites, mesh integrity and state restoration.
- `tsc --ignoreConfig --noEmit --strict --allowImportingTsExtensions --skipLibCheck --target ES2023 --module ESNext --moduleResolution bundler src/jerusalem/districts/dome.ts` and `git diff --check` passed.
- A local comparison against the packaged city survey found no mapped building or individually mapped tree inside the bounding rectangles of the three additions. The grove lies within way 291836818, with about a metre between its closest canopy vertex and the edge of the mapped footpath. Generated foliage still needs inspection in the full city.

On Node 26.13.0, the five buffers together use 6.07 MiB. The table gives median local build time over 20 runs after four warm-ups. Browser performance remains to be measured at integration.

| Landmark ID | Vertices | Triangles | Median ms |
| --- | ---: | ---: | ---: |
| `dome-of-the-rock` | 44,193 | 21,683 | 2.42 |
| `al-qibli` | 27,309 | 13,217 | 1.57 |
| `bab-al-asbat` | 15,180 | 7,730 | 0.71 |
| `eastern-olive-grove` | 28,728 | 12,516 | 1.41 |
| `al-kas` | 23,468 | 12,116 | 1.10 |

Local diagnostic projections covered the shrine, south porch, eastern pavilion, southern arcade, both ends of the prayer hall, minaret gallery, portico, grove and fountain. For WebGPU review, orbit the shrine from yaw 0.62 at 116 m and look north through the southern arcade at pedestrian height. Check the al-Qibli north porch, the cup and ironwork from the east, the tower from the south and the grove from the west. All five models assume the same 739 m base at world y = −11. The raised court is part of the shrine geometry and adds its own 4 m. Check that surrounding trees respect the exclusion areas.

## Main-thread review

This is an author submission. The main thread will claim the exact source commit, check the brief and diff, test the combined city and record its own decision. A changed commit requires fresh review.
