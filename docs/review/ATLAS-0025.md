## Claim

[ATLAS-0025, issue #105](https://github.com/ariel-nathan/atlas/issues/105) covers Jerusalem and its setting in 580 BCE. I am the assigned historical author for `ruins` on `history/jerusalem-ruins`. The [ledger](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) and [accepted issue definition](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-ruins/docs/issues/ATLAS-0025.json) bind the interval [−0580-01-01, −0579-01-01) to 35.146–35.316° E, 31.705–31.849° N.

The [historical brief](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-ruins/docs/research/jerusalem-ruins.md) is in `docs/research/jerusalem-ruins.md` in this revision. It contains the chronology, original-language references, a geographic control table, dimensions, attribution and limitations.

## Historical brief

The scene falls six or seven years after the destruction conventionally dated 586 BCE. The earlier capture in 597 belongs to a different event. [Young, JETS 47, pp. 21–22 and conclusion](https://www.rcyoung.org/articles/jerusalem.pdf#page=1) argues for 587. At this scale I leave broken floors and weathered rubble. No fires are still burning.

* On the western side of the southeastern hill, [Vaknin et al., figs. 1–2](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0237029) locate Building 100 and explain the tilted floor slabs. In `ridge.ts` one leans at 47°. The adjacent rooms follow [IAA, Area 10, phase 10/IX, figs. 2–5](https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=26474). Some debris is cut away to expose the evidence.
* Above Gihon, [Shalom et al., 2025, figs. 2–6 and discussion](https://www.sciencedirect.com/science/article/pii/S2352409X25003396) distinguish a crushed assemblage with burnt wood in 17049 from the visually clean, higher floor in 17063. Both show heating. The separate wall follows [IAA 2021, W20005, fig. 2](https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=26064) and [IAA 2025, W20005 and W108, figs. 1–3](https://hadashot.iaa.org.il/report_detail_eng.aspx?id=27736). The seventh-century fill supersedes the provisional later date for the slope. The relation between individual excavation windows is approximate.
* [Freud, Tel Aviv 50, pp. 231–235, Table 1, Stratum 9/10](https://www.tandfonline.com/doi/pdf/10.1080/03344355.2023.2246820#page=2) identifies a transitional assemblage. The limited roofs and a patched room illustrate possible activity. The dump cannot date specific houses to 580. No Western Hill roofs or rebuilt sanctuary are assumed.
* On the Western Hill, [Geva, pp. 187–200, figs. 7.5–9](https://yausha.com.br/wp-content/uploads/2024/02/Jerusalem-in-Bible-and-Archaeology_-The-First-Temple-Period-SBL-Symposium-Series.pdf#page=208) distinguishes the stripped Broad Wall from the higher corner to its north. The latter’s full plan remains open. See `west.ts`.
* The dam predates the conquest. [Regev et al., PNAS 2025, pp. 1–2, fig. 1](https://www.pnas.org/doi/pdf/10.1073/pnas.2510396122#page=1) supports a substantial buried section in `valleys.ts`. The shoreline and 633 m support below the spring are illustrative. The reconstructed Silwan cap uses [Barkay’s Hebrew measurement table, pp. 146–147](https://www.megalim.org.il/wp-content/uploads/2016/11/%D7%A7%D7%91%D7%A8-%D7%91%D7%AA-%D7%A4%D7%A8%D7%A2%D7%94-%D7%A2%D7%99%D7%95%D7%9F-%D7%9E%D7%97%D7%95%D7%93%D7%A9.pdf#page=18).
* South of Jerusalem, [Lipschits et al., fig. 10 and pp. 30–33](https://archaeo.tau.ac.il/sites/personal.tau.ac.il/files/media_server/1304/untitled%20folder/Palace_and_Village_Paradise_and_Oblivion%20%281%29.pdf#page=30) redate the gate fire at Ramat Raḥel to the Roman period. In `hills.ts` the courts follow the larger measurements panel. Roofing and preservation are inferred. At Moẓa, [Kisilevitz and Lipschits, p. 309 n. 12](https://www.telmoza.org/_files/ugd/9617d2_2526162a84a944cdb2eaea717080a798.pdf#page=9) give only tentative evidence for occupation into this period.

## Implementation and tests

The default export in `src/jerusalem/periods/ruins.ts` supplies a period using the shared Iron Age materials. The new `ruins/` directory holds the original geometry, 83 zones and 56 traces. There are 17 stops, 284,295 vertices and 131,445 authored triangles. No external assets or packages were added. All survey references and interpretations are credited in the brief.

* `node --test tests/jerusalem-period-ruins.test.mjs` passed 9 tests, including date, bounds, mesh determinism, measured plans, orientations and clearance.
* `node --test tests/*.test.mjs` passed 147 tests on the host. The sandbox alone prevented two file-only temporary Git fixtures from reaching their local repositories.
* Strict TypeScript passed with `tsc --ignoreConfig --noEmit --target es2023 --module esnext --moduleResolution bundler --allowImportingTsExtensions --strict --noUnusedLocals --noUnusedParameters src/jerusalem/periods/ruins.ts`. The staged diff passed `git diff --cached --check`.
* I checked this module with the integrated DEM and WebAssembly planner. The spring grades to 635 m and the catchment to 633 m. No visible vertex was buried by more than 7 cm. The illustrative plan had 384 fragments and 13 roofed plots. Checks found no plot crossing another, a path, a reserved site or the water. The initial geometry blocks totaled about 12.1 MB.
* Local depth-buffer projections at the story cameras, at low pitch and above the city and region showed the intended sites. These checks omit vegetation and the WebGPU interface. The eastern hillside remains steep. Terrain between excavation areas is an approximation.

## Main-thread review

Please review the exact submitted commit and source locators. In the integrated browser compare the high and low masonry at the Broad Wall and Gihon with 701 BCE, check the reduced water and narrow roofed patches, then compare the southeastern ridge with the subsequent Persian horizon when available. Please inspect the stepped eastern slope, the sharpest grading transition, at close range. The lead owns chronology registration, browser checks and the ledger decision. This submission makes no review or merge decision.

Closes #105
