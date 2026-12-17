# ATLAS-0034 · National Library of Israel

## Claim

Owner `library` submits `history/jerusalem-library` against `main` for [issue #114](https://github.com/ariel-nathan/atlas/issues/114). The [accepted registry](https://github.com/ariel-nathan/atlas/blob/0bef4eb6178119b3084b6fec945483099a18e2fd/registry.json) and [issue definition](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-library/docs/issues/ATLAS-0034.json) cover Jerusalem from 1 December 2026 up to 1 January 2027, end exclusive. The editing bounds are 35.196–35.209° E and 31.775–31.7815° N.

The [research brief](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-library/docs/research/jerusalem-library.md) is `docs/research/jerusalem-library.md`. It gives the controls, chronology, source comparisons and attributions.

## Historical brief

The [library’s history](https://www.nli.org.il/en/at-your-service/who-we-are/library-history) dates its previous Givat Ram home to November 1960 and its move to this site to 2023. [Herzog & de Meuron, project 426](https://www.herzogdemeuron.com/projects/426-national-library-of-israel/) explains the curved envelope above five glazed volumes and the change of level between Kaplan and Ruppin.

The [May 2022 construction report, p. 11](https://www.nli.org.il/media/17410/building-report-nli-construction-update-may-2022.pdf#page=11) describes the photovoltaic field. The [December 2023 overhead photograph by Chezki Mozes](https://commons.wikimedia.org/wiki/File:New_National_Library_of_Israel_Complex_4_(cropped1).jpg) supports the heights, curve and approximate 46.5 m outer disk. The [2024 stone dossier, pp. 2–10 and 19–20](https://www.naturalstoneinstitute.org/default/assets/file/awards/pinnacles/2024_national_library_of_israel_jury_review.pdf#page=2) informs the cut stone and deep apertures. July 2025 views by Israel Preker, PikiWiki Israel, show the [curved shoulders](https://commons.wikimedia.org/wiki/File:134489_jerusalem_national_library_PikiWiki_Israel.jpg) and [glazing below the eastern screen](https://commons.wikimedia.org/wiki/File:134490_jerusalem_national_library_PikiWiki_Israel.jpg). The approach canopy stands in front of the recessed entrance.

## Implementation and checks

- `src/jerusalem/districts/library.ts` builds one public exterior in metres using the native mesh writer. The footprint, sloped glazing, rounded stone relief, canopy, two paving levels, trees and planted terraces are original geometry. No external runtime dependencies or images are included.
- [OpenStreetMap way 1056806872 v7](https://www.openstreetmap.org/way/1056806872/history/7) supplies the corners. The light-well focus is 35.2031789, 31.7767947, about 78 m south of the former atlas marker. Map controls © OpenStreetMap contributors under ODbL. The atlas Copernicus terrain gives 29.32 m above the local datum there.
- `node --test tests/jerusalem-library.test.mjs` passed 17 tests. The eight existing source-library tests remain intact. Nine new tests check dates including 30 November and 1 January, map alignment, determinism, mesh winding, roof intersections, cut stone depth, paving, approaches and the orbit camera. The public-research page also generated and validated in a temporary directory.
- Strict TypeScript passed with `tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2023 --module ESNext --moduleResolution bundler --allowImportingTsExtensions src/jerusalem/districts/library.ts`. The staged whitespace check passed.
- The mesh measures 136,554 vertices, 86,052 triangles and 6,494,784 bytes. A local 25-build run after warm-up gave a median near 19 ms. Software projections checked Ruppin, the Kaplan entrance, the short south end, double north ribbons and the aerial view on the 20 m terrain grid.

## Main-thread review

Prefer `national-library` at 192 m, yaw −0.70, pitch about 0.48. Check the sloping disk from above and rounded openings from the south apron. The Ruppin approach meets the canopy footprint. Retain the `footing` callback, both roads, the mapped footways and plaza. The current city extract contains no overlapping building. Replace only 1056806872 if present in a future extract. Consolidate the duplicate gazetteer stop and convert the branch’s `activities` field to `observations` in integration.

The roof heights and secondary light, specific aperture distribution, glass reflections and planting are approximations. The month is a reconstruction from dated evidence. It does not establish current conditions. No interior or wider park artwork is included. The lead’s integrated browser and GPU review on this exact revision remains pending.

Closes #114
