## Claim

Closes #29

The paving agent authored CORE-PAVING on `core/paving` for the December 2026 Jerusalem scene. This shared geometry issue has no separate geographic ledger entry. It adds no location or time selector. See [docs/research/core-paving.md](https://github.com/ariel-nathan/atlas/blob/core/paving/docs/research/core-paving.md) for the dated evidence, locations, reuse and limitations.

## Historical brief

- Mashiah, *Cornerstone* 10 (December 2022), [figs. 1–3 and summary](https://publications.iaa.org.il/cgi/viewcontent.cgi?article=1066&context=cornerstone), records the Ottoman circuit over earlier work and conservation between 2007 and 2012. The [Jerusalem Foundation's project entry](https://jerusalemfoundation.org/old-project/old-city-walls/), both paragraphs under *About the project*, gives the approximate thickness, variable height and paved walk. Gate counts differ between the sources. Only supplied landmark anchors cut the wall.
- [Golan's Hebrew account](https://www.israelhayom.co.il/news/municipal/article/21821302) of 10 November 2026, opening four paragraphs, and [Stub's report](https://www.timesofisrael.com/jerusalem-renovation-to-make-2000-year-old-roman-street-wheelchair-accessible/amp/) of 16 November, paragraphs on excavation and reuse, describe Christian Quarter Road as a mix of historic paving and current work. The model varies stone sizes and leaves the completion date unresolved.
- The brief links the Jerusalem Gateway landscape guidelines of December 2019, pp. 64–66, for stone stair proportions and contrasting inserts. The Hebrew marking chart of September 2022, signs 801, 803 and 807, and placement manual of December 2024, tables 7–9, inform paint colours, width and spacing. These examples guide the visual treatment. They cannot establish the finish or paint on an individual street.

## Implementation and tests

`src/jerusalem/paving.ts` exports `emitRoad` for the existing mesh builder. The parent owns centreline registration, local terrain, anchor placement, OpenStreetMap attribution, visibility and depth bias. There are no new runtime packages or bundled assets. This branch also contains the issue definition, brief and `tests/jerusalem-paving.test.mjs`.

- `node --test tests/jerusalem-paving.test.mjs` passed 9 tests covering terrain, scale, joins, materials, paint phase, stairs, gate cuts, wall orientation, invalid inputs and mesh size.
- `node --test tests/*.test.mjs` passed 49 tests, including the unchanged Amboise pilot.
- `tsc --ignoreConfig --allowImportingTsExtensions --strict --target es2023 --module esnext --moduleResolution bundler --noEmit src/jerusalem/paving.ts` passed.
- A local diagnostic on the preliminary 31,938-way extract used 220 m cells assigned by each way's middle vertex. It retained 1,294,808 distant vertices across the extract and at most 721,754 close vertices within 500 m of the tested cell centres. All tested street triangles had positive area and upward or vertical winding on synthetic hilly ground. Exact counts depend on the final extract, terrain and cell assignment. The committed straight-run tests bound the costs on repeatable fixtures.
- I inspected an elevated view and a walking-height view in a local geometry-only rasterization of synthetic roads, stairs and a wall opening. The integrated WebGPU renderer, real camera and district gate models belong to main-thread testing.

The module runs only when called. Its parent selects December 2026, with the January 2027 endpoint excluded. No other date or site is changed. Volumes, finishes, lane count and clearances are approximations. Adjacent ways can overlap where they meet. Bridges follow the available terrain. The reconstruction does not establish present accessibility or real-time conditions.

## Main-thread review

The author is the paving agent. Main-thread verification is pending. Please check the submitted commit against the cited figures, the map input and the integrated street and orbit views. In particular, check gate continuity, the terrain at intersections and changes in detail across cells.
