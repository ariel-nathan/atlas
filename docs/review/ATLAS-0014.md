## Claim

ATLAS-0014 · Jerusalem, 1149 CE · authored by the medieval agent on `history/jerusalem-medieval`. The [ledger](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) holds this agent’s [single-year assignment](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-medieval/docs/issues/ATLAS-0014.json) from 1149-01-01 until 1150-01-01 exclusive.

[Historical brief](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-medieval/docs/research/jerusalem-medieval.md) at `docs/research/jerusalem-medieval.md`.

## Historical brief

- The Sepulchre has a Romanesque eastern choir, an open-crowned rotunda, a high Calvary porch and an earlier roof belfry. [Pringle, 2022, “The church of the Holy Sepulchre”, nn. 32–34](https://doi.org/10.4000/medievalista.5625) dates the choir and altar to the rededication on 15 July. [Kelley, 2019, pp. 118–119](https://www.asau.ru/files/pdf/2273937.pdf#page=132) discusses an alternative interpretation confined to Calvary. The full tower, carved lintel panels and later alterations are omitted.
- On the eastern platform, a gilded cross rises above a lead-grey dome. The neighbouring shrine, six earlier stairs and three-bay southern porch represent an uncertain middle phase. See [Nasir-i Khusraw, Jerusalem, 1047, discussion of the six stairways](https://avande1.sites.luc.edu/jerusalem/sources/nasir.htm) and [the Met catalogue, “Claiming the Sacred Esplanade” and cat. 80](https://resources.metmuseum.org/resources/metpublications/pdf/Jerusalem_1000_1400_Every_People_Under_Heaven.pdf#page=144).
- David’s Gate leads past the grain square to a partly covered shopping street. The complete three-market rebuilding associated with 1152 is absent. [Pringle, 2022, “Houses, shops and workplaces”, nn. 49–56](https://scielo.pt/scielo.php?pid=S1646-740X2022000200011&script=sci_arttext) and [Yeger, report 26573, introduction and fig. 1](https://hadashot.iaa.org.il/report_detail.aspx?id=26573) constrain this interpretation.
- The road into the parvis runs west of the Hospital and east of the Pool of the Patriarch. [Heinzelmann and Krüger, pp. 80–82](https://journals.openedition.org/medievalista/pdf/4494#page=14) identify the Hospital’s western approach. The plan registers Mamilla to [the measured basin, p. 8](https://publication.doa.gov.jo/uploads/publications/53/ADAJ_1956_3-8-14.pdf#page=1) and shows water only at [the upper Siloam outlet, figs. 1–2](https://jamestabor.com/wp-content/uploads/2024/01/Szanton-Antiquot-2023-Siloam-and-Solomons-Pools.pdf#page=6) in the southern valley. The water extents in 1149 remain uncertain.
- The brief covers the competing phases of the Hospital, St Anne, St James, Mount Zion and the monastic sites beyond the circuit. Minor roads, individual dwellings, roof colours, field boundaries and the building stage at Nabi Samwil are illustrative.

## Implementation and tests

The 1149 module and helpers provide 17 original landmark groups, 14 grading pads, 67 land-use polygons and 90 route or wall traces within 8 km of the project origin. The assignments for earlier and later dates remain untouched. There are no new packages, imported art, people or simulation systems.

- Node 26.13.0 passed all 11 checks with `node --test tests/jerusalem-period-medieval.test.mjs`. These cover claim boundaries, exclusions, polygon separation, route connectivity, valid triangles and road centrelines through a 1.71 m horizontal slice.
- The tests also check basin registration and sweep the full width of all 90 traces against all four water polygons. The closest edge is 5.55 m from water at Mamilla. The 3.57 m approach clears the Pool of the Patriarch by 12.92 m, the Hospital by 12.36 m and the Sepulchre by 3.40 m in plan. Tests also check Goldsmiths’ street, the cloister lane and the cardo shops. Building checks include projections of the above-grade triangles.
- TypeScript 7.0.2 passed `tsc --ignoreConfig --strict --allowImportingTsExtensions --target esnext --noUnusedLocals --noEmit src/jerusalem/periods/medieval.ts`. The project’s issue validator accepted the definition.
- The 1945 plan places the Rock near (407, −113) m, the southern hall near (438, 90) and its dome over the end bay near (441, 113). Regression tests locate both roof peaks and check that the transverse roof bears on the raised southern bay. St Anne follows [way 126864879](https://www.openstreetmap.org/way/126864879), aligned to the church marked 5. The unfinished abbey at Nabi Samwil now follows [way 1302819576](https://www.openstreetmap.org/way/1302819576), 135 m west of the earlier point. See the control table in the brief for WGS84, dimensions and map pixels.
- Full-width approaches clear the revised masonry. The Kidron road follows the valley floor and the western village road clears the Ain Karem well. Integrated elevation sampling through the shared reconstruction code found a maximum 2 cm departure at the tested foundation vertices. Some local gradients by the Golden Gate and furriers’ street still reach 68–72% and imply steps. The number and spacing of stairs are unknown.
- The combined mesh has 283,222 vertices and 142,222 triangles, about 12.4 MiB in the output buffers. A local single-process sample took about 14 ms per warm build, excluding terrain, generated infill, upload and drawing.
- I inspected isolated software-rendered views of the parvis, market street, revised southern roof, St Anne and oblique landmark silhouettes. The brief covers geographic controls and provisional elevations. The main thread owns the integrated GPU view and cross-date comparison.

## Main-thread review

Please compare the south entrance and roof aperture from the parvis, the stairways and lower court against the 739 m grade, and the join between the grain market and David Street. Check the parvis road, Mamilla, the upper Siloam outlet near the shared 634 m terrain control, infill, lighting and adjacent dates against the submitted revision. The author has made no ledger review or verification entry.

Closes #67
