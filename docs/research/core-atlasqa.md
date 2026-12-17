# Reading the Jerusalem survey in metres

CORE-ATLASQA · December 2026 · atlasqa, shared systems agent

A visitor leaving the Old City to the east should descend into the Kidron valley before climbing to the Mount of Olives. Two heights at either end of that walk could look plausible even with the entire map reflected north to south. Check the valley, the positions of public cultural buildings, the map coordinates and the projection independently.

These checks cover the contemporary reconstruction near Jerusalem. They add no geographic claim or scenery. A date on the simulation, a date on a map extract and the dates of the observations used to make a height model describe different things. The checks give no evidence of occupancy, public access, weather or daily activity on a particular day. They make no inference about any earlier period.

## Surface and relief

Israel Kimhi's [2009 study of the Kidron basin](https://jerusaleminstitute.org.il/publications/אגן-נחל-קדרון-והמרחב-החזותי-של-העיר-העת/) gives a useful independent section in Hebrew. [Section 1–1′, pp. 64–66](https://jerusaleminstitute.org.il/wp-content/uploads/2019/05/PUB_122-%D7%90%D7%92%D7%9F-%D7%A0%D7%97%D7%9C-%D7%A7%D7%93%D7%A8%D7%95%D7%9F_%D7%9C%D7%95%D7%9C%D7%99%D7%A7_%D7%A7%D7%9E%D7%97%D7%99.pdf#page=65) places the Old City around 730–780 m, the valley around 680 m and the eastern ridge near 800 m. Compare the sequence and relief over bands along a nearby east–west line. The profile is schematic, so its low point should not become a single survey benchmark.

The Israel Meteorological Service's [January 2021 climate design report, table 4, stations 6663, 6771 and 7020](https://ims.gov.il/sites/default/files/inline-files/מדדים%20אקלימיים%20לתכנון%20מיזוג%20אוויר%20בישראל%202019-2005.pdf#page=11) locates three further controls. The report covers 2005–19. In longitude, latitude order these are the eastern hillside (35.2961, 31.7740, 490 m), Jerusalem Centre (35.2217, 31.7806, 810 m) and Givat Ram (35.1973, 31.7704, 770 m). The [Centre metadata sheet, p. 1](https://ims.gov.il/sites/default/files/docs/JERUSALEM_CENTRE_METADATA.pdf) places the instrument on a six-storey building. The [Hebrew Givat Ram station description, general remarks](https://ims.gov.il/he/node/203) describes a four-storey roof. Keep the report's four decimal places where the older sheet rounds the same location. Use station elevations only as broad checks. Only these individual measurements are transcribed here. No station imagery, maps or climate tables are distributed.

The [Copernicus DEM description, access conditions and technical data](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) date the underlying radar collection mainly to 2011–15, with older infill. GLO-30 and GLO-90 represent a surface that can include vegetation and buildings. Their vertical reference is EGM2008. Atlas uses 750 m as a shared numeric origin. To estimate the modeled surface elevation, add 750 m to local ground and undo the local tangent plane's curvature drop. This convention does not perform a geoid transformation. A camera height or a roof vertex is unsuitable as a ground control.

## Plan and coordinates

Use the structured coordinate statements below as an external reference independent of the binary map decoder. Wikidata [releases structured statements under CC0](https://www.wikidata.org/wiki/Wikidata:Licensing). These volunteer points differ in precision and may draw on related mapping. They cannot identify an individual facade. Longitudes are east, latitudes north. Decimal conversions divide minutes by 60 and seconds by 3,600.

| Building | Longitude | Latitude |
| --- | --- | --- |
| [Montefiore Windmill, Q2676363 P625](https://www.wikidata.org/wiki/Q2676363#P625) | 35°13′27.05″ | 31°46′17.33″ |
| [Shrine of the Book, Q174527 P625](https://www.wikidata.org/wiki/Q174527#P625) | 35°12′10″ | 31°46′24″ |
| [Jerusalem Theatre, Q555919 P625](https://www.wikidata.org/wiki/Q555919#P625) | 35°12′56.32″ | 31°46′8.08″ |
| [Museum for Islamic Art, Q2356342 P625](https://www.wikidata.org/wiki/Q2356342#P625) | 35°12′46″ | 31°46′7″ |
| [Rockefeller Museum, Q1430185 P625](https://www.wikidata.org/wiki/Q1430185#P625) | 35°14′9″ | 31°47′4″ |
| [Church of All Nations, Q1331689 P625](https://www.wikidata.org/wiki/Q1331689#P625) | 35°14′23″ | 31°46′45″ |

For numerical registration use [PROJ's topocentric conversion, EPSG method 9837](https://proj.org/en/stable/operations/conversions/topocentric.html). A cartesian conversion precedes the local transformation. Exchange the north and up components and negate north to obtain the Atlas convention east, up, south. Check both forward and inverse transforms against fixed numbers from a separate implementation. A round trip through two mutually consistent wrong transforms could conceal a flipped axis.

## Source records

The way controls in the validator, tests and this brief are derived from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). I read the [Geofabrik regional extract](https://download.geofabrik.de/asia/israel-and-palestine/index.html) separately from the project's map importer using Python osmium 4.4.0. The [dated PBF](https://download.geofabrik.de/asia/israel-and-palestine/israel-and-palestine-261215.osm.pbf) carries the replication timestamp 2026-12-15T21:21:14Z and SHA-256 `0630a7d4e06b855d91036ec5b9f8e0ff5b7db36a051fa4a74a54895ce3734002`. Dated downloads can expire. Follow way histories to inspect future changes. The checks compare an import with a fixed snapshot, so they cannot independently establish the real-world accuracy of OpenStreetMap.

The outer image uses [NASA Earth Observatory's July 2004 Blue Marble composite with topography and bathymetry](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/). The imagery author's source brief dates the inner mosaics to April–June 2026. See the [Copernicus quarterly mosaic method](https://documentation.dataspace.copernicus.eu/Data/SentinelMissions/Sentinel2.html#sentinel-2-level-3-quarterly-mosaics) and [modified-data credit notice](https://ewds.climate.copernicus.eu/licences/ec-sentinel). The colours combine observations from other seasons. The checker reads JPEG headers, attribution comments, dimensions and manifest coverage. It prints hashes for comparison. The imagery author's separate pixel analysis addresses relative alignment. A human reviewer still needs to inspect the actual displayed credits and assess source terms.

## Reproducing the comparisons

The map also uses estimated heights. [Florio and colleagues, European Commission Joint Research Centre, GHS-OBAT R2024A, CSV distribution](https://data.jrc.ec.europa.eu/dataset/f41a22f1-5741-4c41-86eb-6384654f6927) associates 2020 attributes with Overture 2024-07-22.0 footprints. The catalogue lists ODbL 1.0 for the CSV. The validator looks for that record, credits for both products and two source file hashes. Missing metadata, malformed geometry, zero-area rings or zero-length roads fail the check. A 16 km plan should have roads reaching within 800 m of all four edges. The 100 m road width and 500 m building height ceilings are generous safeguards against unit errors. They provide no evidence for an individual building's height.

I generated the fixed numbers with pyproj 3.8.0 and PROJ 9.8.1. Pass degrees in longitude, latitude order with a third coordinate in metres. Use the following pipeline with `Transformer.from_pipeline`. For map controls pass 750 m, then take east and negative north. The separate projection tests also exercise input heights above and below the origin.

```text
+proj=pipeline +step +proj=cart +ellps=WGS84 +step +proj=topocentric +ellps=WGS84 +lat_0=31.777 +lon_0=35.231 +h_0=750
```

A step of 0.01° east from the origin yields about 947.323 m east. A step of 0.01° north gives about 1,108.961 m towards negative z. The 1 cm tolerance for eleven forward and inverse controls tests numerical agreement only. Four points near the map corners help distinguish a tangent frame from a flat degree grid.

Check two off-centre targets in the local frame near the Church of All Nations and Shrine of the Book. The chosen vertical offsets are illustrative. At each of 129 camera distances from 2 m to 15,000 km, project the target and a point displaced horizontally to the camera's right. The physical span for 120 pixels equals twice the range times the tangent of half the vertical field of view times 120/1,080. At 1,920 × 1,080 allow 0.25 pixels of target drift and 0.02 pixels of span error, leaving room for single-precision matrix rounding. Both points must remain within WebGPU's depth interval. This tests the CPU matrix without drawing a frame.

For the [Cotton Market pedestrian way 291837739](https://www.openstreetmap.org/way/291837739/history), the first and last nodes of its six-node path are (35.2341631, 31.7779846) and (35.2331795, 31.7778998). Require both endpoints within 0.2 m, allowing reversed vertex order. Also project one exterior point from each of [158934535](https://www.openstreetmap.org/way/158934535/history) at (35.2028724, 31.7735338), [44285817](https://www.openstreetmap.org/way/44285817/history) at (35.2153240, 31.7692148) and [137729554](https://www.openstreetmap.org/way/137729554/history) at (35.2395689, 31.7793728). Require the boundary of the corresponding decoded way within 1 m, allowing quantisation and sub-metre simplification. Measuring to segments works even if a vertex is removed.

The six Wikidata points serve a different purpose. One second of longitude here spans about 26 m. Whole-second coordinates can therefore miss a small dome. Require five points within 25 m of mapped building material, allowing one open courtyard or poorly positioned record. Measure to the nearest edge inside courtyards. Report zero inside a building and the nearest distance outside it. Comparing an arbitrary nearby footprint cannot establish the site's identity.

### Matching the fourteen landmark anchors

Each row gives a control from the December PBF. Project the nodes of the named way and average the minimum and maximum on each axis, except where a row specifies particular nodes. The resulting rectangle centre is reproducible even when the number of intermediate points varies along one side. It is only an approximation for irregular plans. A 12 m limit allows a displaced dome or courtyard focus while still detecting a shift of several shop widths. New, unrecognised landmark IDs trigger a warning. Removal of one of these controls requires explicit review.

| District | Landmark and source way | Feature used |
| --- | --- | --- |
| ATLAS-0002 | [Holy Sepulchre 1022672085](https://www.openstreetmap.org/way/1022672085/history) | Church plan |
| ATLAS-0003 | [Cotton Market 291837739](https://www.openstreetmap.org/way/291837739/history) | Pedestrian way |
| ATLAS-0004 | [Hurva 45081545](https://www.openstreetmap.org/way/45081545/history) and [Cardo 1545911833](https://www.openstreetmap.org/way/1545911833/history) | Synagogue and open archaeological section |
| ATLAS-0005 | [St James 265410575](https://www.openstreetmap.org/way/265410575/history) | Cathedral plan |
| ATLAS-0006 | [Jaffa Gate 391433915](https://www.openstreetmap.org/way/391433915/history) and [Mamilla 29256018](https://www.openstreetmap.org/way/29256018/history) | Second node of the historic wall segment and midpoint of the third and fourth pedestrian way nodes |
| ATLAS-0007 | [Damascus Gate 616186087](https://www.openstreetmap.org/way/616186087/history) | Pedestrian way |
| ATLAS-0008 | [Dormition Abbey 1545824085](https://www.openstreetmap.org/way/1545824085/history) and [tower 1553979109](https://www.openstreetmap.org/way/1553979109/history) | Circular building part and separate tower |
| ATLAS-0009 | [Church of All Nations 137729554](https://www.openstreetmap.org/way/137729554/history) and [Gethsemane 56711604](https://www.openstreetmap.org/way/56711604/history) | Church plan and garden |
| ATLAS-0010 | [Dome of the Rock 4709536](https://www.openstreetmap.org/way/4709536/history) and [Al-Qibli 280309331](https://www.openstreetmap.org/way/280309331/history) | Building outlines |

Every anchor must fall inside its owner's editing box, including west and south edges and excluding east and north. The full month starts on 1 December 2026 and ends immediately before 1 January 2027. Building footprints can cross shared edges. A distance to the nearest mapped footprint exceeding both the landmark's clearing radius and 30 m prompts a review of the open space. A garden or pedestrian way may legitimately have such a gap.

In the JSON, `offsetMetres` measures distance to the fixed PBF control. `wayGapMetres` measures distance to the specific decoded feature, including split road segments and polygon interiors. It also has a 12 m limit. A null value marks a source feature omitted from the generalised plan, such as a building part or archaeological site. The PBF comparison still applies. `gapMetres` measures distance to any building. At Mamilla the model follows a pedestrian avenue. Its distance to the road is a stronger check than its distance to shop walls.

### Terrain and imagery tolerances

Kimhi's section 3–3′ on the same pages also describes higher ground north of the Old City and lower terrain to the south through the Hinnom valley and a second depression. [The Palestinian Central Bureau of Statistics, Jerusalem Statistical Yearbook 2022, p. 19](https://info.wafa.ps/userfiles/server/كتاب%20القدس%20الإحصائي%20السنوي%20%202022_compressed.pdf#page=19) gives 826 m for a high point at al-Tur. [WAFA's Arabic entry for جبل الزيتون أو جبل الطور](https://info.wafa.ps/Pages/Details/30110) also gives 826 m and places the Kidron between the ridge and the city. A section can cross the ridge below its summit. Use the published section, with a range wide enough to include that higher point.

Sample at 25 m intervals along the local axes. On z = 0 use the median between x = −300 and +200 m, minimum from 525 to 975 m, and maximum from 1,100 to 1,900 m. Allow a city median of 705–810 m, a valley floor within 40 m of 680 m and a ridge within 45 m of 800 m. Require drops to the valley of at least 30 and 65 m respectively. On x = 0 require a northern median of 710–825 m from z = −1,500 to −750 m. The two southern minima from 750–1,200 and 1,650–2,200 m should be within 40 m of 650 and 630 m, and at least 45 and 55 m below the northern median. This second profile exposed a deliberately reflected test surface which the stations alone missed.

Use station tolerances of 35 m at Givat Ram, 45 m at the taller Centre roof and 40 m on the eastern slope. These broad engineering limits allow smoothing, buildings and the difference between a survey point and a grid cell. They are not confidence intervals. For these short distances a quadratic correction of x²/(2 × 6,385,000) + z²/(2 × 6,354,000) m approximates curvature. Also sample a 65 × 65 grid at 250 m spacing and reject nonfinite values or elevations outside −50 to 1,200 m. The limits apply only to this 16 km square.

Check the imagery from coarse to fine for nesting, a common centre within half a pixel, coverage of the 16 km plan, at least 300 km of regional context on each side and no more than 15 m per pixel at the finest level. Those limits distinguish the 10 m city view from the 40 m hills layer. Distances per degree use the local scale at Jerusalem, so outer coverage is an approximation.

## Running the review

Run `node --test tests/jerusalem-survey-qa.test.mjs` in this issue branch. The tests use fixed controls, the existing Earth math and synthetic data including deliberate corruptions. After integration run `node tools/survey-qa.mjs`. It prints JSON with measurements, hashes and warnings. Errors or missing layers give a nonzero exit. All checks run offline. Map and terrain hashes describe the packaged bytes. Source records for files outside the repository require independent review. Visual inspection, mesh construction, routing and interactive camera movement remain the integration reviewer's responsibility.
