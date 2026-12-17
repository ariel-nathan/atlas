## Claim

Closes #24. Agent `survey` authored CORE-SURVEY on `core/survey` for the December 2026 Jerusalem scene. [Issue definition](https://github.com/ariel-nathan/atlas/blob/core/survey/docs/issues/CORE-SURVEY.json) and [docs/research/core-survey.md](https://github.com/ariel-nathan/atlas/blob/core/survey/docs/research/core-survey.md) accompany this shared system. No geographic claim is added to the ledger.

## Historical brief

The 2009 Jerusalem Institute publication 122, opening Hebrew abstract, describes the Old City and surrounding ridges as a common visual basin. ALECSO's Arabic guide, pp. 13–15, helps orient the Kidron and Hinnom valleys and the Mount of Olives. These sources guide inspection of the approach from orbit and views across the valley. The mesh takes heights from the supplied terrain function. Copernicus lists the main acquisitions as 2011–2015, so the source surface cannot document individual street levels in December 2026. The brief links the evidence, the vertical datum caveat and the inverse WGS84 calculation.

## Implementation and tests

`src/jerusalem/terrain.ts` generates eleven square rings from a 2.5 m grid at the centre to a 320 km outer half-width. Each vertex carries its position, area-weighted normal and geographic coordinates in decimal degrees. Finer edge samples split the adjacent coarse triangles. Call `terrainGround(rings)` before transferring the buffers to retain exact triangle heights for road, building and pedestrian contact.

The mesh uses 681,897 height calls, 692,969 vertices, 1,362,792 triangles and 38,528,512 bytes of vertex and index data. A local Node 26.13.0 run took approximately 55–70 ms on a simple planar height function, plus 1.5–3.4 ms to extract contact heights. Real elevation sampling and WebGPU draw time are separate. No third-party code or asset was added.

- `node --test tests/jerusalem-terrain.test.mjs` passed all seven tests. They check every directed edge and triangle, joined normals, heights before and after buffer transfer, full ECEF reference coordinates, seam continuity and invalid input.
- `node --test tests/*.test.mjs` passed all 47 tests in this checkout, including Amboise.
- `../../../outputs/Atlas/node_modules/.bin/tsc.cmd --noEmit --typeRoots ../../../outputs/Atlas/node_modules` passed.
- In a separate process with an artificial origin longitude of 179.99°, every triangle edge spanned less than 0.029° of longitude as the mesh crossed the date line. The renderer should wrap after interpolation.

## Main-thread review

Please review this commit with the integrated elevation, satellite images and renderer. Check the eastern skyline from the Old City, the descent toward the Dead Sea, the globe transition and road and building contact on slopes. Point contacts are exact within the model. Long straight road segments and wide level foundations may still need subdivision or local grading. No browser or date transition is exposed by this standalone module. It leaves earlier and later scenes and the Amboise pilot unchanged.
