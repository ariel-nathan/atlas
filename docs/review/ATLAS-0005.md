# ATLAS-0005 · St James and the Tower of David Jerusalem Museum

Closes #6

## Claim

The authoring agent `james` holds [ATLAS-0005](https://github.com/ariel-nathan/atlas/issues/6) on [the accepted ledger](https://github.com/ariel-nathan/atlas/blob/6fdc53376d804c84a57f6221c63d3d9a54c363b2/registry.json) for `history/jerusalem-james`. The [issue definition](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-james/docs/issues/ATLAS-0005.json) covers 35.22755° to 35.23065° E and 31.77370° to 31.77705° N, from 1 December 2026 up to but excluding 1 January 2027. The north and east edges are exclusive.

## Historical brief

[docs/research/jerusalem-james.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-james/docs/research/jerusalem-james.md) gives the dates, source links, registration, conflicting descriptions and attribution. Both landmarks synthesise evidence available for December. The museum was added during lead review inside the same claim. Neither site represents a live observation.

| Evidence | Implementation and limits |
| --- | --- |
| OpenStreetMap way 265410575 v22, 16 December 2026, and west wall endpoints | Centre at 35.22908° E, 31.77455° N and an eastward axis 2.52° south of east. The Wikidata point lies near the entrance. |
| Pierotti, 1864, plate XXXIX, portico 1 and section A–B. Verhoeven, 2014, pp. 126–128 | A three-bay west porch and the enclosed south chapel. An earlier porch may predate the nineteenth-century gallery. The dimensions of the central church exclude the larger attached envelope. |
| American Colony 1931 aerial, Matson 22145, lower right. Bukvoed 2021 skyline 0576. Bourjekian p. 14, first two photos | Eastern belfry, low arcaded drum, metal cupola and tile-framed recesses. The height, rear ornament and roof details remain approximate. |
| Peled, 17 November 2005, “נאקוס וקטשקרים”. Lee 2009 and Fallaner P0738 and P0740, 2016. Bourjekian pp. 14–15, fig. 1 | Paired sounding boards, scrollwork, cross stones and a pair of marble panels on the street side. Carving and paintings are abbreviated with original geometry. |
| Christian Information Center, 15 September 2026, Cathedral of St. James entry. Tuttle-Singer, 15 November 2026, October workshop photographs | The ceramic plaque on the street is an interpretation of a wider local craft. Four short captions point to visible architectural details across both sites. |
| OpenStreetMap relation 136164 v26, 3 May 2026. Warren and Conder, 1884, pp. 267–269. Johns, 1944, fig. 4 | Museum at 35.228° E, 31.776° N, with the large rectangular Phasael tower in the northeast and the minaret to the southwest. The old identification of the rectangular tower differs from the museum’s current name. |
| [Museum map](https://www.tod.org.il/wp-content/uploads/2023/10/MAP-ENG.pdf#page=2), p. 2, June 2023. [Renewal account](https://www.tod.org.il/en/renewal/). January 2025 photographs 149866 and 149849. June 2026 photograph 148145 | The open garden arch, stepped walks and pointed bays sit between the older stone volumes. The western terrace has glass, red banners and shade. Planting, heights, ruined masonry, furnishings and the bridge approach are approximate. |

## Implementation and tests

- `src/jerusalem/districts/james.ts` builds the cathedral, street frontage, museum and archaeological court with the existing mesh writer. Controls © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. No imported textures, copied art, runtime dependencies or changes to shared systems.
- `node --test tests/jerusalem-james.test.mjs` passed all nine tests on Node 26.13.0. They check both sides of the December boundary, all vertices against the cell, the entrance sightlines at 1.68 m, the garden arch, museum skyline, Jaffa Gate separation, banners, normals, winding, duplicate faces, material and transform restoration, colours and repeatability.
- Strict TypeScript passed for the module with `tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2023 --module ESNext --moduleResolution bundler --allowImportingTsExtensions src/jerusalem/districts/james.ts`.
- St James uses 43,626 vertices, 21,024 triangles and 1,997,328 bytes of final buffers. The museum uses 44,471 vertices, 21,879 triangles and 2,041,388 bytes. A local run of 20 builds per site after five setup builds took a median of 2.57 ms for St James and 2.05 ms for the museum. These timings measure CPU mesh construction only.
- I inspected standalone projections of both sites from several directions. For `st-james`, start at 66 m and yaw −0.78 radians. The street gate is about 33 m west of the anchor. The courtyard lies about 23 m west. For `tower-of-david`, start at 139 m and yaw −1.87. Compare the cap, stone bands, large drafted blocks, eastern portal, pavilion, stepped galleries and garden arch with their references. Both models omit interiors. Neighbour overlap, terrain, collision and WebGPU views still need the integrated scene.

## Integration notes

The museum mesh extends from −38.48 to 50.32 m east and −67.66 to 51.02 m south of its anchor. A separating line leaves at least 22.79 m between every triangle and the given Jaffa Gate centre. This checks the centre, while the integrated view will show the neighbouring mesh. The map owner should replace relation 136164, ways 126781855, 54484258 and 1392276721. Remove the first seven segments of way 511655207 between nodes 686368307 and 1404518905. Keep the continuation, way 511655205 and Jaffa Gate. This PR leaves those shared map files untouched.

## Main-thread review

The main thread will review the exact source commit and record its decision separately. This agent submission makes no independent approval claim.
