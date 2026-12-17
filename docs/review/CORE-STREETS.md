## Claim

Closes #21 · CORE-STREETS · streets agent on `core/streets`

Shared building geometry for Jerusalem in December 2026. The lead owns scene placement and review. This shared issue has no separate geographic ledger cell.

## Historical brief

[docs/research/core-streets.md](https://github.com/ariel-nathan/atlas/blob/core/streets/docs/research/core-streets.md) covers the source dates, identifiers, links, evidence limits and simulation decisions.

* Levin, *The Stones of Jerusalem* (1975), p. 72 and figs. 1, 2 and 6, informs the cut-stone treatment. Davis (2002), p. 33, describes the palette, shutters and tile roofs of some interwar houses.
* The Hosh Nuseibeh and Housh El-Hilo restoration accounts inform the treatment of courts. Plan 101-0888032, §4.1 ד items 5–6, and the 17 David Yellin survey, pp. 97–99, support the iron rail and solid balcony variants.
* The Palestinian Vision study (2022), cover and PDF p. 14, informs fabric shade. The 2015 Jerusalem rooftop photograph and a December 2025 report on solar heating inform the collector and tank treatment.

These examples support recurring features. The model assigns details procedurally and makes no claim to know particular facades, businesses or households.

## Implementation and tests

* `src/jerusalem/architecture.ts` appends one building at a time to the existing mesh writer. Far views retain the footprint, roof line and open court. The middle level adds selected openings and roof equipment. Close views add sills, doors, rails, stone coping, awnings and other trim. The levels are cumulative and deterministic.
* The generator consumes plan coordinates in tangent metres and a ground function. Original geometry and synthetic unit fixtures only. The integration check used the geodata agent's preliminary OpenStreetMap and JRC-derived map under ODbL 1.0. No map data are included here.
* `node --test tests/jerusalem-architecture.test.mjs` passes nine standalone tests. `node --test tests/*.test.mjs` also passed with the optional geometry audit enabled, 50 tests total. A strict TypeScript check of the module and its imports passed with ES2023, ESNext, bundler resolution, TypeScript extensions and no emit.
* To repeat the audit, set `ATLAS_STREETS_PLAN` to an uncompressed plan JSON path or, with the geodata change present, `public/survey/jerusalem/map.bin`. Run the architecture tests again. Both input paths passed, including an isolated test with the preliminary binary decoder.
* The audit used batches of 30 buildings over synthetic slopes. For 66,289 buildings it checked 264,223 roof triangles. All faced up and had positive projected area. The greatest difference between roof projection and footprint area minus holes was 0.0213% after conversion to float32.

| Level | Mean vertices | Median | 90th percentile | Maximum |
| --- | ---: | ---: | ---: | ---: |
| Far | 32.96 | 20 | 50 | 1,712 |
| Middle | 173.94 | 194 | 199 | 1,712 |
| Close | 1,147.04 | 1,305 | 1,439 | 2,757 |

Large polygons take precedence over typical geometry budgets. A local software preview of synthetic oblique views was used to inspect shading, spacing, parapets and balconies. The integrated WebGPU views remain for the lead. This issue adds no date transitions and changes no Amboise code.

## Main-thread review

Please check the precise commit, references and attribution with the integrated map, the orbit transition and the approach to sloping streets and open courts. Ground contact is sampled, and extreme slopes can require extra downhill foundation. The method has no street orientation or neighbouring parcel data. Decorative projections can intersect adjoining facades. The lead will record the review separately.
