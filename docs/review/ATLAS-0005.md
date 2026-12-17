# ATLAS-0005 · St James and the Armenian Quarter

Closes #6

## Claim

The authoring agent `james` holds [ATLAS-0005](https://github.com/ariel-nathan/atlas/issues/6) on [the accepted ledger](https://github.com/ariel-nathan/atlas/blob/6fdc53376d804c84a57f6221c63d3d9a54c363b2/registry.json) for `history/jerusalem-james`. The [issue definition](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-james/docs/issues/ATLAS-0005.json) covers 35.22755° to 35.23065° E and 31.77370° to 31.77705° N, from 1 December 2026 up to but excluding 1 January 2027. The north and east edges are exclusive.

## Historical brief

[docs/research/jerusalem-james.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-james/docs/research/jerusalem-james.md) gives the dates, source links, registration, conflicting descriptions and attribution. The building represents a synthesis of evidence available in December, with no live observations.

| Evidence | Implementation and limits |
| --- | --- |
| OpenStreetMap way 265410575 v22, 16 December 2026, and west wall endpoints | Centre at 35.22908° E, 31.77455° N and an eastward axis 2.52° south of east. The Wikidata point lies near the entrance. |
| Pierotti, 1864, plate XXXIX, portico 1 and section A–B. Verhoeven, 2014, pp. 126–128 | A three-bay west porch and the enclosed south chapel. An earlier porch may predate the nineteenth-century gallery. The dimensions of the central church exclude the larger attached envelope. |
| American Colony 1931 aerial, Matson 22145, lower right. Bukvoed 2021 skyline 0576. Bourjekian p. 14, first two photos | Eastern belfry, low arcaded drum, metal cupola and tile-framed recesses. The height, rear ornament and roof details remain approximate. |
| Peled, 17 November 2005, “נאקוס וקטשקרים”. Lee 2009 and Fallaner P0738 and P0740, 2016. Bourjekian pp. 14–15, fig. 1 | Paired sounding boards, scrollwork, cross stones and a pair of marble panels on the street side. Carving and paintings are abbreviated with original geometry. |
| Christian Information Center, 15 September 2026, Cathedral of St. James entry. Tuttle-Singer, 15 November 2026, October workshop photographs | Five fictional local activities and a ceramic panel refer to worship, library use, neighbours and pottery. No assumed attendance or identified business. |

## Implementation and tests

- `src/jerusalem/districts/james.ts` builds the cathedral, court and street frontage with the existing mesh writer. Controls © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. No imported textures, copied art, runtime dependencies or changes to shared systems.
- `node --test tests/jerusalem-james.test.mjs` passed all five tests on Node 26.13.0. They check both sides of the December boundary, all vertices against the cell, the entrance sightlines at 1.68 m, normals, winding, duplicate faces, material and transform restoration, colours and repeatability.
- Strict TypeScript passed for the module with `tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2023 --module ESNext --moduleResolution bundler --allowImportingTsExtensions src/jerusalem/districts/james.ts`.
- The model uses 43,626 vertices and 21,024 triangles in 1,997,328 bytes of final buffers. A local run of 20 warmed builds after five setup builds took about 2.4 ms per build at the median. This measures CPU mesh construction only.
- I inspected standalone mesh projections from the southwest, northwest, east and above, plus the road, courtyard and porch. Start from the supplied 66 m orbit, yaw −0.78 radians. For a ground view facing east, use the gate about 33 m west of the anchor, then the court about 23 m west. The chapel interior is outside this reconstruction. The road remains clear in the model. Neighbour overlap, terrain, collision and live WebGPU views need the integrated scene.

## Main-thread review

The main thread will review the exact source commit and record its decision separately. This agent submission makes no independent approval claim.
