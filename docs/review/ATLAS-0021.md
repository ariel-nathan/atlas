## Claim

Closes #95

**ATLAS-0021 · Jerusalem, circa 701 BCE** was authored by the `iron` agent on `history/jerusalem-iron`. The civil interval runs from `-0701-01-01` up to but excluding `-0700-01-01`. [Issue](https://github.com/ariel-nathan/atlas/issues/95) · [Claim ledger](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) · [docs/research/jerusalem-iron.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-iron/docs/research/jerusalem-iron.md)

## Historical brief

A turn in the wall crosses the footings of earlier rooms on the Western Hill. On the opposite ridge a terrace holds three rooms of Building 100. Below it the spring enclosure and the Siloam dam show how a city on steep slopes retained water.

- **West.** Geva (2003), pp. 187–195, figs. 7.3, 7.5–6, supports the 65 m turn of W555 and the truncated L.363. The later Kishle preserves another 15 m of buttressed wall, dated only broadly to Iron II. The link to a roughly 61 ha circuit and its southern edge are inferred.
- **Ridge.** IAA Area 10, phase 10/IX, figs. 2–5, and [Regev et al. (2024)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11087761/pdf/#page=8), pp. 7–8, fig. 5, support the lower rooms. Both proposed dates for the upper storey fall after 701. A mid-slope wall overlies the older access works, as in IAA A-8651 and the December 2025 report, figs. 1–3.
- **Water.** [Regev et al. (2025)](https://www.pnas.org/doi/pdf/10.1073/pnas.2510396122), pp. 1–2, figs. 1–2, date mortar inclusions at the dam to around 800 BCE. The spring enclosure has competing Middle Bronze and Iron Age interpretations. The tunnel date is treated separately.
- **Summit and surroundings.** A compact hall follows literary proportions in 1 Kings 6–7. Its plan and placement are conjectural. The sanctuary at Moẓa follows independent excavation evidence, IAA Area B, Stratum V, figs. 10–11. The northern quarry precedes the later church. Paths, roofs and cultivation are illustrative. The brief gives the full sources, geographic control table and chronology.

## Implementation and tests

- `src/jerusalem/periods/iron.ts` and `iron/` add ten original native meshes, 78 land parcels, 50 path and wall traces, two local grades and public notes. No third-party assets, runtime packages, human simulation or changes to other dates.
- Node 26.13.0 passed `node --test tests/jerusalem-period-iron.test.mjs` (4/4) and `node --test tests/*.test.mjs` (46/46 on this branch). Strict TypeScript passed for the period module with unused symbols checked. Tests cover the claim, boundaries, wall continuity, shoreline, parcel conflicts, determinism, faces, normals and 43° camera framing.
- The landmark geometry totals **209,454 vertices and 103,616 triangles**. Six warm builds after one warm-up gave a local median of 11 ms for the ten meshes and 247 ms for the lead checkout’s native reconstruction with DEM and WebAssembly. That sample generated 818 background courtyard buildings. These are local build measurements. Shared infill and timings may change.
- Read-only integration checks sampled Gihon at 657.13 m on the raw surface and 635 m after the shared correction. The dam centre changed from 639.55 to 631.26 m before local grading. All nine shoreline vertices met the illustrative 633 m grade. The western bank uses a second contour. Irregular ancient slopes and water levels remain uncertain.
- Local software previews of native geometry covered the whole circuit, each orbit camera, both faces of the western wall, the summit porch and the dam from water level. They exclude final GPU lighting and planting. For comparison with other dates, check the older Gihon passage, open ground around the later Jaffa Gate, quarry at the Holy Sepulchre and the absence of the later rectangular eastern platform.

## Main-thread review

Submitted for independent review of this head, including primary sources, WebGPU appearance at low and high angles, the shared early terrain and transitions to the Bronze Age and 30 CE scenes. No review decision is claimed by the author.
