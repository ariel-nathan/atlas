# The Old City of Jerusalem on the 1945 survey revision

CORE-ATLAS1945 · atlas1945 · 16 December 2026

This brief covers two archival layers. The first is the 1945 Old City revision. The [companion series](#companion-sheet-series-for-the-wider-city) extends across the built city and its surrounding hills.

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

## Companion sheet series for the wider city

The separate *Jerusalem* topographical series at 1:10,000 covers the city and surroundings in six sheets. The National Library of Israel contributed [1](https://commons.wikimedia.org/wiki/File:Jerusalem-Compiled,_drawn_and_printed_by_the_Survey_of_Palestine-1.jpg), [2](https://commons.wikimedia.org/wiki/File:Jerusalem-Compiled,_drawn_and_printed_by_the_Survey_of_Palestine-2.jpg), [3](https://commons.wikimedia.org/wiki/File:Jerusalem-Compiled,_drawn_and_printed_by_the_Survey_of_Palestine-3.jpg), [4](https://commons.wikimedia.org/wiki/File:Jerusalem-Compiled,_drawn_and_printed_by_the_Survey_of_Palestine-4.jpg), [5](https://commons.wikimedia.org/wiki/File:Jerusalem-Compiled,_drawn_and_printed_by_the_Survey_of_Palestine-5.jpg) and [6](https://commons.wikimedia.org/wiki/File:Jerusalem-Compiled,_drawn_and_printed_by_the_Survey_of_Palestine-6.jpg) to Wikimedia Commons in 2015. Their English and Hebrew descriptions date the survey series to 1945–46. Each file's Licensing section carries the Public Domain Mark 1.0.

Sheets 1–4 meet at easting 170000, northing 131000. The bottom right imprints on 1 and 3 read 1945, those on 2 and 4 read 1946. Sheet 2 specifically notes 1940–45 survey and revision in its lower left margin. The Hebrew lines below the English imprints on 3 and 4 date these impressions to April 1949. Treat them as later prints of the indicated survey editions. There may be differences from the first printings. The south pair, sheets 5 and 6, extends into the Bethlehem area beyond the intended crop. The year 1945 in the filenames associates this visibly dated companion with the reconstruction. It does not date all streets, buildings or impressions.

The Survey of Palestine cites Ordinance 16 of 1924 beneath the lower left neatline. The [ordinance preamble](https://www.wipo.int/wipolex/en/legislation/details/2377) extends the Copyright Act 1911 to Palestine. [Section 18](https://www.legislation.gov.uk/ukpga/Geo5/1-2/46/section/18/enacted) provides a 50-year term from first publication for government works. See also the [2005 HMSO response concerning overseas reproduction](https://lists.wikimedia.org/pipermail/wikipedia-l/2005-May/022055.html) and [Israel's Copyright Act, sections 36 and 42–43](https://www.wipo.int/wipolex/en/text/495410) on state works. The library's six direct releases and the original imprints support public-domain reuse. Some later high-resolution uploads display a US federal employee template. The Mandate survey's own imprint contradicts that description, so the template is excluded from the rights evidence.

### Sources and construction

The [Commons gallery](https://commons.wikimedia.org/wiki/Category:Survey_of_Palestine_maps_of_Jerusalem_1:10,000) lists the full-size scans under National Library of Israel record 990023676690205171, Eran Laor Cartographic Collection. I compared each with the corresponding library donation linked above. At 320 × 320 the grayscale correlations exceeded 0.999 on all four. The donated scans retain the same imprints, grid, stamps and margins. The later high-resolution files below are the importer inputs. The library catalogue itself returned an access error during this check, so the attribution and rights evidence above use the accessible releases.

| Sheet and position | Library scan and date information | Full JPEG input |
|---|---|---|
| 1 · northwest | [FL25568034](https://commons.wikimedia.org/wiki/File:Survey_of_Palestine,_Jerusalem_01_%28FL25568034_2367669%29.jpg) · 1945 | [14,780 × 16,093](https://upload.wikimedia.org/wikipedia/commons/0/0a/Survey_of_Palestine%2C_Jerusalem_01_%28FL25568034_2367669%29.jpg) |
| 2 · northeast | [FL25568035](https://commons.wikimedia.org/wiki/File:Survey_of_Palestine,_Jerusalem_02_%28FL25568035_2367669%29.jpg) · 1946 | [13,672 × 15,040](https://upload.wikimedia.org/wikipedia/commons/e/ee/Survey_of_Palestine%2C_Jerusalem_02_%28FL25568035_2367669%29.jpg) |
| 3 · southwest | [FL25568036](https://commons.wikimedia.org/wiki/File:Survey_of_Palestine,_Jerusalem_03_%28FL25568036_2367669%29.jpg) · 1945, reprinted April 1949 | [14,300 × 17,532](https://upload.wikimedia.org/wikipedia/commons/2/20/Survey_of_Palestine%2C_Jerusalem_03_%28FL25568036_2367669%29.jpg) |
| 4 · southeast | [FL25568037](https://commons.wikimedia.org/wiki/File:Survey_of_Palestine,_Jerusalem_04_%28FL25568037_2367669%29.jpg) · 1946, reprinted April 1949 | [14,182 × 17,282](https://upload.wikimedia.org/wikipedia/commons/c/cc/Survey_of_Palestine%2C_Jerusalem_04_%28FL25568037_2367669%29.jpg) |

The 6.6 km square crop runs from E 167900 to 174500 and N 128300 to 134900. It retains Lifta, the Jaffa Road approach, Mamilla, the walled city, Mount Scopus, the Mount of Olives, the German Colony and Talpiot. The cropped view prioritizes urban detail over the series' more distant countryside. Detail within the walls is generalized, with the smaller lanes often lost to hatching. The 1:2,500 plate supplies the finer street plan.

The importer measures 36 intersections of the printed kilometre grid on each full sheet. Starting from the northwest corner and numbering columns and rows 0–5, it holds out interior crossings on both diagonals. Each sheet has its own 28-point cubic fit. The eight withheld crossings per sheet give 0.913, 1.020, 0.578 and 0.902 m RMS respectively. The pooled **0.869 m RMS** in `errorMetres` measures registration to paper across 32 checks. The worst residual is 1.522 m.

Projection and pixel-edge conventions match the Old City plate. The importer clips the map margins along the two projected sheet boundaries and draws each subpixel from one source. It compensates for more yellow paper on the two reprints with modest green and blue channel gains. Grid lines remain visible at joins and changes of line weight or colour may persist. The raster is reduced from twice the delivery resolution with a Lanczos filter. The 4,096 × 4,096 JPEG samples about 1.61 m per pixel and occupies 8,808,944 bytes.

Remeasuring all 15 withheld crossings inside the final crop gives 1.066 m RMS, maximum 1.661 m. For each predicted pixel, find the peak with `plate1945.line` in the same 32-pixel search band, using up to 190 pixels either side along the rule. The crossing shared by all four neatlines is within 0.5 m of the projected coordinate. The tests preserve these observations against the digest of the delivered image.

### Independent landmark checks on the wider layer

The following comparisons use the 15 December 2026 [Geofabrik extract](https://download.geofabrik.de/asia/israel-and-palestine/israel-and-palestine-261215.osm.pbf), © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). These data play no role in georeferencing. I read the centres of the printed symbols or outlined masses visually and compared them with area centroids of the corresponding closed ways. The calculation uses 94,735 m per longitude degree and 110,896 m per latitude degree, as in the project's local plane.

| Sheet | Place | Pixel u, v | OSM way | Separation in m |
|---:|---|---:|---|---:|
| 1 | Monastery of the Cross | 1188, 2396 | [20216954](https://www.openstreetmap.org/way/20216954) | 2.27 |
| 2 | Mamilla Pool | 1916, 1986 | [287464874](https://www.openstreetmap.org/way/287464874) | 1.56 |
| 2 | St George's Cathedral | 2410, 1306 | [375110590](https://www.openstreetmap.org/way/375110590) | 9.39 |
| 2 | King David Hotel | 2031, 2234 | [38548747](https://www.openstreetmap.org/way/38548747) | 6.98 |
| 2 | Dome of the Rock | 2782, 1981 | [4709536](https://www.openstreetmap.org/way/4709536) | 7.88 |
| 2 | Church of All Nations | 3040, 1895 | [137729554](https://www.openstreetmap.org/way/137729554) | 2.53 |
| 2 | Viri Galilaei | 3342, 1682 | [280394876](https://www.openstreetmap.org/way/280394876) | 2.55 |
| 2 | Holy Sepulchre | 2450, 1946 | [1022672085](https://www.openstreetmap.org/way/1022672085) | 21.82 |
| 2 | St James | 2426, 2233 | [265410575](https://www.openstreetmap.org/way/265410575) | 24.43 |
| 3 | St Simon Monastery | 1057, 3140 | [164735407](https://www.openstreetmap.org/way/164735407) | 7.13 |
| 4 | L-shaped building at Capuchin label | 1889, 2562 | [161032272](https://www.openstreetmap.org/way/161032272) | 16.04 |
| 4 | St Andrew's Church and Hospice | 2191, 2608 | [161067744](https://www.openstreetmap.org/way/161067744) | 6.72 |

The RMS separation is **11.7 m**. The [Jerusalem Development Authority](https://www.jda.gov.il/%D7%91%D7%A8%D7%99%D7%9B%D7%AA-%D7%9E%D7%9E%D7%99%D7%9C%D7%90/) locates the historic pool by Independence Park. [Geological Survey of Israel, GSI/08/2014, table 8](https://www.gov.il/BlobFolder/reports/arkin-ecker-report-2014/he/report_regional_geology_GSI-08-2014.pdf#page=54) gives its approximate dimensions. The outlined pool on sheet 2 measures about 60 × 39 pixels, or 97 × 63 m, and is a stronger match than a large church represented by a black symbol. At Talbiya the [modern way carrying the Capuchin name](https://www.openstreetmap.org/way/161032284) has its centre 68 m from the printed L-shaped building. The comparison uses the western, unnamed footprint with a corresponding plan. The identification there is tentative. This distinction and the large differences at St James and the Holy Sepulchre limit the usefulness of individual symbols for positioning buildings.

### Rebuild and verify the companion

Download the four full JPEG inputs into one scratch folder as `FL25568034.jpg` through `FL25568037.jpg`. The importer verifies SHA-256 for each. It uses the same Python libraries as the first importer. The optional landmark audit additionally uses osmium 4.4.0 and Shapely 2.2.0 with the local PBF linked above. Both scripts operate offline.

```sh
python tools/plate1945_wide.py /path/to/scan-folder
node --test tests/plate1945.test.mjs
python tools/plate1945_landmarks.py /path/to/israel-and-palestine-261215.osm.pbf
```

The importer accepts `--out` for a separate verification run. The landmark check accepts `--metadata` for a replacement sidecar path. Verify any change to the input or rendering against the corresponding printed positions before changing the recorded measurements.
