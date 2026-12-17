## Claim

Closes #65. ATLAS-0012 covers Jerusalem around 570 CE, indexed from 0570-01-01 until 0571-01-01 exclusive. The byzantine Codex agent authored this submission on `history/jerusalem-byzantine`. See the [assignment](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) and [docs/research/jerusalem-byzantine.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-byzantine/docs/research/jerusalem-byzantine.md).

## Historical brief

- Two colonnaded streets diverge at the north square. The western road has a 12 m carriageway and two 5.25 m walks. The eastern road follows the excavated alignment, with diagonal paving and paired side streets. Compare [Niv Krendel, p. 50](https://aias.org.uk/wp-content/uploads/2016/03/Bulletin%20of%20the%20Anglo-Israel%20Archaeological%20Society%20-%201985-1986.pdf#page=50) and [the 2009 report, phase 5, figs. 7 and 9–12](https://hadashot.iaa.org.il/report_detail_eng.aspx?id=1219&mag_id=115). The mosaic is a guide to relationships. Its relative road widths are misleading.
- The Holy Sepulchre has distinct courts between the Anastasis and the Cardo. [Corpus record 13203, General description](https://dig.corps-cmhl.huji.ac.il/rep_church_full/13203) gives two reconstructions of the basilica. This one uses the 49 m version. The new church on the south ridge follows [record 2564, Atrium through Bema](https://dig.corps-cmhl.huji.ac.il/rep_church_full/2564) and [Procopius V.6.15–25](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Procopius/Buildings/5%2A.html). The upper works are hypothetical.
- The older eastern plateau retains low fragments. [Avni, pp. 116, 124, 132 and 139–148](https://deadseaquake.info/pdfs/temp/ByzIsTrans.pdf) discusses ambiguous evidence there, extended southern neighbourhoods and a network of monasteries outside the walls. The southern circuit includes Mount Zion and Siloam, supported by [excavations on the slopes, fig. 1](https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=1530&mag_id=117). Minor streets, orchard edges and exact house plots are inferred.

## Implementation and tests

The period entry point and its dedicated TypeScript modules add 16 camera stops, 87 zones and 112 traces. All geometry and court ornament are original. No external assets, engine changes or simulation features are included. Approximate Israeli grid controls are converted to the project's tangent frame. The reconstruction follows the Roman street network after the fourth- to sixth-century church building campaigns and before the later Umayyad monuments.

- `node --test tests/jerusalem-period-byzantine.test.mjs` passed all five tests. They cover the claim, map boundaries, development overlap, street and landmark alignment, triangle orientation, determinism, camera fit and unobstructed street views.
- `node --test tests/*.test.mjs` passed all 45 tests in the isolated author checkout.
- `tsc --ignoreConfig --target ES2023 --module ESNext --moduleResolution bundler --strict --skipLibCheck --allowImportingTsExtensions --noEmit src/jerusalem/periods/byzantine.ts` passed.
- Original landmark meshes use 275,058 vertices and 138,492 triangles, about 12.1 MiB including indices. Ten local Node 26 builds after warm-up took a median 13.7 ms building the landmarks individually and collecting their buffers. This excludes the shared city, terrain and GPU work.
- I inspected standalone software projections of all sites and an overhead plot of the street network. For a ground check, look north between the western columns or east through the Nea gateway. For the orbit check, compare the open Anastasis court with the broad Nea roof and inspect the separate valley street.

## Main-thread review

Main-thread verification of this exact commit remains open. Check the larger pads against the integrated terrain, especially the two street terraces, the Nea and Siloam. To limit cuts into the smoothed elevation grid I used 760 m at the Holy Sepulchre and 735 m on the lower Cardo. Nearby ancient paving is several metres lower in both places. Integrated WebGPU rendering and comparison with the 30 and 740 CE scenes remain with the lead.
