# Jerusalem landmark alignment in December 2026

CORE-ALIGNMENT · alignment agent · researched 16 December 2026. The nine geographic claims cover 1 December 2026 up to 1 January 2027, end excluded. This review adds no geography or simulation behavior. It tests horizontal registration of the public architecture. It cannot date changes between surveys, verify current conditions or resolve land boundaries.

## Control survey

I queried the [Geofabrik regional extract](https://download.geofabrik.de/asia/israel-and-palestine/index.html) independently of the district files and compact map, using the [15 December 2026 PBF](https://download.geofabrik.de/asia/israel-and-palestine/israel-and-palestine-261215.osm.pbf), SHA-256 `0630a7d4e06b855d91036ec5b9f8e0ff5b7db36a051fa4a74a54895ce3734002`. The snapshot time is 2026-12-15 21:21:14 UTC. Individual features can be much older. The compact survey and these controls share the same underlying map. Their comparison checks transcription, projection and modeling choices. It cannot establish absolute surveying accuracy.

The control data here, in `tools/jerusalem-alignment.mjs` and in reports derived from the map are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). No imagery, tiles or map styles are included. The last column cross-checks the independent labels in [Wikidata's CC0 data](https://www.wikidata.org/wiki/Wikidata:Licensing), property P625 as displayed on 16 December 2026. These are mostly imported labels. They may share earlier sources with OpenStreetMap. Several are rounded to whole arcseconds. They are too coarse to set a wall line.

Positions are longitude then latitude in degrees. To reproduce, resolve each way's nodes in stored order, keeping the initial node as index 0. Use the polygon area centroid in longitude and latitude, except for the market's end-to-end midpoint and Jaffa's threshold node. Project the listed segment, take its outward perpendicular as a clockwise bearing from north and measure spans tangent and normal to the facade. The market instead uses the axis along the passage, looking east. The segment captures the public face, while the span includes other masses on the way. The final column gives the distance from the reference point to the rounded label. For the market, compare the east endpoint to the gate label.

| Claim and place | OSM way, version and segment | Reference degrees | Bearing | Mapped span in m | Label delta in m |
|---|---|---|---:|---:|---:|
| 0002 Holy Sepulchre | [1022672085](https://www.openstreetmap.org/way/1022672085) v14, 54–56 | 35.2297422, 31.7783835 | 175.5° | 104.0 × 76.6 | [5.9](https://www.wikidata.org/wiki/Q187702#P625) |
| 0003 Suq al-Qattanin | [291837739](https://www.openstreetmap.org/way/291837739) v14, 5–0 | 35.2336713, 31.7779422 | 84.2° | 93.7 chord | [3.5](https://www.wikidata.org/wiki/Q55223312#P625) |
| 0004 Hurva | [45081545](https://www.openstreetmap.org/way/45081545) v35, 1–2 | 35.2313456, 31.7753298 | 91.8° | 22.2 × 35.4 | [36.8](https://www.wikidata.org/wiki/Q1151525#P625) |
| 0005 St James | [265410575](https://www.openstreetmap.org/way/265410575) v21, 0–3 | 35.2290811, 31.7745275 | 272.5° | 27.9 × 36.8 | [21.7](https://www.wikidata.org/wiki/Q1679598#P625) |
| 0006 Jaffa Gate | [391433915](https://www.openstreetmap.org/way/391433915) v20, 0–2 | 35.2275435, 31.7766282 | 316.5° | 10.2 × 10.0 open line | [17.5](https://www.wikidata.org/wiki/Q312812#P625) |
| 0007 Damascus Gate | [616186088](https://www.openstreetmap.org/way/616186088) v11, 5–7 | 35.2303769, 31.7816555 | 318.5° | 45.7 × 17.2 | [11.8](https://www.wikidata.org/wiki/Q947597#P625) |
| 0008 Dormition Church | [1554385230](https://www.openstreetmap.org/way/1554385230) v1, 2–5 | 35.2290525, 31.7721478 | 269.1° | 20.4 × 41.2 | [20.4](https://www.wikidata.org/wiki/Q18620590#P625) |
| 0009 Church of All Nations | [137729554](https://www.openstreetmap.org/way/137729554) v30, 8–10 | 35.2397659, 31.7793052 | 261.5° | 20.4 × 36.1 | [15.9](https://www.wikidata.org/wiki/Q1331689#P625) |
| 0010 Dome of the Rock | [4709536](https://www.openstreetmap.org/way/4709536) v103, 4–5 | 35.2352969, 31.7780175 | 171.1° | 49.4 × 49.0 | [4.6](https://www.wikidata.org/wiki/Q172077#P625) |

I used osmium for the ordered nodes, Shapely for centroids and PROJ to transform EPSG 4979 to Earth-centred XYZ. They are research tools only. For the audit use [EPSG method 9837, forward equations](https://epsg.io/9837-method) directly with the [WGS 84 ellipsoid, EPSG 4979 WKT2](https://epsg.io/4979), semi-major axis 6,378,137 m and inverse flattening 298.257223563. Atlas fixes the tangent plane and test points at 750 m through 35.231° E, 31.777° N. Keep east and negate north to obtain Atlas south. Report straight horizontal metres in that plane. The height is a common projection convention. Sloping walking distance and orthometric elevation are outside this test.

## Why these faces

- **Holy Sepulchre.** [Francis Bedford's 6 April 1862 photograph, Emory plate 19, description](https://digital.pitts.emory.edu/s/digital-collections/item/13811) looks north from the courtyard. The [University of Michigan image database, item 222, description](https://image-database.nes.lsa.umich.edu/items/show/222) distinguishes the two domes and courtyard near the tower. Check the recessed south facade. The mapped perimeter also includes adjacent wings, so a model focused on the main church can be smaller.
- **Suq al-Qattanin.** [Yusuf al-Natsheh, Museum With No Frontiers, Mon01/6, Date and Description](https://islamicart.museumwnf.org/database_item.php?id=monument%3BISL%3Bpa%3BMon01%3B6%3Ben&pageD=N) dates the market to 1336–37 and describes an approximately 95 m east–west hall. [WAFA, سوق القطانيـن, paragraphs 2–3](https://info.wafa.ps/Pages/Details/30094) identifies the western end on al-Wad, the eastern end by the sanctuary and a 1929 restoration. The mapped pedestrian line bends up to 4.2 m away from its chord. Test its axis and length. The line gives no outer wall width.
- **Hurva.** [Meltzer April Architects, בונים את החורבה, reconstruction evidence](https://maarcs.com/%D7%91%D7%95%D7%A0%D7%99%D7%9D-%D7%90%D7%AA-%D7%94%D7%97%D7%95%D7%A8%D7%91%D7%94/) discusses field measurements of the prior building. [Domus 009, September 2010, PDF p. 5](https://static1.squarespace.com/static/5f870d9fc043cb161ede1795/t/5f95d3d28dac6b256dd34d70/1603654626507/03-domus-009-hurva-synagogue.pdf#page=5) shows the reconstruction. Check the east elevation toward [Hurva Plaza](https://www.openstreetmap.org/way/290730185). The mapped envelope need not be the width of the prayer hall.
- **St James.** [Mariëtte Verhoeven, Jerusalem as Palimpsest, pp. 126–127](https://tile.loc.gov/storage-services/master/gdc/gdcebookspublic/20/19/66/80/54/2019668054/2019668054.pdf#page=140) locates the apses to the east and describes changes after 1834 to the gallery and narthex on the west. Use the west frontage and omit the wider monastery from the control.
- **Jaffa Gate.** [Enjoy Jerusalem, Bab al-Khalil, paragraphs 2 and 4](https://www.enjoyjerusalem.org/node/1704) distinguishes the turning passage from the 1898 opening. The [threshold node 561157424](https://www.openstreetmap.org/node/561157424) v35 sits only 0.62 m inside the editing cell. Check the threshold and outer line even though the modeled mass continues across the seam.
- **Damascus Gate.** The [Israel Antiquities Authority, דבר עבר 19, July 2013, pp. 23–25](https://www.antiquities.org.il/images/about/DA/dvar19.pdf#page=24) documents the restored symmetry of שער שכם. Measure the 19.8 m recessed central face between the projecting sides. The mapped width includes both sides.
- **Dormition.** [Destination Palestine Data Library, Dormition Abbey, history and exterior](https://assets.destinationpalestine.io/node/90) describes construction in 1900–1910, round church, four turrets and separate tower. Check the west face of the church part near [entry 14138156509](https://www.openstreetmap.org/node/14138156509). The [round core](https://www.openstreetmap.org/way/1545824085) lies about 5.8 m west of the part centroid. The [abbey relation](https://www.openstreetmap.org/relation/3925223) covers a larger complex with a courtyard.
- **Church of All Nations.** [Our Palestine, Church of Gethsemane, History and Architecture](https://pal48.ps/en/article/648/church-of-gethsemane-church-of-all-nations) dates the present church to 1919–24 and describes the portico, mosaic and twelve domes. The outline places the curved projection at the east. The test uses the opposite, straight west elevation.
- **Dome of the Rock.** [Museum With No Frontiers, Mon01/4, Date and Description](https://islamicart.museumwnf.org/database_item.php?id=monument%3Bisl%3Bpa%3Bmon01%3B4%3Ben) gives AH 72 / 691 and describes the octagon, four entrances and sixteenth-century changes to the tilework. The four broad directions in the text are approximate. Use the mapped south side, about 9° east of due south, and the octagon centroid. A 20.44 m interior dome diameter describes a different part.

## Reproducing the review

Use Node 26 at the repository root. The first command works on this branch alone. The second uses the nine district modules after integration. The third also needs CORE-GEODATA's decoder and binary. The default output is a table. JSON adds SHA-256 checksums of the district files and any map, and rows for every nonzero overlap. No command changes a map, mesh or claim.

```sh
node --test tests/jerusalem-alignment.test.mjs
node tools/jerusalem-alignment.mjs
node tools/jerusalem-alignment.mjs --map --fine --json
```

The checks select each primary landmark by district and ID. The programmatic `audit(districts, buildings)` also accepts a subset for author review. It uses all supplied models, including secondary ones, for clearance. Missing primary IDs, nonfinite coordinates, malformed model dimensions and empty elevated hulls fail the run. The following thresholds are review heuristics. The command reports warnings for human inspection.

1. Report the anchor's offset east and south, flagging radial offsets above 12 m. This allows intentional shifts between a whole-building centroid and a prominent roof or arch. It cannot verify which part the author intended.
2. Report the footprint envelope along the mapped frontage and perpendicular to it. `hullWidthM` and `hullDepthM` use vertices at least 2 m high. `widthM` and `depthM` also require a quarter of peak height to reduce the influence of aprons and low courts. Flag spans below half or above twice the mapped extents. Omit the depth test for the market. A complete scene may legitimately be much larger than the way.
3. Measure mesh faces directly, independent of camera yaw. Retain triangles reaching 2 m, with normals within about 10° of horizontal and within 60° of the expected outward direction. The market permits both opposing directions. Keep triangles whose projected extent overlaps the reference segment and whose centroid is within 12 m of its vertical plane. Weight apparent vertical area by the fraction of the span on that segment, divided by `1 + (gap / 3 m)²`. Report weighted medians of absolute normal deviation and plane gap. Flag missing samples, angles over 15° and gaps over 7 m. The gap in the market measures distance from the passage axis. Glass, railings and neighboring walls can vote, so identification of a particular portal still needs visual review.
4. Simulate replacing a generic map building when its area centroid falls inside any landmark's clear radius or elevated convex hull, or its solid footprint encloses an anchor. Courtyards subtract area regardless of winding. This is a proposed rule evaluated independently of the renderer. `centroidMinusClearM` measures how far the centroid lies beyond the closest candidate's circle, negative inside. For each matching source polygon, `marginM` is distance from the landmark anchor to the nearest ring, positive inside the solid.
5. Independently clip the mesh triangles at 2 m. Project their union onto a shared 0.5 m grid, or 0.125 m with `--fine`. Intersect occupied cell centres with each footprint excluding its holes. Divide the sampled area by the polygon area and cap at 100%. Report proposed removals with no sampled overlap, survivors above 30% overlap and other survivors with more than 100 m² covered. The last group catches edge effects on large blocks. This is a top-down comparison. An elevated terrace, bridge, tree canopy or awning may cover a footprint without occupying its volume. Thin features can fall between samples. The estimate is unsuitable for individual doorway clearances.

## Author's comparison of 16 December 2026

For an integration rehearsal I ran both grid sizes with copies of the nine district modules and the JLM1 map. This sample records the state of in-progress branches. Rerun the commands on the exact integrated revision. The table gives SHA-256 prefixes of the module bytes. The map digest was `19236433f65e2718a3b550567029706e9594f7b416dc5348ce2af4ff36e36467` with 66,303 buildings. Only footprint positions and IDs enter these measurements. Height estimates from the map are unused.

| District file | SHA-256 prefix | Anchor offset in m | Upper span in m | Median wall error | Median gap in m |
|---|---|---:|---:|---:|---:|
| sepulchre | f060ea8b3185 | 1.51 | 69.55 × 81.92 | 6.77° | 1.99 |
| souk | 95810a82dfa8 | 0.00 | 94.66 × 14.38 | 0.00° | 3.26 |
| hurva | b8e6e2fae307 | 3.13 | 21.67 × 31.27 | 0.78° | 4.62 |
| james | f8e9fbb752d6 | 2.50 | 28.25 × 52.52 | 0.00° | 0.00 |
| jaffa | fc6c94c3e48b | 0.00 | 22.04 × 27.99 | 3.37° | 0.31 |
| damascus | de48494966f7 | 5.01 | 42.26 × 24.02 | 0.05° | 0.02 |
| zion | 7455cee1b462 | 5.88 | 19.36 × 34.52 | 2.31° | 0.09 |
| kidron | 12cb2730edba | 0.28 | 21.49 × 37.07 | 0.11° | 0.22 |
| dome | 93f7a65adfe6 | 0.06 | 70.13 × 53.30 | 0.09° | 0.31 |

The only span warning is Jaffa. Its model includes adjoining masonry and trees outside the short gate line. The threshold coincides with the reference and the wall gap is 0.31 m, so rescaling the entire model to that line would distort the passage. The Dome model includes an adjacent pavilion. Its full 2 m hull is approximately 157 × 180 m because the terrace itself rises 4 m. Decimal places show numerical differences. They do not represent survey precision.

The comparison examined 155 candidates and proposed 31 replacements. All six matching building controls contain their anchors, with margins of 9.14–24.24 m. The market and Jaffa reference lines are absent from the building layer, as is the mapped mass over the Damascus Gate passage. Their raw way controls still apply.

| Check | OSM way | Result on the 0.125 m grid |
|---|---|---|
| Surviving market overlap | [1393394550](https://www.openstreetmap.org/way/1393394550) | 19.16 of 54.56 m², 35.11% |
| Surviving market overlap | [1393395790](https://www.openstreetmap.org/way/1393395790) | 26.47 of 75.44 m², 35.09% |
| Removed near Damascus Gate | [1393175006](https://www.openstreetmap.org/way/1393175006) | No sampled overlap, centroid 9.36 m inside radius |
| Removed near Jaffa Gate | [1393747403](https://www.openstreetmap.org/way/1393747403) | No sampled overlap, centroid 7.02 m inside radius |
| Removed near Hurva | [1394070804](https://www.openstreetmap.org/way/1394070804) | No sampled overlap, centroid 1.65 m inside radius |

The 0.5 m grid gives the same five flags and market overlap estimates of 34.82% and 34.80%. No additional surviving piece exceeded 100 m² of overlap. Look for clipping along the market roofs and unnecessary voids around the three radius-only removals. Also inspect the Dormition tower. The enclosing [way 1553739518](https://www.openstreetmap.org/way/1553739518) would be removed as a unit although the projected overlap is only 37.22 of 406.48 m². These findings describe the proposed geometric rule before renderer-specific exceptions. They do not demonstrate corresponding defects in a rendered view.
