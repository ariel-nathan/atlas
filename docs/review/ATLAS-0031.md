## Claim

[ATLAS-0031](https://github.com/ariel-nathan/atlas/issues/111) · [accepted assignment](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-railway/docs/issues/ATLAS-0031.json) · railway · Jerusalem, early November 1898. The registered interval runs from 1898-01-01 to 1899-01-01 exclusive.

The source record, chronology, model decisions, control fit and uncertainty are in [docs/research/jerusalem-railway.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-railway/docs/research/jerusalem-railway.md).

## Historical brief

[Schick’s 1894–95 survey](https://www.nli.org.il/en/maps/NNL_MAPS_JER990023679230205171/NLI) gives the city edge, village approaches and station grounds. [His 1899 report and entrance plan, pp. 2–4 and 116–118](https://archive.org/details/quarterlystateme31pale) explain the partial ditch fill, separate carriage road, shopfront changes and the new summit drive. The old bent entrance remains open. The later fountain and clock are absent.

[The station stereograph](https://www.loc.gov/item/2019694875/) and [the dedication view of the church](https://www.loc.gov/pictures/item/2019698688/) date the frontages and unfinished Muristan. The [conservation appendix, pp. 27–29](https://apps.land.gov.il/IturTabotData/nispachim/jerus/1052798/12.pdf#page=27) distinguishes the northern passenger building from later southern structures. [A. Vale, 1902, p. 329](https://upload.wikimedia.org/wikipedia/commons/0/03/A._Vale%3B_The_Jaffa-Jerusalem_Railway_%28The_Railway_Magazine_Jan-June_1902%29.pdf#page=9) gives the station photograph and rolling-stock dimensions.

[Sheet 36 of the later town survey](https://humanities-collections.exeter.ac.uk/dame/s/en/item/2355) places the turntable about 43 m west and 57 m north of the passenger hall. I used that vicinity for the smaller deck shown here. The earlier arrangement of equipment remains approximate. [The gauge chronology, pp. 11–16](https://www.tassignon.be/trains/PDF/Amis%20des%20Wagons-Lits%202024%2007%20Newsletter%20N%2022.pdf#page=13) confirms the 1.000 m gauge between inner faces. The 66 mm rail heads and tyre centres are at ±0.533 m. A correction under 5 cm aligns the building’s projected position with the tracks. The [1865 city sheet](https://commons.wikimedia.org/wiki/File:1865_Ordnance_Survey_of_Jerusalem_Old_City_full_map.jpg) and [1936 plan with 1945 revisions](https://www.nli.org.il/en/maps/NNL_ALEPH990023669910205171/NLI) inform the fork through the orchard near Dung Gate.

The [labelled photograph and Baedeker plate, figs. 5–6](https://www.zobbel.de/mepb/MEP-Bulletin_016.pdf#page=11) and [surviving frontage](https://www.openstreetmap.org/way/290812336) place the Grand New Hotel at (−278, 20), west of the adjoining lane. The five bays, cut corner and paired columns frame an open passage. Wilson’s 2,537 and 2,540 ft marks guide the uphill approach. Heights and rear wings are estimated. The street grade blends back into modern terrain, which is several metres higher farther north.

The [1900–1907 gate view, matpc.06539](https://www.loc.gov/resource/matpc.06539/) shows two awnings at the hotel. [Bruining and Zywietz, p. 14](https://www.zobbel.de/mepb/MEP-Bulletin_016.pdf#page=14) identify it as the source of fig. 5. I used the [separate close-up, matpc.15155, approximately 1920–1933](https://www.loc.gov/pictures/item/2019705935/) to check the paired columns and shop openings. Schick’s account supports the bare shopfronts in early November 1898.

## Implementation and tests

- `src/jerusalem/periods/railway.ts` and its helpers provide a self-contained scene with 31 landmarks, 139 polygons, 189 traces and 107 planned footprints. I adapted my 1912 work on enduring sites after checking the chronology. There are no imports from another period.
- All architecture is native geometry. The route and surviving controls include © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. No external imagery or meshes are shipped.
- `node --test tests/jerusalem-period-railway.test.mjs` passed 17 tests, including mesh slices at both entrances and the colony, the orchard fork, five hotel bays and open passage, rolling-stock width, gauge and rail contact, plan collisions and full approach widths at the pools.
- Strict standalone TypeScript with no emit and no unused locals passed for the new modules. The integrated terrain and WebAssembly geography replay produced 5,305 infill buildings and 513,883 triangles in 461 initial blocks. The 31 named stop meshes contain 150,795 triangles.
- Software projections checked both gate approaches, the street and church, station and colony at 22–229 m. Additional hotel projections include the approach from 11 m. The terminal sits at (−617, 1059), tangent height +3.814 m. The gate and hotel terrace follows Wilson’s 2,528.2 and 2,528 ft controls. All 839 paving triangle centres on both entrance routes cleared the terrain. The platform and shed rails have inner edges at ±0.500 m, with the driving wheels resting at 0.215 m above the yard.

## Main-thread review

Compare the new opening with the 1865 line of masonry, then check the gate roof, western Muristan, Mount Zion and station at the same locations in 1912. Please check the platform at ground level and the valley route from orbit in WebGPU. The street decorations, yard sidings, typical coach, cistern levels and smaller houses are inferred. Terrain-following track preserves the valley at regional scale but has local slopes above historical engineering limits. The browser and independent historical review remain with the lead.

Closes #111
