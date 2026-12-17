## Claim

Closes #97. Agent author **mamluk** submits [ATLAS-0023](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-mamluk/docs/issues/ATLAS-0023.json) for late Mamluk Jerusalem in 1490 CE. The [atlas-claims ledger](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) reserves 1490-01-01 through 1491-01-01 exclusive. The geographic box is 35.146–35.316° E and 31.705–31.849° N.

The [source brief and geographic control table](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-mamluk/docs/research/jerusalem-mamluk.md) are in `docs/research/jerusalem-mamluk.md`.

## Historical brief

* [Mujir al-Din, divisions 63](https://khzanah.com/books/1657/text/ar/63), [64](https://khzanah.com/books/1657/text/ar/64) and [65](https://khzanah.com/books/1657/text/ar/65) describes seven aisles, eight stairways, a lead exterior over the Dome of the Rock and measurements of the court. See `haram.ts` and `rock.ts`. The exterior mosaic colours and lesser domes are approximate.
* [The Ashrafiyya portal and its inscription of 887 AH](https://islamicart.museumwnf.org/database_item.php?id=monument%3BISL%3Bpa%3BMon01%3B8%3Ben&pageT=N), [Archnet 1757, upper hall](https://www.archnet.org/sites/1757) and [Archie Walls, figs. 1–5 and reconstructed section](https://www.academia.edu/86731456/THE_MADRASA_AL_ASHRAFIYYA_JERUSALEM_ITS_DECORATED_STONES_REUSED) support the upper gallery in `qaytbay.ts`. Both proposed destruction dates, 1496 and 1545, are later. The lantern and side ranges are inferred.
* [The three Cotton Hall inscriptions and site description](https://islamicart.museumwnf.org/database_item.php?id=monuments%3BISL%3Bpa%3BMon01%3B6%3Ben) support the 95 m passage and thirty roof lights in `streets.ts`. [The 1488 Hebrew letter](https://historynet.cet.ac.il/pages/item.asp?item=3457) and [the judge’s list of streets, western complex and ten entrances](https://khzanah.com/books/1657/text/ar/69) inform `town.ts` and `plan.ts`. The wall gaps and west arch represent a possible condition before the 1530s rebuilding.
* [The 1486 church print](https://collections.lacma.org/object/13921) and [Verhoeven, pp. 116–130](https://tile.loc.gov/storage-services/master/gdc/gdcebookspublic/20/19/66/80/54/2019668054/2019668054.pdf#page=131) inform `sepulchre.ts` and `abbeys.ts`. The tall bell tower, open cone and smaller medieval churches distinguish this date. Roof heights remain estimates.
* [Zelinger, A-5895, fig. 5 and closing discussion](https://hadashot.iaa.org.il/report_detail_eng.aspx?id=1669) supports a medieval aqueduct crossing in `valleys.ts`. Four excavated arches, a 1320 dedication known from photographs and a much later count of nine leave the height and complete outline uncertain.

## Implementation and tests

The default export in `src/jerusalem/periods/mamluk.ts` owns only 1490. Its subdirectory includes original native mesh code and hand-drawn zones and routes. No new runtime dependency, external asset, agent behaviour or transaction system. The 1864–65 Wilson city sheet is public domain. The shared calibration and Mamilla check use © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The monastery check also credits [GeoNames](https://www.geonames.org/about.html). The brief gives exact locators, source limitations and 28 placement controls.

* `node --test tests/jerusalem-chronology.test.mjs tests/jerusalem-period-mamluk.test.mjs` passed 9/9. The seven period tests include district overlap, date and box constraints, roof openings, separate wall lengths, aqueduct joins and indexed mesh validity.
* `tsc --ignoreConfig --noEmit --strict --target ES2023 --module ESNext --moduleResolution bundler --allowImportingTsExtensions --skipLibCheck --noUnusedLocals --noUnusedParameters src/jerusalem/periods/mamluk.ts` passed using the project compiler.
* The landmark set contains 296,442 vertices and 146,092 triangles. The local reconstruction with the project DEM and WebAssembly planner produced 28 custom sites and 1,968 surrounding building masses from 95 zones and 119 traces. The latter are illustrative. No inference about population follows.
* The revised Siloam path stops 3.86 m northwest of the small upper pool, leaving at least 1.9 m clear of the coping after allowing for width and end cap. [Szanton, 2023, fig. 1 and entries 1–2](https://jamestabor.com/wp-content/uploads/2024/01/Szanton-Antiquot-2023-Siloam-and-Solomons-Pools.pdf#page=1) distinguishes the upper pool at the tunnel outlet from the lower depression. The shoreline test covers all four basins. Only the elevated channel ends of the Sultan’s Pool bridge cross a rim by design. The updated worker put the Siloam support at about 634.5 m and generated the same number of buildings with either path endpoint.
* I checked projected meshes with the worker terrain around the eastern precinct, western entrance, church and bridge, and at human scale looking into the Cotton Hall and up at carved doors. Both ends of the aqueduct now meet the level crossing. The preview used plain lighting and omitted planted trees. House footprints and exact roof colours remain conjectural.

Compare the standing circuit of **1149**, the surviving approaches of **1490** and the rebuilt perimeter in **1541**. Other dates, the claim ledger and shared code are unchanged.

## Main-thread review

The lead should review the submitted head in the live WebGPU viewer. Useful stops include the raised court from the east, the off-centre school gallery behind the fountain, the Cotton Hall at eye level, the south forecourt of the church and the upper pool from the south. The first and last of these are especially sensitive to terrain grading.
