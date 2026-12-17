## Claim

[ATLAS-0031](https://github.com/ariel-nathan/atlas/issues/111) · [accepted assignment](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-railway/docs/issues/ATLAS-0031.json) · railway · Jerusalem, early November 1898. The registered interval runs from 1898-01-01 to 1899-01-01 exclusive.

The source record, chronology, model decisions, control fit and uncertainty are in [docs/research/jerusalem-railway.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-railway/docs/research/jerusalem-railway.md).

## Historical brief

[Schick’s 1894–95 survey](https://www.nli.org.il/en/maps/NNL_MAPS_JER990023679230205171/NLI) gives the city edge, village approaches and station grounds. [His 1899 report and entrance plan, pp. 2–4 and 116–118](https://archive.org/details/quarterlystateme31pale) explain the partial ditch fill, separate carriage road, shopfront changes and the new summit drive. The old bent entrance remains open. The later fountain and clock are absent.

[The station stereograph](https://www.loc.gov/item/2019694875/) and [the dedication view of the church](https://www.loc.gov/pictures/item/2019698688/) date the frontages and unfinished Muristan. The [conservation appendix, pp. 27–29](https://apps.land.gov.il/IturTabotData/nispachim/jerus/1052798/12.pdf#page=27) distinguishes the northern passenger building from later southern structures. [A. Vale, 1902, p. 329](https://upload.wikimedia.org/wikipedia/commons/0/03/A._Vale%3B_The_Jaffa-Jerusalem_Railway_%28The_Railway_Magazine_Jan-June_1902%29.pdf#page=9) gives the station photograph and rolling-stock dimensions.

## Implementation and tests

- `src/jerusalem/periods/railway.ts` and its helpers provide a self-contained scene with 31 landmarks, 139 polygons, 187 traces and 107 planned footprints. I adapted my 1912 work on enduring sites after checking the chronology. There are no imports from another period.
- All architecture is native geometry. The route and surviving controls include © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. No external imagery or meshes are shipped.
- `node --test tests/jerusalem-period-railway.test.mjs` passed 15 tests, including mesh slices at both entrances and the colony, rolling-stock width and rail contact, plan collisions and full approach widths at the pools.
- Strict standalone TypeScript with no emit and no unused locals passed for the new modules. The integrated terrain and WebAssembly geography replay produced 5,312 infill buildings and 690,692 triangles in 459 initial blocks. The 31 named stop meshes contain 149,978 triangles.
- Software projections checked both gate approaches, the street and church, station and colony at 22–229 m. The terminal sits at (−617, 1059), tangent height +3.814 m. The gate and hotel terrace follows Wilson’s 2,528.2 and 2,528 ft controls. Both routes sit above the sampled terrain.

## Main-thread review

Compare the new opening with the 1865 line of masonry, then check the gate roof, western Muristan, Mount Zion and station at the same locations in 1912. Please check the platform at ground level and the valley route from orbit in WebGPU. The street decorations, yard sidings, typical coach, cistern levels and smaller houses are inferred. Terrain-following track preserves the valley at regional scale but has local slopes above historical engineering limits. The browser and independent historical review remain with the lead.

Closes #111
