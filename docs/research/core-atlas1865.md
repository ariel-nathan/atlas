# Jerusalem on Wilson’s city and environs sheets

**CORE-ATLAS1865** · Archival layer for 1865 · atlas1865 (agent)

## Identification and date

Charles W. Wilson’s survey party measured Jerusalem in 1864–65. The [National Library of Israel’s Hebrew catalogue, record 990023682170205171](https://www.nli.org.il/he/maps/NNL_ALEPH990023682170205171/NLI) identifies the survey years, credits Wilson and director Henry James, and names the Ordnance Survey Office in Southampton as the engraving office. The [Palestine Exploration Fund catalogue at Open Jerusalem, GB-PEF/DA/JER/WIL33.01 to 33.03](https://www.archives.openjerusalem.org/index.php/ordnance-survey-of-jerusalem-1864-1865-three-published-volumes), dated 1865, separates the contoured city plan (folio 33.01, sheet 2, 1:2,500) from the smaller-scale plan of the environs (sheet 1, 1:10,000) and the larger-scale architectural plans (sheets 3–5). The index year in ATLAS refers to publication. No date within the field season can be assigned to an individual mark.

## Reproduction

The source pixels come from [Wikimedia Commons, 1865 Ordnance Survey of Jerusalem Old City full map](https://commons.wikimedia.org/wiki/File:1865_Ordnance_Survey_of_Jerusalem_Old_City_full_map.jpg). The summary credits Charles Wilson and points to [University of Nottingham, item 102](http://jerusalem.nottingham.ac.uk/items/show/102). The licensing panel marks the scan public domain in the country of origin and the United States (PD-old and PD-US). The original file in the history, uploaded 18 November 2019, measures 12,000 × 17,474 pixels. Its 130,912,631 bytes match the SHA-1 in the structured data, `cf8482ad738beac1a0438d0db0f1006256e170f8`. The bake independently checks SHA-256.

## Reading the city in 1865

The scan’s top title gives the survey years, and the scale fraction at original pixel (6215, 16500) confirms the city sheet. Locations below use original scan pixels from the upper left, increasing right and down.

* At (5384, 8731) the rotunda of the Holy Sepulchre appears within a distinct outline. To its south, the open Muristan and the basin of Hezekiah’s Pool contrast with continuous hatched blocks. The hatching is too general to recover individual houses. Across town the octagon at (8777, 9038) is identifiable within a large open court.
* At (4210, 9960) the old Jaffa Gate is visible beside the continuous enclosure. The broad passage beside it came decades later. The [Israel Antiquities Authority report, *Jerusalem, Jaffa Gate*, vol. 123 (2011), Area A, The Moat, phase B](https://hadashot.iaa.org.il/report_detail_eng.aspx?id=1779&mag_id=118) dates that change to the preparations for the 1898 visit of Wilhelm II. The check uses the old gate opening.
* West of the walls, the survey labels a cathedral and pilgrim accommodation in the Russian compound. The cathedral footprint near (1450, 6700) is useful for registration. Its label alone cannot date the start of services. [Yana Tchekhanovets, Kfir Arbiv and Kirill A. Vach, *Historical Archaeology of Russian Compounds*, pp. 89*–90*](https://ben-gurion.theopenscholar.com/files/yana-tchekhanovets/files/short_memory.pdf#page=11) date the first construction phase to 1860–64 and the cathedral opening to 1872.
* Southwest, the circular windmill symbol at (2233, 13424) overlooks the two narrow buildings labelled as Montefiore cottages. The [Jerusalem Foundation’s Montefiore Windmill project history](https://jerusalemfoundation.org/old-project/montefiore-windmill/) dates the mill to 1857 and records later restoration. The control uses its centre. The drawing cannot establish the shape of the sails.

## Position and checks

Modern reference coordinates are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), obtained from the [Geofabrik Israel and Palestine extract](https://download.geofabrik.de/asia/israel-and-palestine/israel-and-palestine-261215.osm.pbf) at 2026-12-15 21:21:14 UTC. The separate [control table](../../tools/plate1865.controls.json) is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). It records the extract checksum, object type, ID, version, map pick and WGS 84 longitude and latitude. A numeric `pick` is a zero-based index in that version’s original way nodes, or zero for a single node. A centroid is the planar area centroid of a closed way in longitude and latitude, rounded to seven decimal places. These modern coordinates serve as spatial anchors only.

I hand-matched nine controls, including the western and southern walls, the northeast and southeast corners, the octagon, the cathedral and the mill. An unweighted least-squares affine fit in [ATLAS survey metres](../../src/jerusalem/period.ts) absorbs rotation, skew and different scales on the two axes. The two rows of `originalPixelToMetres` in the [plate metadata](../../public/survey/jerusalem/archive/1865.json) multiply `[u,v,1]` from the **original scan** to yield metres east and south of (35.231° E, 31.777° N). The fit RMS is 3.63 m and its largest residual is 6.17 m.

Eleven further picks were withheld from the fit. Each error is the straight-line distance in the same local plane from a transformed scan pick to the corresponding modern reference point. The root mean square of these eleven distances is **3.84 m**, stored as `errorMetres`.

| Withheld location | Error in metres |
| --- | ---: |
| Jaffa Gate | 3.94 |
| Damascus Gate | 3.63 |
| Zion Gate | 3.62 |
| Holy Sepulchre rotunda | 3.82 |
| Saint Anne’s Church | 5.44 |
| Absalom’s monument | 2.19 |
| Al-Aqsa Mosque, northwest corner | 5.08 |
| Hezekiah’s Pool | 1.30 |
| Golden Gate | 2.23 |
| Northwest wall, inward turn | 5.16 |
| Monument labelled Tomb of Zechariah | 3.48 |

The checks share a modern source with the controls, and some use different vertices of the same wall. Distances combine drawing and scan distortion, uncertain point identification, possible alterations and errors in the reference map. They measure agreement near the city. The countryside north of the walls and the far south extend beyond the controls. The sheet has a visible horizontal defect through the rotunda. The southwest reference list covers some terrain. I left both intact. A street-width discrepancy is plausible even inside the checked area.

## Rebuild and display

The bake used Python 3.12, NumPy 2.5.5 and Rasterio 1.5.2 with GDAL 3.12.2. These are offline tools. Download the [original JPEG](https://upload.wikimedia.org/wikipedia/commons/2/2b/1865_Ordnance_Survey_of_Jerusalem_Old_City_full_map.jpg) outside the repository. The following commands assume the repository root and a writable parent directory.

```sh
curl -fL -o ../wilson1865.jpg https://upload.wikimedia.org/wikipedia/commons/2/2b/1865_Ordnance_Survey_of_Jerusalem_Old_City_full_map.jpg
python tools/plate1865.py ../wilson1865.jpg
node --test tests/plate1865.test.mjs
```

Use `--out ../comparison` to rebuild separately. The script verifies SHA-256 `e2c2d272c62772ba4440daac6972ce44c2b030c0bb2e5e017f14971022d511a8`, solves the controls and resamples the scan once with a Lanczos filter. The north-up extent falls just inside the printed frame, omitting the title and scale bars. The 2,872 × 4,096 monochrome JPEG uses quality 90. The bake decodes this file and compares 64 × 64 windows around every withheld location to independent area samples of the scan. The lowest correlation was 0.912. A second build on the same machine was byte-identical. JPEG codecs on other systems can produce different bytes.

For the **finished JPEG**, the JSON bounds are WGS 84 decimal degrees at the outer edges. Use longitude increasing from west to east and latitude decreasing from north to south. The equivalent pixel-edge mapping is `x = -890 + 1760 u / 2872`, `z = -1420 + 2510 v / 4096`. Each output pixel spans about 0.613 m. This is sampling density. Consult the check errors for spatial accuracy.

The 1865 layer is optional. It contributes no terrain heights, model geometry or geographic claim. Its alignment was shared with the period author. Display the scan credit with the map, including the linked OpenStreetMap control attribution.

## Beyond the city plan

The second image is an independent crop of the 1:10,000 hill-shaded plan, PEF folio 33.01, sheet 1. I compared two surviving copies. [Stanford’s record pc094nm9075](https://purl.stanford.edu/pc094nm9075) describes the 1864–65 survey. Its [IIIF manifest](https://purl.stanford.edu/pc094nm9075/iiif/manifest) describes the item as public domain in the attribution field, but specifies CC BY-NC 3.0 in the licence field. I used no Stanford imagery.

The chosen copy belongs to the Eran Laor Cartographic Collection, National Library of Israel (אוסף המפות ע"ש ערן לאור). The [library’s record 990023682170205171, Possible uses](https://www.nli.org.il/en/maps/NNL_ALEPH990023682170205171/NLI) explicitly identifies it as public domain and allows commercial use. [Wikimedia Commons, FL47890604](https://commons.wikimedia.org/wiki/File:Charles_William_Wilson,_Ordnance_Survey_of_Jerusalem_%28FL47890604_2368217%29.jpg) identifies the sheet, date, scale and library item. I verified the original 12,631 × 16,702 colour JPEG from 28 July 2023 against the published SHA-1 `426f7379f9e428de1c01a2c5e03dc108c3349b6b`. The printed credit in the northeast gives Wilson’s name and the survey years. The fraction near (6400, 14320) confirms the scale.

The smaller scale lets us follow the roads beyond Jaffa Gate west to the cemetery and pool at Mamilla. The survey calls this basin the Upper Pool of Gihon. That period label needs context. [Yehoshua Ben-Arieh, *Jerusalem in the Nineteenth Century*, Hebrew section on Mamilla Pool](https://kotar.cet.ac.il/kotarapp/index/Page.aspx?nBookID=51400016&nPageID=51491369&nTocEntryID=51770751) explains the historical misidentification of the reservoirs at Mamilla and the Sultan’s Pool. The [Jerusalem Development Authority’s Mamilla Pool entry](https://www.jda.gov.il/%D7%91%D7%A8%D7%99%D7%9B%D7%AA-%D7%9E%D7%9E%D7%99%D7%9C%D7%90/) confirms the cemetery setting. I reserved the centre of the blue rectangle near (4804, 10444) for an independent check.

In the northwest, the building labelled *Orphan Asylum* near (2981, 7192) provides a control on the upper panel. [David Tanami, Israel Antiquities Authority, *Jerusalem, Schneller Compound*, vol. 126 (2014), concluding paragraphs](https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=10602) describes the orphanage’s establishment in the 1860s and later building work. I matched the southwest corner of the main building. The identity of that exact corner across the rebuilds is uncertain. A second northern mark, the small compound east of the road at (6738, 7226), lies at the site of the Sheikh Jarrah shrine. [*Jerusalem 1948*, p. 18 and note 63](https://badil.org/phocadownload/Badil_docs/publications/Jer-1948-en.pdf#page=28) dates the present mosque there to 1895–96. Its northeast corner offers an approximate check on the location of the older compound. The 1865 sheet cannot establish the later mosque’s footprint.

### Joining the two panels

The scan includes a narrow strip of unprinted mounting cloth. I inspected the edges at full resolution and sampled the transition from printed hachures to the woven strip. In the [environs controls](../../tools/plate1865-wide.controls.json), each `gap` row gives the original column and two row numbers `[u,a,b]` just inside the cloth. The script interpolates each edge linearly across columns and rounds to the nearest whole pixel, with even ties. Only the interval `a ≤ v < b` is omitted. The upper panel moves down by `b − a` rows, 19–30 source pixels in this crop. The lower panel stays fixed. The script verifies that the source pixels at `a − 1` and `b` become adjacent with exactly their original RGB values in every column. No ink was drawn across the joint. A fine line and small breaks in the hatching remain visible, particularly at the west and east.

The [environs metadata](../../public/survey/jerusalem/archive/1865-wide.json) uses the same coordinate conventions as the city sheet. For a raw pixel above the mounting strip, add the measured offset to `v` **before** applying `originalPixelToMetres`. Below the strip the raw coordinates apply directly. This correction only affects source-scan readings. The delivered JPEG is a single north-up grid.

### Independent registration and limits

I picked the landmarks again in the Laor scan and solved this sheet independently. The modern reference data, licensing and `pick` convention are the same as for the city plan. Ten positions determine the affine fit, including the Monastery of the Cross in the west and the orphanage in the northwest. The fit RMS is 3.64 m and the largest residual is 7.23 m at the cathedral. The eleven withheld positions give **5.06 m** radial RMS. The reported value includes the approximate Sheikh Jarrah comparison. The remaining ten give 4.70 m RMS by themselves.

| Withheld location | Error in metres |
| --- | ---: |
| Montefiore mill | 7.21 |
| Mamilla Pool | 3.96 |
| Chapel of the Ascension, Mount of Olives | 6.36 |
| Sheikh Jarrah compound | 7.78 |
| Jaffa Gate | 0.89 |
| Damascus Gate | 2.53 |
| Zion Gate | 4.95 |
| Holy Sepulchre rotunda | 2.92 |
| Saint Anne’s Church | 2.60 |
| Absalom’s monument | 7.31 |
| Monument labelled Tomb of Zechariah | 3.49 |

The upper panel has just one fit point and one check. The fit extrapolates at the outer corners and far south. The checks share a reference source and cannot quantify every local distortion or distinguish drawing error from a moved structure. The two survey sheets generalise buildings differently. Use the city plan first where they overlap. The environs sheet supplies broader context, including the routes, pools, slopes and fields beyond the city.

### Rebuilding the environs crop

Use the same Python environment as above and the [original NLI colour JPEG](https://upload.wikimedia.org/wikipedia/commons/9/94/Charles_William_Wilson%2C_Ordnance_Survey_of_Jerusalem_%28FL47890604_2368217%29.jpg). The input SHA-256 is `4fbc94afeda1ccab526b4e27e5dfe0ae06680f22bfd6acd337281d31e91c520c`.

```sh
curl -fL -o ../wilson1865-wide.jpg 'https://upload.wikimedia.org/wikipedia/commons/9/94/Charles_William_Wilson%2C_Ordnance_Survey_of_Jerusalem_%28FL47890604_2368217%29.jpg'
python tools/plate1865-wide.py ../wilson1865-wide.jpg
node --test tests/plate1865.test.mjs
```

The script reads a central window, closes the mounting gap, resamples once with Lanczos and writes RGB JPEG at quality 93. The crop excludes all printed borders, the title, marginal text and scales. It spans 4,180 × 3,050 m. In the finished 4,096 × 2,989 image, use `x = -2600 + 4180 u / 4096` and `z = -1650 + 3050 v / 2989` at pixel edges. The sampling interval is about 1.02 m. The minimum green-channel correlation with independent area samples in the eleven check windows was 0.990. A second build with `--out ../comparison` reproduced the JPEG and JSON byte for byte. Credit the Eran Laor Cartographic Collection, National Library of Israel (אוסף המפות ע"ש ערן לאור), alongside Wilson and the linked OpenStreetMap reference credit.
