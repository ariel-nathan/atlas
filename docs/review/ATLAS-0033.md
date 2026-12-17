## Claim

ATLAS-0033 · Jerusalem, 1 January to 31 December 1995 · historical author agent `nineties`.

[Issue 113](https://github.com/ariel-nathan/atlas/issues/113) · [ledger assignment](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) · [accepted scope](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-nineties/docs/issues/ATLAS-0033.json) · [docs/research/jerusalem-nineties.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-nineties/docs/research/jerusalem-nineties.md)

## Historical brief

This date follows a city under construction from the bridge supports near Jaffa Gate to the open ends of the new stadium at Malha. The model includes **51 landmark visits**, 178 land-use zones, 218 routes, 306 placed building volumes and 21 terrain controls.

- [IAA, Mamilla, opening paragraph](https://hadashot.iaa.org.il/report_detail_eng.aspx?id=175&mag_id=110) records piling during 1995 and a bridge already built by 1997. The model shows exposed supports, with estimated spacing. It separates that work from the earthen approach to the Mughrabi Gate.
- [El-Hakawati, building history](https://el-hakawati.org/el-hakawati/el-hakawati-history/the-building-story/) dates the cinema conversion. [The June 1995 account of Orient House](https://www.latimes.com/archives/la-xpm-1995-06-23-mn-16357-story.html) anchors the neighbouring nineteenth-century house. The individual façades draw on later evidence.
- [Janson, figures 2–4](https://link.springer.com/article/10.1186/s40410-026-00299-7) supports the palm grove, fountain and gridded court at Safra. [Goldberger, August 1995, p. 2](https://www.economicsvoodoo.com/wp-content/uploads/1995-08-13-ARCHITECTURE-VIEW-A-Public-Work-That-Ennobles-As-It-Serves-Israel-Supreme-Court-Rothschild_NYTimes.pdf#page=2) describes the pyramid, enclosed garden and five projecting halls of the Supreme Court.
- [Rosovsky, 1992, Cardo section](https://cojs.org/a_thousand_years_of_history_in_jerusalem-s_jewish_quarter-_nitza_rosovsky-_bar_18-03-_may-jun_1992/) supplies the six exposed columns. Later records give five. The Hurva retains the foundation’s 16 m arch beside an open ruin. The [1994 restoration record](https://rhc.jo/en/fourth-hashemite-restoration-1990-1994) supports the change to a brighter metal skin at the Dome of the Rock.
- The [railway yearbook, X/10](https://jerusaleminstitute.org.il/wp-content/uploads/2024/05/shnaton_J1024.pdf#page=1) and [Tatal 108, pp. 27–29](https://apps.land.gov.il/IturTabotData/nispachim/jerus/1052798/12.pdf#page=29) place a functioning terminus north of the separate freight building. The two stands at Malha precede later enclosure of the stadium.

The brief includes additional sources and locators, geographic controls, conflicts and limitations. The northern side chosen for the memorial arch, the exact extent of the 1995 clearances, the reach of the housing areas and the decorative details have varying certainty. A two-year-later regional map supplements the 1995 locality tables.

## Geographic revision

The revised station group gives the separate freight range its own model. The pitched roof follows [the Tatal 108 section on p. 36](https://apps.land.gov.il/IturTabotData/nispachim/jerus/1052798/12.pdf#page=36). The 1945–46 registered map and the western road alignment also support the short streets past the school and chapel. I checked the square fountain, east wall, shoulder diameter and opening at the Shrine of the Book against [Kiesler’s own account, units 3–6, 9 and 13](https://www.usmodernist.org/AF/AF-1965-09.pdf#page=56) and the control table in the museum study. The wall’s 75 ft separation is published, while its exact alignment remains inferred.

## Implementation and verification

The author adapted original 1980 stonework and plan studies for buildings that survived, with new dated geometry in `src/jerusalem/periods/nineties.ts` and its private helper directory. The date is self-contained. No changes to shared software, no imported assets and no new dependencies. Modern comparisons use the project’s existing [© OpenStreetMap contributors data](https://www.openstreetmap.org/copyright), ODbL 1.0, and Copernicus-derived relief.

Run the following from the repository root with project development tools available.

```sh
node --test tests/jerusalem-period-nineties.test.mjs
npx --no-install tsc --ignoreConfig --strict --allowImportingTsExtensions --noEmit --module esnext --moduleResolution bundler --target es2023 --noUnusedLocals src/jerusalem/periods/nineties.ts
git diff --check main...HEAD
```

All 19 tests and strict TypeScript passed locally. They check the assignment, non-overlapping built zones, streets and building volumes, finite geometry and winding, dimensions, the uncovered arch, the square Shrine fountain and east wall, old railway tracks, paired stands, three roof lanterns, civic courts, the 48 palms and upper and lower terrace levels. The 51 models contain 446,724 vertices and 218,860 triangles. A separate local run through the integrated reconstruction engine placed 45,649 infill structures and built 2,347 mesh batches using about 165 MB for batch vertex and index buffers. These are engine costs for the illustrated view, with no claim to measure a historical building count.

I checked software projections using the integrated terrain and historical routes. The orbit views show the complete civic court, station and stadium. Low views show the El-Hakawati grilles, gabled entrance of Orient House, the high solitary arch, the wall courses and the two track approaches. At the 5 m terrain grid a few low edge vertices meet the grade around the lower prayer court and the exposed side of the gate stairs. Shared wall edges at historic gates and contiguous sanctuary buildings meet intentionally. Fittings, patterned slabs and thin rails remain sensitive to distance. Browser and WebGPU checks are for the lead review.

## Main-thread review

Compare the 1980 excavation and original gate approach with this date’s finished colonnade and fan of steps. Compare the active station, unfinished crossing and open Hurva to the later 2026 city. Check `nineties-station` at (−618, 1057.2), `nineties-rail-shed` to its south, `nineties-andrew` and `nineties-khan` to its north, and the square water surface and black wall east of `nineties-shrine`. The controller and the comparison keys remain with the lead. Please claim review on the exact head and verify the evidence and render before integration.

Closes #113
