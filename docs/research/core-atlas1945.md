# The Old City of Jerusalem on the 1945 survey revision

CORE-ATLAS1945 · atlas1945 · 16 December 2026

## Sheet and date

The Survey of Palestine compiled a large-scale plan of the Old City in [1936 under F. J. Salmon](https://www.nli.org.il/en/maps/NNL_ALEPH990025430820205171//NLI). The copy used here carries a 1945 revision based on Department of Antiquities information. The date identifies the revision, with no evidence of a comprehensive new building survey that year. Compare the imprint below the southeast border of [the digitized sheet, FL32681151](https://commons.wikimedia.org/wiki/File:Survey_of_Palestine,_Jerusalem._The_Old_City_01-map_%28FL32681151_2366991%29.jpg) with [National Library of Israel record 990023669910205171](https://www.nli.org.il/en/maps/NNL_ALEPH990023669910205171//NLI), title. A [separate impression dated May 1947](https://www.nli.org.il/en/maps/NNL_ALEPH990026549020205171//NLI) bears further changes and is excluded.

The printed scale is 1:2,500. Jaffa Gate and the citadel occupy the western edge of the walled plan (J3–K4). The Holy Sepulchre lies to their northeast (G5). East of the market marked K, the octagonal Dome of the Rock sits in an open court (G10). South of the city wall, five-metre contours trace the slopes below Mount Zion toward the Pool of Siloam (P10). The sheet offers little coverage of the growing western suburbs. The illustrated title in the northwest and the index in the southeast occupy map space. Neither depicts the terrain beneath it.

## Rights and credit

Survey of Palestine, *Jerusalem. The Old City*, 1936, revised 1945. Eran Laor Cartographic Collection (אוסף המפות ע"ש ערן לאור), National Library of Israel. The [library record](https://www.nli.org.il/en/maps/NNL_ALEPH990023669910205171//NLI) identifies the item as public domain under “Possible uses” and permits commercial reuse. The [Wikimedia Commons scan](https://commons.wikimedia.org/wiki/File:Survey_of_Palestine,_Jerusalem._The_Old_City_01-map_%28FL32681151_2366991%29.jpg#Licensing) also marks the sheet as public domain under expired Crown copyright. Commons file history identifies the 27 July 2023 upload. The overlay retains its historical names, symbols and spellings. They are evidence of the publisher's usage.

## Registration

The lower margin specifies a metric Survey of Palestine grid. Its neatline spans eastings 171400–172800 and northings 130700–132400 with 100 m intervals. The [Palestinian Land Authority's geodetic reference framework brief](https://www.pla.pna.ps/public/files/uploads/2021/09/PGRF-TOR-Revised-_final_with-changes-incorporated-05082021.pdf#page=2), p. 2, identifies the Mandate system as Palestine 1923 / Palestine Grid, [EPSG 28191](https://epsg.io/28191-1074). The plate uses the inverse Cassini–Soldner projection and [EPSG operation 1074](https://epsg.io/1074) to convert to WGS 84. The listed operation accuracy is 2 m overall, with the remarks estimating 1 m north of Beersheba.

1. Decode the JPEG at one quarter of its original width and height. The first printed grid crossing is near pixel (150, 180). Count columns east from 171400 and rows south from 132400. Exclude the cartouche and index where the grid is obscured.
2. Measure 232 crossings by searching for a narrow dark rule in each direction. Each estimate averages local brightness contrast along a 288-pixel strip. The program reserves the 55 intersections whose row and column numbers are both odd, starting at zero. Those intersections share grid lines with the fit.
3. Fit both scan coordinates as global cubic functions of the grid indices using the other 177 intersections. This accommodates paper and scan distortion while avoiding a local adjustment at every crossing. Build a 32 × 32 mesh from geographic coordinates back into the scan. Bicubic resampling gives a north-up image with approximate ground sampling of 0.425 m per pixel. The 21 m margin preserves coordinate labels. The outer border and footer are cropped.
4. Compare the reserved ink positions with the actual mesh interpolation at each projected check point. Its local derivative converts the scan displacement to metres. Root-mean-square (RMS) displacement is **0.398 m**, maximum 1.094 m. Re-reading all 55 crossings from the final JPEG gives 0.393 m RMS. These values describe the fit to ink. They exclude survey, drawing, datum and feature identification errors.

The JPEG bounds in `public/survey/jerusalem/archive/1945.json` are outer pixel edges in WGS 84 decimal degrees. For a point `(u, v)` measured right and down from the top left, use `west + u / width * (east - west)` and `north - v / height * (north - south)`. Add 0.5 to integer pixel indices to sample their centres.

## Independent comparison with modern landmarks

The following positions were read visually on the **finished** 3,392 × 4,096 image. They played no role in the fit. For comparison only, I used the 15 December 2026 control extract in the project's `tools/jerusalem-alignment.mjs`, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See `docs/research/core-alignment.md`, “Control survey”, for the extract, nodes and versions. No modern map data were drawn onto the archival sheet.

| Visible comparison point | Pixel u, v | OSM way | Separation in m |
|---|---:|---:|---:|
| Holy Sepulchre south front above courtyard | 1131, 1613 | [1022672085](https://www.openstreetmap.org/way/1022672085) | 5.80 |
| Suq al-Qattanin passage midpoint | 1995, 1710 | [291837739](https://www.openstreetmap.org/way/291837739) | 2.98 |
| St James west front, index 2 | 930, 2583 | [265410575](https://www.openstreetmap.org/way/265410575) | 7.28 |
| Jaffa Gate threshold | 624, 2039 | [391433915](https://www.openstreetmap.org/way/391433915) | 5.88 |
| Damascus Gate central front | 1248, 730 | [616186088](https://www.openstreetmap.org/way/616186088) | 4.20 |
| Dormition Church west front | 930, 3209 | [1554385230](https://www.openstreetmap.org/way/1554385230) | 8.25 |
| Church of All Nations west front, near sheet edge | 3293, 1360 | [137729554](https://www.openstreetmap.org/way/137729554) | 5.21 |
| Dome of the Rock centre | 2350, 1685 | [4709536](https://www.openstreetmap.org/way/4709536) | 2.40 |

Apply the pixel formula above and use the alignment tool's `ground` function. Compare Jaffa and the Dome to the reference longitude and latitude converted with the same function. Compare the other six to the control segment midpoints in metres. Across eight distances the RMS is **5.6 m**. This second diagnostic is tied to the measured edition and recorded separately in the metadata. It reflects both maps' uncertainties, changes of fabric and the difficulty of locating the same wall or passage point. In particular the church near the east margin is only partly visible. The sample cannot establish cadastral accuracy.

## Rebuild

The offline importer was run on Python 3.12 with NumPy 2.5.5, Pillow 13.0.0 and pyproj 3.8.0. Download the [original scan](https://upload.wikimedia.org/wikipedia/commons/1/1e/Survey_of_Palestine%2C_Jerusalem._The_Old_City_01-map_%28FL32681151_2366991%29.jpg) into scratch outside the repository. It is 380,213,763 bytes and its SHA-256 is `4ba7619a500eefedfeab9845528668e281a802c109d7c8dd74b18a3039b6492c`. The importer rejects any other file. From the repository root run the following commands with a suitable local path.

```sh
python tools/plate1945.py /path/to/FL32681151.jpg
node --test tests/plate1945.test.mjs
```

An optional `--out` directory keeps a verification run separate. Two builds produced identical JPEG and JSON bytes in this environment. JPEG encoder versions can change the digest. The Node regression test ties nine independently remeasured ink positions to the shipped JPEG by SHA-256. Remeasure before accepting a replacement.
