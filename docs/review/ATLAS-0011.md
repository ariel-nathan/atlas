# ATLAS-0011 · Jerusalem around 30 CE

## Claim

Closes #64

Agent author `temple` submits the [Second Temple Jerusalem assignment](https://github.com/ariel-nathan/atlas/issues/64) on `history/jerusalem-temple` against `main`. The [issue definition](../issues/ATLAS-0011.json) bounds the scene to 35.146–35.316° E and 31.705–31.849° N. The period begins on 0030-01-01 and ends before 0031-01-01 in the catalogue. [The assignment ledger](https://github.com/ariel-nathan/atlas/tree/atlas-claims) records the exclusive claim for this year.

## Historical brief

The full [docs/research/jerusalem-temple.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-temple/docs/research/jerusalem-temple.md) distinguishes excavated fabric, ancient accounts, modern controls and illustrative design.

| Visible choice | Evidence and uncertainty | Files under `src/jerusalem/periods/temple/` |
| --- | --- | --- |
| Tapering stone platform, raised eastern porch, double colonnades and tall southern nave | Avigad in *Jerusalem Revealed*, pp. 14–16. Josephus, *Antiquities* XV §§411–416 and *War* V.5.2–6. The position of the inner chamber over the summit rock is one hypothesis. | `controls.ts`, `platform.ts`, `sanctuary.ts` |
| Narrow upper crossing and a partly finished street below | Regev et al. 2020, strata 7C–7B, date widening to 30–60 CE. Szanton et al. 2019, Area S and pp. 160–162, discuss the coin of 30/31 CE beneath paving. The scene chooses the early bridge phase and invents the breaks in the flags. | `platform.ts`, `valley.ts`, `routes.ts` |
| Western palace, houses and a quarry near the later Holy Sepulchre | Bahat and Broshi, “Excavations in the Armenian Garden”, opening and footnote. *War* V.4.3–4. Broshi 1999 pp. 10–11. Stasolla 2024, Figs. 3–4. The hall plan and date of individual garden beds remain open. | `palace.ts`, `houses.ts`, `rock.ts` |
| Open bank at Gihon, terraced plots and the First Wall uphill | Shukron, Uziel and Szanton 2013, W100 and Installation 106. Szanton and Uziel 2015, Stratum 5. Chalaf and Uziel 2024, A-8445. Geva 2014, Figs. 5–6. The pit may postdate 30 CE, and the crops and boundaries are illustrative. | `gihon.ts`, `plan.ts`, `routes.ts` |
| Mount Zion street and southwestern turn | [Schöpf et al. 2021](https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=25903&mag_id=133), Figs. 2 and 4. [Vieweger et al. 2020](https://publications.dainst.org/journals/aa/article/download/2625/7116), §16, reports the 6.7 m street. [Vieweger 2024](https://bibleinterp.arizona.edu/sites/bibleinterp.arizona.edu/files/2024-09/Vieweger%20Jerusalem%202_0.pdf#page=2), Fig. 2, distinguishes two roughly parallel dates. Arbel A-5445 and Zelinger A-5023, W2061, constrain the southern limit. The exact year of the slab surface, rebuilt opening and street frontage is uncertain. | `sill.ts`, `controls.ts`, `plan.ts`, `routes.ts` |
| Twin pools and a separate southern hollow | Van Kooten 2025 p. 30 on the five walks. Szanton, Vukosavović and Berko 2025, Figs. 5–9, on the termination of the northern steps. A former all-round stepped reconstruction is omitted. | `basins.ts` |
| Two wall circuits, fringe on Bezetha, eastern rock memorials and hill settlements | Broshi 1999 pp. 4–8 and *War* V.4.1–2. Zissu and Abadi 2024, Figs. 22–23. Spiezer, Zelinger and Zissu 2026, Fig. 1 and discussion. The northern bend, secondary lanes and detached farms are schematic. | `plan.ts`, `routes.ts`, `rock.ts` |

## Implementation and tests

- `src/jerusalem/periods/temple.ts` exports one period with twelve selectable sites. It uses 76 zones, 70 route and wall traces, nine level patches and two individual rural masses. Original procedural geometry shares the mesh writer through `stone.ts`. No package, external model, image, source map or change to shared viewer files is included.
- The tangent controls put the 14.2 ha enclosure near 35.2354° E, 31.7780° N. The separate portico and sanctuary meet at one grade. The modern surface is only a proxy. At Birkat el-Hamra a 628.56 m support now sets the lower landing at the reported 630.25 m. The two approach traces meet their respective stairheads. At Gihon the shared terrain aligns the spring with a 635 m reference. The local grades and water levels are illustrative.
- Correcting the former southwest line to pass the excavations puts about 75 ha inside the first circuit when the entire sanctuary is counted. This exceeds Broshi’s estimate by about 10 ha. The footprint including the northern extension is about 87 ha. The discrepancy and competing alignments are documented in the brief.
- All 52 tests passed with Node 26.13.0 using `node --test tests/*.test.mjs`. The twelve focused checks in `tests/jerusalem-period-temple.test.mjs` cover time and bounds, simple polygons, ward overlap, the two Mount Zion controls, pavement width and slope, route clearances, enclosure dimensions and registration, continuity of the ascent, the open bank at Gihon, the Siloam landing and stairheads, local terrain slopes at the kerbs and southern stairs, transformed mesh data, winding, stack balance and the vertex budget.
- Scoped TypeScript passed with `tsc --noEmit --ignoreConfig --strict --noUnusedLocals --noUnusedParameters --allowImportingTsExtensions --target es2023 --module ESNext --moduleResolution bundler --skipLibCheck src/jerusalem/periods/temple.ts`.
- The twelve models use 284,608 vertices and 140,516 triangles. In a local Node check, a combined build and buffer copy took 26.2 ms initially and 14.2–20.3 ms on eleven repeats. This excludes terrain, infill and GPU rendering.
- I inspected ten integrated views. A level surface buried the southern stretch of the ascent and the approaches beneath the portico. Both now use the shared viewer’s optional `Landmark.footing` support. I sampled both sites across the shared terrain triangles and checked revised software previews. I also checked Gihon and Siloam in software against the shared relief. The two routes end within 0.1 m vertically of their top steps in that build. I checked five additional Mount Zion projections with the integrated relief, WebAssembly house planner and route builder. The upper stone surface clears the ground by about 0.07–0.19 m at sampled vertices. Final WebGPU views and time switching remain for the lead to verify. Compare Gihon with the earlier scenes and the summit, western palace, quarry and Siloam with 570 CE.

## Main-thread review

The lead will review the exact source commit, check evidence and placement, and inspect the integrated aerial and ground views before any decision on the ledger. This agent submission carries no independent approval.
