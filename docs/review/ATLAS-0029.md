## Claim

[ATLAS-0029](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-ayyubid/docs/issues/ATLAS-0029.json) · [issue #109](https://github.com/ariel-nathan/atlas/issues/109) · [atlas-claims](https://github.com/ariel-nathan/atlas/tree/atlas-claims)

Jerusalem · owner `ayyubid` · branch `history/jerusalem-ayyubid` · 1250-01-01 through 1251-01-01 exclusive. The claim extends from 35.146° E, 31.705° N to 35.316° E, 31.849° N.

[Read the historical brief, sources and control table in docs/research/jerusalem-ayyubid.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-ayyubid/docs/research/jerusalem-ayyubid.md).

## Historical brief

The reconstruction shows Jerusalem late in 1250. Qubbat Musa has just joined the Ayyubid grammar school and the porch at the southern mosque. Outside the court, shops and churches survive among the broken edges of the city.

- Pringle, “Town Defences”, pp. 80–81, nn. 69–77, and Re’em et al., *Cornerstone* 10, article 50, Arabic pp. 520–521, disagree on the reach of the building campaigns. The events of 1219–20, 1239 and 1243–44 leave distinct possibilities. Funding in AH 645 gives no proof of a finished circuit. The lengths in `plan.ts` and broken courses in `remains.ts` are estimates. IAA report 269, figs. 4 and 7, gives a western 11.8 m base.
- The five lines above the door of Musa date it to AH 647, spanning 1249 and 1250. See the Arabic catalogue p. 78 and Archnet 2975. In `haram.ts` its north door faces the lower court. Archnet 2976 identifies the earlier school. Hillenbrand, “The Ayyubid Aqsa”, pp. 315–318, pls. 14.8–10, gives grounds to model three porch bays. Four more bays probably belong to later work.
- Liège epigraphy record 8184 locates the dated foundation panel above St Anne’s older west door in `houses.ts`. Mylod, pp. 157–158, assesses the condition of the Sepulchre after 1244. Its eastern entrance is filled in `parvis.ts`. The profile of the tower depends on later views.
- At the Monastery of the Cross, [Mylod p. 116](https://etheses.whiterose.ac.uk/id/eprint/5880/1/elizabeth_mylod_thesis_september_2013_institute_for_medieval_studies.pdf#page=130) places the change to a Sufi convent between 1268 and 1273. The church in `houses.ts` retains a Georgian setting with three east apses, low cells and a court. [Warren and Conder, p. 379](https://content.ecf.org.il/files/M00868_PEFSurveyOfWesternPalestineJerusalem1884English.pdf#page=405) document the eastern plan. The crossing at (−2152.43, 546.16) m is estimated inside the [surviving compound](https://www.openstreetmap.org/way/20216954) against Wilson and the 1945–46 survey. The 749 m grade fits the sampled foundations. The track clears even the projecting roofs by 4.68 m. The ranges and roof finish are conjectural.
- The fuller 1149 circuit and the Christian use of the Haram belong to the preceding reconstruction. The schools, fountains and repaired western court familiar in 1490 include work still to come in 1250. Other period modules are unchanged.

## Implementation and tests

The native period in `src/jerusalem/periods/ayyubid.ts` and six local helpers add 32 hand-built landmarks, 84 zones, 103 streets and paths, 22 wall traces and 33 terrain pads. The landmarks total 271,047 vertices and 137,016 triangles. No new dependencies or media. The brief credits Wilson, the Survey of Palestine, OpenStreetMap contributors and GeoNames.

The dated site is aligned in WGS84. In local metres, the Rock peaks at (407, −113). The southern prayer hall centres on (438, 89.5), and its dome stands over the end bay at (441.25, 112.69). The St Anne nave follows [way 126864879](https://www.openstreetmap.org/way/126864879) and the church marked 5 on the 1945 plan. Its eastern crossing points 22° north of east. The broken length northeast of it follows the mapped wall line on a separate, higher grade. Nabi Samwil sits over way 1302819576 at (−4812, −6189). The control table includes pixels on the rectified 1945 plan, dimensions, directions and registration error.

```sh
node --test tests/jerusalem-period-ayyubid.test.mjs
tsc --ignoreConfig --strict --allowImportingTsExtensions --target esnext --noUnusedLocals --noEmit src/jerusalem/periods/ayyubid.ts
git diff --cached --check
```

All 13 tests pass. They check the claim, polygon intersections, actual junctions, full route widths against five water polygons, a 0.14–2.35 m slice through the masonry, walls and openings, front faces, normals, scale, foundations and roof controls. The nearest road edge is 5.24 m from modelled water. Strict TypeScript passes.

The integrated read-only terrain check generated 1,242 infill buildings and 205 blocks in about 0.5–1.0 s including foundation sampling. The largest sampled foundation discrepancy was 6 cm at the northern portico. Short transitions by the western pool and patriarchal quarter reach roughly 60% grade. Individual steps, water levels, many rooflines and the reach of cultivation remain estimates.

## Main-thread review

I checked software projections above the western remains, the Haram, St Anne, the Sepulchre, the Georgian monastery and the markets, then looked down the vaulted street and toward Musa from ground level. Verify the gaps around the old approaches, the transverse roof lights and the rotunda aperture in the integrated GPU view. The main thread owns that check and the decision on this commit.

Closes #109
