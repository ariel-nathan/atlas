# Relief around Jerusalem in December 2026

CORE-ELEVATION supplies terrain for the descent to Jerusalem. The survey origin lies at 31.777° N, 35.231° E. Its height of 750 m sets the drawing plane. Buildings and pedestrians need the same surface underfoot. The landscape in the distance supplies context for this one scene.

## The city in section

In [אגן נחל קדרון, Israel Kimhi, ed., Jerusalem Institute for Israel Studies, 2009, pp. 64–66, sections 1 and 3](https://jerusaleminstitute.org.il/wp-content/uploads/2019/05/PUB_122-%D7%90%D7%92%D7%9F-%D7%A0%D7%97%D7%9C-%D7%A7%D7%93%D7%A8%D7%95%D7%9F_%D7%9C%D7%95%D7%9C%D7%99%D7%A7_%D7%A7%D7%9E%D7%97%D7%99.pdf#page=65), the eastward traverse crosses the Old City at roughly 730–780 m. The ground falls to about 680 m at the Kidron then climbs toward 800 m on the Mount of Olives. South of the Old City, another profile crosses the Hinnom depression near 650 m. These approximate cross sections predate the simulated scene. They give independent checks on both the direction and scale of relief. An individual courtyard can sit above or below a smoothed profile.

## Dates and limits of the survey

The [Copernicus DEM description, dataset specifications and releases](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) identify the main measurement interval as 2011–2015, with older surveys filling some gaps. The radar follows surfaces including tree crowns and roofs. The [AWS registry, Description and Resources](https://registry.opendata.aws/copernicus-dem/) dates its distribution to the 2021 release. The city's ridges and valleys should remain legible in December 2026. Construction, excavation and individual street grades since acquisition are uncertain.

The regional view includes the Dead Sea. The [government draft of September 2024, section C.3, paragraph 99](https://www.gov.il/BlobFolder/news/press_16092024/en/PressReleases_eng_press_16092024_file2.pdf#page=39) puts the recent decline near 1.1 m a year. The model keeps the basin below sea level with the shoreline and water surface of the source survey. Moving only the water plane would leave an unsupported band of exposed lake bed. This fixed background cannot show a December 2026 water level or seasonal changes.

## Survey choices

Use the one arcsecond Copernicus GLO-30 grid near the city and its three arcsecond GLO-90 counterpart farther out. Heights are in metres relative to EGM2008. The published vertical error under four metres at the 90th percentile describes the original surface model. Roof suppression, filtering and resampling introduce additional uncertainty in the estimate of ground level.

Use [the ellipsoidal orthographic projection, EPSG method 9840](https://proj.org/en/stable/operations/projections/ortho.html), east and south about the project origin. Add relief to a curved WGS84 reference surface. This approximates a constant separation between the geoid and ellipsoid. It preserves local relative heights without implying surveyed ellipsoidal spot heights.

The [AWS COG readme, Data structure](https://copernicus-dem-30m.s3.amazonaws.com/readme.html) explains which edge samples each tile retains. Check the latitude orientation and pixel centres before combining tiles. Derive one continuous height function with gradual transitions between resolutions. Smooth isolated high returns where buildings will be modeled separately. Preserve the broad slope toward the Kidron.

The [free and open GLO-30 and GLO-90 licences, articles 4 through 7](https://dataspace.copernicus.eu/sites/default/files/media/files/2025-06/copernicus_contributing_mission_data_access_v2_cop_dem_licenses.pdf) permit adaptation and distribution subject to the source, liability and other conditions. Retain the [terrain notices](../../public/survey/jerusalem/dem.md) with the derived asset.

## Reproducing the relief

On 17 December 2026 UTC the importer read the [N31 E035 city tile](https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N31_00_E035_00_DEM/Copernicus_DSM_COG_10_N31_00_E035_00_DEM.tif) and 48 regional tiles from the [GLO-90 index](https://copernicus-dem-90m.s3.amazonaws.com/tileList.txt). The regional source rectangle spans 31–39° E and 28–35° N. Eight missing cells over open Mediterranean water take height zero as specified by AWS. The [manifest](../../public/survey/jerusalem/dem.json) records SHA-256 digests of the original files and output. Source file stems are also the containing folder names in their respective buckets.

Run `python tools/jerusalem_dem.py PATH_TO_CACHE` with a directory outside the repository. The first run needs curl and about 240 MB of downloads. The same command works offline from a complete cache. The submitted build used Python 3.12.10, NumPy 2.5.5, SciPy 1.18.1, rasterio 1.5.2 and pyproj 3.8.0 with PROJ 9.8.1.

The importer reads pixel centres and samples north to south, with east to the right. For the city it applies a five by five parabolic morphological opening to reduce peaks while preserving steady slopes, then a Gaussian filter with a standard deviation of 0.72 grid steps. Over the central 3 km square, the greatest excess above the mean of four adjacent samples dropped from 5.59 m to 2.45 m before rounding. The median absolute change was 0.79 m. Large groups of roofs and trees can still bias the result. The two coarser grids share one mosaic, filtered across source boundaries.

| Source | Grid size | Step | Transition along either axis |
| --- | ---: | ---: | --- |
| GLO-30 | 801 × 801 | 30 m | 10 to 11.94 km |
| GLO-90 | 1,025 × 1,025 | 120 m | 50 to 61.2 km |
| GLO-90 | 1,345 × 1,345 | 480 m | 300 to 320 km |

`dem.bin` starts with ASCII `JDE1` followed by three signed little-endian 32-bit integers for longitude and latitude in microdegrees and origin height in metres. The grids follow in table order as row-major signed little-endian 16-bit decimetres. The runtime uses shape-preserving cubic interpolation, blends overlapping grids and tapers to zero relief at the outer boundary. Curvature continues there. A vertical line through each east/south point intersects the WGS84 ellipsoid. The sampler adds elevation along the origin's up axis and subtracts 750 m. Local placement can grade a building platform separately.

## Independent checks

The [Israel Meteorological Service, January 2021, table 4, printed pp. 9–10](https://ims.gov.il/sites/default/files/inline-files/%D7%9E%D7%93%D7%93%D7%99%D7%9D%20%D7%90%D7%A7%D7%9C%D7%99%D7%9E%D7%99%D7%99%D7%9D%20%D7%9C%D7%AA%D7%9B%D7%A0%D7%95%D7%9F%20%D7%9E%D7%99%D7%96%D7%95%D7%92%20%D7%90%D7%95%D7%95%D7%99%D7%A8%20%D7%91%D7%99%D7%A9%D7%A8%D7%90%D7%9C%202019-2005.pdf#page=10) lists station elevations and coordinates. These controls test placement after forward projection. The importer does not fit the surface to the stations.

| Station | Published elevation | Sample, curvature removed |
| --- | ---: | ---: |
| Jerusalem Centre 6771 | 810 m | 797.5 m |
| Jerusalem Givat Ram 7020 | 770 m | 766.7 m |
| Zova 7011 | 710 m | 712.4 m |
| Beit Jimal 7151 | 355 m | 349.5 m |
| Bet Dagan 2523 | 31 m | 31.6 m |

Station elevations, rounded locations and local support structures can differ from the area sampled by radar. These five comparisons give a scale for discrepancies and cannot establish a general accuracy bound. The tests allow 20 m. In the city the modeled origin stands at 761 m, the Kidron about 735 m east at 685 m and the ridge about 1.3 km east and 200 m north at 804 m. These approximate the three parts of Kimhi's first section without tracing its exact alignment. Separate regression samples retain the source water levels of −427 m in the Dead Sea and −214.5 m in Lake Kinneret.

Run `node --test tests/jerusalem-elevation.test.mjs` to check the asset, loader, registration, filtering, water levels, curvature and joins.
