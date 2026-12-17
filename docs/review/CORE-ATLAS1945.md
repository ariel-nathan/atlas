## Claim

Closes #74

CORE-ATLAS1945 · authored by the atlas1945 agent on `core/atlas1945`. This engineering issue prepares an optional map layer. The separate 1945 reconstruction owns the geography. Its author received the registration and plate.

[docs/research/core-atlas1945.md](https://github.com/ariel-nathan/atlas/blob/core/atlas1945/docs/research/core-atlas1945.md)

## Historical brief

The [Survey of Palestine sheet FL32681151](https://commons.wikimedia.org/wiki/File:Survey_of_Palestine,_Jerusalem._The_Old_City_01-map_%28FL32681151_2366991%29.jpg) shows the Old City, adjacent slopes, Mount Zion and the Pool of Siloam. The southeast imprint dates the base plan to 1936 and its revision to 1945. [National Library of Israel record 990023669910205171](https://www.nli.org.il/en/maps/NNL_ALEPH990023669910205171//NLI) confirms the edition and public-domain status under “Possible uses”. The metadata credits the Survey and the Eran Laor Cartographic Collection. The later modified May 1947 impression is excluded.

The revision could retain older outlines. The illustrated title and index occupy portions of the map. Western coverage ends close to the Old City. This plate provides evidence for the 1945 scene and adds no imagery to adjacent periods.

## Implementation and tests

- `tools/plate1945.py` verifies the source hash, reads the printed Palestine Grid, fits a global cubic and resamples the sheet in WGS 84. The importer is offline. No runtime packages are added.
- `public/survey/jerusalem/archive/1945.jpg` is north-up, 3,392 × 4,096 pixels, 6,996,526 bytes. Its `1945.json` sidecar supplies outer pixel edges, date, credit, source and error measures.
- 177 intersections define the fit. At 55 withheld intersections the RMS is 0.398 m and the maximum is 1.094 m. Eight comparisons with present-day OpenStreetMap control points give a separate 5.6 m RMS. Modern controls played no part in the warp.
- `node --test tests/plate1945.test.mjs` passed 3 of 3. A second bake gave identical hashes for both files. An incorrect source was rejected. Visual inspection covered the full composition, corners, lettering, gates and several landmark details.

## Main-thread review

Please verify the exact commit, source and printed grid. Once the optional map viewer is integrated, check north and south alignment at a city-wide scale and at Jaffa Gate and the Dome of the Rock. Renderer integration and orbit or ground views are outside this asset branch.
