# Jerusalem from orbit in December 2026

CORE-SATELLITE supplies the regional context for the descent into Jerusalem. The satellite agent authored these four rasters for the December 2026 reconstruction. They reserve no district. The larger images provide geographic context only. The imagery does not establish political boundaries, live conditions, the state of individual buildings or the activities of people.

## Geographic controls

The project origin is 35.231° E, 31.777° N. The [UNESCO World Heritage Centre geographic table, record 148rev](https://whc.unesco.org/en/list/148/maps/), gives 35°13′54″ E, 31°46′40″ N for the Old City and its Walls. This places the listed point about 63 m east and 86 m north of the origin. It falls in zero-based column 2054 and row 2039 of the city raster. This reference is a site locator, with no claim to survey accuracy.

The Palestinian Ministry of Tourism and Antiquities places the city on the uplands between the Mediterranean and the north end of the Dead Sea in the first paragraph of [مدينة القدس القديمة وأسوارها, REV148](https://tourism.ps/مدينة-القدس-القديمة-وأسوارها/). The September 2011 Nature and Parks Authority survey by אריאל כהן and דינה פיימן, [סקר מעיינות הרי יהודה, section 2 and figure 3, pp. 7–8](https://www.gov.il/BlobFolder/reports/general-reports/he/general-reports_Seker_Maayanot_Harey_Yehuda.pdf#page=9), describes the long ridges and steep stream valleys west of the city, including Sorek and Refaim. It links terracing to the stepped limestone and dolomite landscape. These sources guide orientation and interpretation of the dark western valleys. They cannot establish the current state of each field.

The [NASA Earth Observatory regional MODIS image, acquired 10 September 2000](https://science.nasa.gov/earth/earth-observatory/modis-views-the-middle-east-879/) shows the north–south arrangement of the lakes. The [USGS/ESA Landsat 8 view, acquired 4 July 2013 and published 7 November 2014](https://www.esa.int/ga/media/dead-sea-middle-east), identifies green hills west of the Dead Sea, cultivated coastal land and rectangular evaporation ponds south of the main lake. Both are visual cross-checks. Neither image was copied. The changing Dead Sea shoreline is one reason to favour recent observations at closer scales.

## Dated sources and reuse

**Contains modified Copernicus Sentinel data 2026.** The three inner views use visible bands B04, B03 and B02 in RGB order. The [official Jerusalem tile record, Sentinel-2_mosaic_2026_Q2_36SYA_0_0](https://stac.dataspace.copernicus.eu/v1/collections/sentinel-2-global-mosaics/items/Sentinel-2_mosaic_2026_Q2_36SYA_0_0) gives 1 April through 30 June 2026 UTC, creation on 10 July and publication on 3 September. Its assets record 10 m samples and its projection is WGS84 / UTM zone 36N. The [Copernicus Level 3 Quarterly Mosaics algorithm, steps 1–6](https://documentation.dataspace.copernicus.eu/Data/SentinelMissions/Sentinel2.html#sentinel-2-level-3-quarterly-mosaics) filters clouds and shadows and takes the first quartile of valid reflectances independently per band. The stored scale is 10,000 and missing values use −32,768. A single pixel may combine several dates. Residual haze, shadows and differences between tracks can persist. Spring and early summer vegetation may differ from December.

The [Taylor Geospatial mirror, Coverage, Access and License](https://source.coop/tge-labs/sentinel-2-quarterly-cloudless-mosaics) documents the completed 2026 Q2 transfer on 28 September, beyond the end of its older catalogue. The importer names all 36 tiles, covering UTM zones 36N and 37N, and reads the public files directly. The [36SYA red band](https://data.source.coop/tge-labs/sentinel-2-quarterly-cloudless-mosaics/2026/Q2/36SYA_0_0/B04.tif) is an example of the exact object path. The [Copernicus Sentinel data licence, rev. 1](https://ewds.climate.copernicus.eu/licences/ec-sentinel) allows adaptation, combination and redistribution with the modified-data notice above. The mirror adds no further restrictions.

**NASA Earth Observatory, Reto Stöckli, NASA Goddard Space Flight Center.** The outer view is a crop of [Blue Marble Next Generation with Topography and Bathymetry, July 2004, full resolution C1](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/). Its [source JPEG](https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/july/world.topo.bathy.200407.3x21600x21600.C1.jpg) matches the month and treatment of the existing globe. The [NASA dataset notes, table 1 and section 1.4](https://neo.gsfc.nasa.gov/archive/bluemarble/bmng/landmask/readme.pdf#page=2) put C1 at 0°–90° E and 0°–90° N with 240 pixels per degree. The 500 m nominal composite includes relief and ocean depth shading. It cannot establish present-day shorelines, urban growth or water colour. See the [NASA Earth Science reuse FAQ](https://science.nasa.gov/earth/faq/) and [NASA media guidance](https://www.nasa.gov/nasa-brand-center/images-and-media/) for reuse, credit and non-endorsement conditions. Every JPEG carries a source credit in its comment. Retain the credits when displaying or redistributing the data.

## Registration and display

The manifest at `public/survey/jerusalem/imagery/manifest.json` lists relative filenames and outer pixel edges, coarsest first. Longitude increases to the right and latitude decreases downwards. For north-up WGS84 plate carrée images, use `u = (lon - west) / (east - west)` and `v = (north - lat) / (north - south)`. The table gives approximate metres per output pixel at the centre, east by north.

| Image | Dimensions | Spacing | Radius to nearest edge |
| --- | ---: | ---: | ---: |
| context.jpg | 3584 × 3046 | 423 × 495 m | 754 km |
| region.jpg | 3200 × 3200 | 156 × 156 m | 250 km |
| hills.jpg | 3584 × 3584 | 40 × 40 m | 72 km |
| city.jpg | 4096 × 4096 | 10 × 10 m | 20 km |

The importer resamples NASA C1 with Lanczos. For Sentinel it uses the native affine grid or the source TIFF overviews at approximately 40 and 160 m, preserving their exact pixel spacing. Cubic reprojection combines the tiles in a fixed order. The regional and city grids had complete coverage. The 40 m layer had 29 missing cells, each filled from the corresponding regional cell of the same quarter. No interpolation across years is baked into the JPEGs.

A common display curve, channel balance, mild saturation and sharpening keep pale limestone distinct from vegetation and sunlit desert. A conspicuous brightness stripe over the Mediterranean was reduced using excess red reflectance as a proxy for glare in the blue water connected to the northwest corner. Some offshore variation remains. This correction is a visual interpretation. These 8-bit, quality-93 JPEGs with full chroma resolution are unsuitable for measuring surface reflectance.

## Reproduction and checks

Run `python tools/jerusalem_satellite.py PATH_TO_SCRATCH` with a separate writable cache. The tested versions are Python 3.12.10, NumPy 2.5.5, Rasterio 1.5.2 with GDAL 3.12.2, Pillow 13.0.0, SciPy 1.18.1 and Requests 2.34.2. The cache needs about 1.7 GB and includes partial GeoTIFFs with only the required byte ranges. Add `--offline` for repeat builds with those files. The script checks SHA-256 over NASA C1 and over the actual Sentinel samples and their geographic transforms. Upstream reprocessing or a corrupt cache will stop the build.

The importer decodes each exported pair and compares luminance on the same footprint at 25 offsets from −2 to +2 coarser pixels in each direction. All three pairs matched best at zero offset. The correlations in descent order were 0.9637, 0.9924 and 0.9890. This checks relative alignment. It does not measure absolute positional error. Two local builds gave byte-identical images. Different JPEG or geospatial libraries can affect the encoded bytes.

Run `node --test tests/jerusalem-satellite.test.mjs` to check the committed files without external services. The four images total 23,154,576 compressed bytes. If resident together in RGBA8 they require about 194 MiB before mipmaps. The main thread owns texture loading, transition blending, terrain projection and the in-browser review.
