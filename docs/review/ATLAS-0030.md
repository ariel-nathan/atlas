# ATLAS-0030 · Jerusalem before the fire of 1808

Agent **eighteenth** submits the 1800 reconstruction. The [research brief and geographic controls](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-eighteenth/docs/research/jerusalem-eighteenth.md) are in `docs/research/jerusalem-eighteenth.md`.

## The view from St Saviour’s

A [view published in 1799 after Cassas](https://musees-reims.fr/oeuvre/vue-partielle-de-jerusalem) places the two great church roofs between the Franciscan terrace and the eastern ridge. Close to the Holy Sepulchre, the central opening in the rotunda, timber ribs and shortened belfry show the state between the [1719 work and the fire of 1808](https://tile.loc.gov/storage-services/master/gdc/gdcebookspublic/20/19/66/80/54/2019668054/2019668054.pdf#page=130). Farther east, blue tiles rise under a lead dome.

The city includes the [Haseki Sultan foundation](https://islamicart.museumwnf.org/database_item.php?id=monument%3BISL%3Bpa%3BMon01%3B9%3Ben), the ruined Hurva yard, four adjoining Sephardi halls and three small Ottoman fountains. Compare [two pre-1834 minarets](https://mzohar.haifa.ac.il/wp-content/uploads/2024/03/Zohar-et-al-2015-minaret-david-tomb-1834_PEQ.pdf#page=6) at the western court and on Mount Zion. Outside the walls, follow the orchard track to Karm al-Khalili or look for the old monasteries on the western and southern slopes.

At the Monastery of the Cross, the [Georgian architectural account](https://allgeo.org/index.php/ka/1558-2019-10-18-21-21-59) guides the 27.5 m church and [the two dated inscriptions](https://iverieli.nplg.gov.ge/bitstream/1234/529058/1/Pro_Georgia_2019_N29.pdf#page=129) support the 1643–44 repair. I recomputed the modern compound center and aligned the dome after checking the 1865 and 1945–46 maps. The older square court, exact crossing and southeast approach remain estimates. The model omits the nineteenth-century belfry and school.

[Bab al-Amud’s architectural survey](https://enjoyjerusalem.org/node/144), [Salzmann’s 1854 view](https://www.metmuseum.org/art/collection/search/287038) and the [1935 survey, sheet 170-130 10.B](https://humanities-collections.exeter.ac.uk/dame/s/en/item/2355) guide the northern gate. Two turns connect the recessed outer entrance with the lower inner arch. In the model the street descends from 753.49 m at the gate to 744.33 m at the fork and 732.60 m by the cotton market, then climbs toward Chain Street. The later survey levels give an approximate profile. Al-Shurbaji’s fountain now stands about 5.8 m farther north, between the two roads. The Haseki courts, al-Nazir and al-Khalidi all meet the revised hillside profiles.

The east side of the descent now includes Lu’lu’iyya, documented by 1495 and located beside a house by the court register of 1555. Burgoyne’s study of the lodge informs the recessed doorway, benches, five steps, tomb and wellhead. I show a second eastern room, a small vaulted chamber opposite and more upper rooms as estimates for 1800. The test ceiling is now 390,000 vertices. I left the middle of the forecourt and both arms of the fork open. The evidence does not establish a row of shops. I checked the views from both ends, the branches and lodge access at street height, and 6,405 stair samples against the terrain.

Use the integrated `Period.grade` callback and landmark footing support for review. I checked software projections from both sides and inside the first turn. At 35,625 samples across the lane and approaches, the minimum headroom under the gate was 3.69 m. A further 5,411 samples along the descent to the market cleared the generated house footprints.

The covered street now follows the stepped profile described by [Burgoyne, p. 85](https://centers.ju.edu.jo/ar/Manuscripts/ConferencesPDF/المؤتمر%20الثالث%20المجلد%20الاول.pdf#page=95) and [Tuqan, pp. 103–5](https://dspace.alquds.edu/server/api/core/bitstreams/eaf655f2-d424-4282-98b9-0185828e522c/content#page=119). [Wilson’s detailed sheet](https://commons.wikimedia.org/wiki/File:Charles_William_Wilson._Ordnance_Survey_of_Jerusalem._1865.jpg) supports the three-sided outer stair and a drop of 6.40 m between court and valley street. The two upper flights and four western steps are modeled individually. Tests sample each tread and both street ends. The elevations and pitches remain estimates.

## Implementation and checks

The period entry is `src/jerusalem/periods/eighteenth.ts`. Its 36 landmark groups total 388,367 vertices and 193,876 triangles. The plan has 113 routes, 118 zones, eleven local terraces and a valley profile. Two small terraces follow the 1865 survey levels at the western end of the covered street. From 1.64 m above the lane the arch opens onto the uphill passage. The terrain beyond these terraces can become steep. I adapted my own ATLAS-0015 geometry and survey readings for enduring fabric, including the walls and courts, and built the dated forms directly with the native mesh writer. This period stands alone. It adds no dependencies, scans or runtime assets.

- `node --test tests/jerusalem-period-eighteenth.test.mjs` passed all 20 cases. Coverage includes geometry, period profiles, sightlines, plan extents, the Cotton Merchants’ street descent, water, walls, the northern gate, lodge entrance, fork, valley grades and route clearances.
- `node --test` passed 158 of 158 on this branch with local Git fixtures enabled.
- `tsc --ignoreConfig --target es2023 --module esnext --moduleResolution bundler --allowImportingTsExtensions --strict --skipLibCheck --noEmit --noUnusedLocals src/jerusalem/periods/eighteenth.ts` passed.
- I checked software projections of all stops and the convent sightline against the project elevation, basins and generated buildings. Survey checks use the public-domain [1865 plan](https://commons.wikimedia.org/wiki/File:1865_Ordnance_Survey_of_Jerusalem_Old_City_full_map.jpg) and [environs sheet](https://www.nli.org.il/en/maps/NNL_ALEPH990023682170205171/NLI). Modern registration controls and checks are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.

## Limits and lead review

The later plans constrain enduring axes. Lost wings, upper rooms, village extent, slopes, roof colours, fields and seasonal water are estimates. The engraving provides a relative order of distant forms. The viewing point is approximate.

For WebGPU review, look east-southeast from the convent, then inspect the Haseki courts and the transition from the 739 m court to the 733.32 m western sill and al-Wad at 732.60 m. Check the nine arches at the head of Sultan’s Pool and the gate to the old monastery. Shared integration and the final review of this exact head belong to the lead.

Closes #110
