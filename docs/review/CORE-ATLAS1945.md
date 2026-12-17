## Claim

Closes #74

CORE-ATLAS1945 · authored by the atlas1945 agent on `core/atlas1945`. This engineering issue prepares two optional archival map layers. The separate 1945 reconstruction owns the geography. Its author received the Old City registration and plate.

[docs/research/core-atlas1945.md](https://github.com/ariel-nathan/atlas/blob/core/atlas1945/docs/research/core-atlas1945.md)

## Historical brief

The [Survey of Palestine sheet FL32681151](https://commons.wikimedia.org/wiki/File:Survey_of_Palestine,_Jerusalem._The_Old_City_01-map_%28FL32681151_2366991%29.jpg) shows the Old City, adjacent slopes, Mount Zion and the Pool of Siloam. The southeast imprint dates the base plan to 1936 and its revision to 1945. [National Library of Israel record 990023669910205171](https://www.nli.org.il/en/maps/NNL_ALEPH990023669910205171//NLI) confirms the edition and public-domain status under “Possible uses”. The metadata credits the Survey and the Eran Laor Cartographic Collection. The later modified May 1947 impression is excluded.

The revision could retain older outlines. The illustrated title and index occupy portions of the map. Western coverage ends close to the Old City.

The separate [1:10,000 series](https://commons.wikimedia.org/wiki/Category:Survey_of_Palestine_maps_of_Jerusalem_1:10,000) supplies a 6.6 km square companion map. The [library donation](https://commons.wikimedia.org/wiki/File:Jerusalem-Compiled,_drawn_and_printed_by_the_Survey_of_Palestine-2.jpg#Licensing) and the remaining five releases carry Public Domain Mark 1.0. The brief checks their dates, relates the high-resolution scans to the donations and explains the inconsistent copyright templates. Sheets 1 and 3 date to 1945, sheets 2 and 4 to 1946. The southern two of these four carry April 1949 reprint marks. Those prints could include later differences. This companion preserves context around Mamilla, the western and southern suburbs and the eastern hills. Only the first four sheets contribute pixels.

## Implementation and tests

- `tools/plate1945.py` verifies the source hash, reads the printed Palestine Grid, fits a global cubic and resamples the sheet in WGS 84. The importer is offline. No runtime packages are added.
- `public/survey/jerusalem/archive/1945.jpg` is north-up, 3,392 × 4,096 pixels, 6,996,526 bytes. Its `1945.json` sidecar supplies outer pixel edges, date, credit, source and error measures.
- 177 intersections define the fit. At 55 withheld intersections the RMS is 0.398 m and the maximum is 1.094 m. Eight comparisons with present-day OpenStreetMap control points give a separate 5.6 m RMS. Modern controls played no part in the warp.
- `tools/plate1945_wide.py` verifies four high-resolution scans and registers each sheet separately. `public/survey/jerusalem/archive/1945-wide.jpg` is 4,096 × 4,096 pixels and 8,808,944 bytes. Its `1945-wide.json` sidecar has its own bounds, provenance and errors. The original Old City files remain unchanged.
- For the wider series, 112 controls and 32 withheld crossings give 0.869 m RMS. The 15 withheld crossings visible on the final crop give 1.066 m RMS. The separate `tools/plate1945_landmarks.py` audit passed using the 15 December 2026 Geofabrik extract. Twelve modern footprint comparisons give 11.7 m RMS, including a 1.56 m difference at Mamilla Pool. The generalized church symbols and compound outlines can differ by over 20 m.
- `node --test tests/plate1945.test.mjs` passed 6 of 6. Rebuilds produced byte-identical imagery and metadata. Visual inspection covered both full compositions, corners, lettering, the four-sheet join and landmark details.

## Main-thread review

Please verify the exact commit, sources and printed grids. Once the optional map viewer is integrated, check both scales and the transition around Mamilla, Jaffa Gate and the Dome of the Rock. Renderer integration and orbit or ground views are outside this asset branch.
