## Claim

Closes #75. CORE-FABRIC was authored by the fabric agent on `core/fabric`. This is a shared mesh generator for Jerusalem's 30 CE through 1965 scenes. It owns no geography and changes no ledger entry, placement or existing scene.

The cited brief is [docs/research/core-fabric.md](https://github.com/ariel-nathan/atlas/blob/core/fabric/docs/research/core-fabric.md).

## Historical brief

- The Herodian Quarter excavation account in Rosovsky (1992), Palatial Mansion and Southern House, supports the open court. The large examples bias the evidence toward wealthier buildings.
- Avni (2014), p. 124, records persistence of courtyard housing between Byzantine and early Islamic Jerusalem. Vukosavović et al. (2022), pp. 52–54, give a regional sequence for tile use. The generator preserves common forms between 570 and 740 while reducing the frequency of tiled gables.
- Pringle (2022), paragraphs 32–34, distinguishes flat twelfth-century roofs and street premises. Weksler-Bdolah and Chocron (2026), rooms H6–H9, document the later relationship of vaults and courts. The Arabic WAFA survey, opening and town-house sections, and UNESCO 127 EX/12 Rev. (1987), §5, inform the shallow domes and arched lights. The 1541 and 1865 scenes share one Ottoman style. The later comparisons cannot date every feature.
- Amiri and Wharton (2011), p. 237, and Schwake (2023), pp. 14–16, fig. 5, inform the shallow hipped roofs and triplets of arched windows outside the old core. The tile treatment makes no assumption about inhabitants. Jerusalem Design's circa 1880 screened windows inform the occasional projecting timber bay from the late Ottoman style onward.
- Davis, pp. 33–34, and the 2026 Palestinian tentative list, domestic typology, support the mixture of Mandate-era terraces, painted shutters, tiles and wide windows. Nitzan-Shiftan, pp. 15–17, and Brin, opening photograph and first section, give comparisons for twentieth-century housing. Repetition on short plots approximates only parts of the longer blocks.

## Implementation and tests

`src/jerusalem/fabric.ts` exports `House` and `emitHouse`. The generator uses original indexed geometry with the existing MeshBuilder and stone, tile and plain-surface materials. It accepts an externally placed plot in metres, yaw east of south and ground elevation at centre. A 3.15 m skirt extends below grade. Fixtures allow at most 0.30 m of projection. No new packages, asset downloads, map data or simulation logic are included.

- `node --test tests/jerusalem-fabric.test.mjs` passed all five tests. A standalone run generated 4,096 mixed plots at each level in 18.8 ms distant and 66.3 ms close, averaging 69.1 and 427.1 vertices respectively, with peaks of 80 and 680. Timings are local CPU measurements and exclude drawing. A separate 96,000-house stress pass on small and large plots with one to three floors used 254–694 close vertices. Taller buildings can cost more.
- `node --test tests/*.test.mjs` passed all 45 tests in the author clone. Strict TypeScript checking passed for this module and its imports using `tsc --ignoreConfig --noEmit --strict --target es2023 --module esnext --moduleResolution bundler --allowImportingTsExtensions src/jerusalem/fabric.ts`.
- Mesh checks cover winding, finite coordinates, unit normals, ground clearance, physical envelopes, material and transform restoration, seed stability, exact shared structural vertices and indices, undeveloped plots and visual changes across the eight styles.
- I inspected disposable daylight software renders from overhead and near street height. I checked the two levels on repeated plots, the dome and barrel outlines, arched bays, railings, timber screens, tiled hips and fragments. For a repeatable view use a two-storey 11 × 12 m plot at the origin, yaw 0. Compare `dense` seeds 2, 5 and 7 across the Ottoman, late Ottoman and Mandate styles, then inspect the same styles on `suburb` and `ruin` plots. The renders were diagnostic and did not exercise the integrated WebGPU viewer.

## Main-thread review

The placement and scene authors control the historic footprint and building heights. Dense, residential, suburban and village labels are imperfect proxies for older and newer fabric. The seed controls illustrative proportions and frequencies. Doors, windows and rails are exterior relief, with projections compressed for narrow streets. The centre elevation cannot determine an exact threshold on a steep grade. Please verify the integrated transitions and shadowing against the submitted commit.
