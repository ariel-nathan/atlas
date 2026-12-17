## Claim

[ATLAS-0038](https://github.com/ariel-nathan/atlas/issues/118) · hakawati · El-Hakawati and nearby historic buildings, Jerusalem · 1 December 2026 to 1 January 2027, end exclusive.

[Ledger assignment](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) · [Issue definition](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-hakawati/docs/issues/ATLAS-0038.json) · [docs/research/jerusalem-hakawati.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-hakawati/docs/research/jerusalem-hakawati.md)

## Historical brief

- **El-Hakawati** occupies the former al-Nuzha cinema. The [theatre's building account](https://el-hakawati.org/el-hakawati/el-hakawati-history/the-building-story/), captions for 1983 and 2020, and [Samer Al-Saber, notes 84–87](https://digital.lib.washington.edu/researchworks/bitstream/handle/1773/23359/AlSaber_washington_0250E_11564.pdf?isAllowed=y&sequence=1#page=64) support the identification and 9 May 1984 opening. [July 2026 festival coverage](https://www.jerusalemstory.com/en/blog/jerusalem-arab-film-festival-marks-sixth-year-largest-program-date-our-story-lives) documents the open court but conflicts on the old cinema's name. The [December venue listing](https://tzkrti.com/en/events/5365) confirms the current name. The [2016 exterior photo](https://english.palinfo.com/o_post/Israeli-authorities-close-Hakawati-Theater-in-J-lem/) guides the dark arched door, red grilles, terrace and patterned forecourt in `theatre.ts`. The doorway's westward orientation and upper rooms are estimates.
- **American Colony Hotel** preserves the nineteenth-century al-Husseini house. [Amiri and Wharton, figs. 4–15 and p. 258](https://sites.duke.edu/annabelwharton/files/2015/08/WhartonHomeJerusalemFinalPdf.pdf#page=18) document the old west elevation, 1926 south porch and 1965–68 northeast addition. Their deed reference supports a 1910 purchase despite an 1895 date on the hotel's site. Fig. 15D and the [hotel's courtyard description](https://www.americancolony.com/explore/gardens-in-jerusalem) support closing the missing south arm in `house.ts`. The later wing height, exact planting and terrace finishes are estimates.

## Implementation and tests

The default export in `src/jerusalem/districts/hakawati.ts` adds two native exterior meshes with shared stone, glazing, ironwork and planting helpers in `hakawati/details.ts`. All geometry is original. The brief credits © OpenStreetMap contributors, Geofabrik, JRC GHS-OBAT and Copernicus DEM. No new runtime packages or media.

| Stop | Longitude, latitude | Replace way | Approximate grade | Triangles |
| --- | --- | --- | --- | --- |
| `el-hakawati` | 35.22974, 31.78863 | 375109302 v3 | 768.69 m | 11,493 |
| `american-colony-hotel` | 35.22937, 31.78978 | 275617413 v2 | 763.42 m | 37,894 |

Both use the 15 December plan. Keep every adjoining way. The hotel point falls in the court, 5.33 m from the mapped solid. In a local registration check, only the two listed ways were replaced. The tightest street clearance is about 0.10 m over the modelled southeast bend of 350643261. The tested distance to other buildings exceeds 4.6 m at the theatre and 9 m at the hotel.

- `node --test tests/jerusalem-hakawati.test.mjs` passed 7/7. Checks include November and January exclusions, all 22 corners, actual survey and terrain bytes, skirts, street clearance, camera bounds, mesh validity and rays through the entrance recesses, courtyard and roofs.
- `node --test tests/*.test.mjs` passed 145/145 on the local rerun with file-only Git fixtures available. The sandbox first blocked two temporary repository exchanges.
- Strict TypeScript passed with `tsc --ignoreConfig --strict --target ES2023 --module ESNext --moduleResolution bundler --allowImportingTsExtensions --noEmit --skipLibCheck src/jerusalem/districts/hakawati.ts`. The staged whitespace check passed.
- Software projections covered the aerial approach, roof plan, court and close views of both portals. The main camera defaults fit the sites. A lower theatre view at range 68 m, yaw −0.905, pitch 0.32 and lift 1.8 m emphasizes the court and stage volume.

## Main-thread review

Please check this head against the brief and accepted claim, the southwest view of the theatre, the change of front at the hotel, and the corner by the curving road. The lead handles registration, the existing theatre gazetteer entry, the switch from `activities` to observations and browser WebGPU review. The source branch contains no review decision.

Closes #118
