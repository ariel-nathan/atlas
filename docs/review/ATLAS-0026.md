## Claim

ATLAS-0026 · Jerusalem around 100 BCE · agent author `hasmonean` on `history/jerusalem-hasmonean`

[Issue #106](https://github.com/ariel-nathan/atlas/issues/106) · [Ledger](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) · [Assignment](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-hasmonean/docs/issues/ATLAS-0026.json) · [docs/research/jerusalem-hasmonean.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-hasmonean/docs/research/jerusalem-hasmonean.md)

The civil year runs from −0100-01-01 to −0099-01-01, exclusive. Coordinates lie within 35.146–35.316° E and 31.705–31.849° N. The brief includes a table of the 14 comparison points, their scale and the assumptions behind each view.

## Historical brief

- The 250 m square court in `summit.ts` follows [Patrich and Edelcopp 2013](https://cris.huji.ac.il/en/publications/four-stages-in-the-evolution-of-the-temple-mount/), abstract, and [Middot 2.1](https://www.sefaria.org/Mishnah_Middot.2.1?lang=bi). An earlier square with a separate southern extension is also possible. The porch, fabric and four stair flights are inferred. The view leaves out the later Royal Stoa and western bridge.
- [Geva 2014](https://www.academia.edu/13037871/Jerusalems_Population_in_Antiquity_A_Minimalist_View_Tel_Aviv_41_2014_131_160), pp. 143–145 and Fig. 5, provides an overall area check for `paths.ts`. The circuit covers about 66 ha with gaps closed. The Second Wall could date later. [Arbel 2009](https://hadashot.iaa.org.il/Report_Detail_eng.aspx?id=1012&print=all), A-5445, Figs. 1–3, and [Zelinger 2010](https://hadashot.iaa.org.il/report_detail_eng.aspx?id=1530&mag=), Area M, W2061, guide the south turn in `zion.ts`. The model combines short fragments. Full elevations and links between them are uncertain.
- In `water.ts`, [Regev et al.](https://doi.org/10.1073/pnas.2510396122), Fig. 1, place the dam centuries before this scene. [Szanton et al.](https://cityofdavid.org.il/hamra/), text before Fig. 6 and Stratum 3A–B, place the stairs later. The upper and lower levels are illustrative. [‘Adawi 2014](https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=9551), Figs. 2, 6 and 7, documents the section and eastward fall of the northern channel. Its construction date rests on limited evidence.
- In `ridge.ts` the Baris and high house are proposals based on Josephus, *Antiquities* XV.11.3–5 and XX.8.11. [Weksler-Bdolah 2024](https://hadashot.iaa.org.il/Report_Detail_eng.aspx?id=26534), Stratum V, W124, grounds the modest housing group. In `stone.ts` the two rock tombs use a debated early date, compared in [Weiss 2026](https://www.academia.edu/171244313/Weiss_2026_Jewish_Necropolis_and_Burial_Customs_in_Seleucis_and_Hasmonean_Palestine_Kasion_), pp. 528–532. [Be’eri and Levy 2011](https://hadashot.iaa.org.il/report_detail_eng.aspx?id=1813), Stratum VIII, supports the workshop. [Spiezer et al. 2026](https://doi.org/10.30965/21967954-bja10086), Table 1, anchors the outlying groups in `land.ts`. Individual sites within their 167–63 BCE horizon may have different dates.

## Implementation and tests

The default period and its helpers use the native geometry writer. No shared files, dependencies or third-party assets changed. `places.ts` supplies geographic frames. `craft.ts` supplies original stone, timber and courtyard details. There are 127 zones, 76 route sections, 12 individual low stone rooms and 14 landmark assemblies. The assemblies total 238,816 vertices and 120,378 triangles.

- `node --test tests/jerusalem-period-hasmonean.test.mjs` passed 8 tests. They check bounds and date, controls, developed land, wall and route clearances, the square court, separate water levels, mesh winding and cost.
- `node --test tests/*.test.mjs` passed 146 tests. The isolated Git fixtures required an unrestricted rerun.
- Strict TypeScript passed for the entry point with unused symbols checked, ES2023 target, ESNext modules, bundler resolution and TypeScript extension imports. The source uses the existing stone courtyard style.
- Offline reconstruction against the lead checkout’s elevation field, early Kidron and lower valley grades, terrain mesh and WebAssembly planner succeeded. Software projections covered each close approach, the shrine facade and city overviews. The last treads of all four reconstructed court entrances meet the ground. The modern surface and the reconstructed earlier topography still limit the precision of these joins.

## Main-thread review

This is an author submission. The lead will check the evidence and renderer at the submitted commit. Compare the southern circuit, Gihon, the dam and the square sanctuary with the earlier ridge and the later 30 CE scene. The full browser view, shared styles and date registration belong to that review.

Closes #106
