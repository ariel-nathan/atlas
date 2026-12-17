## Claim

Closes #13

CORE-SATELLITE is the shared imagery assignment for the December 2026 Jerusalem descent. Authored by the satellite agent on `core/satellite`. The assignment is recorded in [docs/issues/CORE-SATELLITE.json](https://github.com/ariel-nathan/atlas/blob/core/satellite/docs/issues/CORE-SATELLITE.json). Shared imagery reserves no geographic cell.

The [research brief](https://github.com/ariel-nathan/atlas/blob/core/satellite/docs/research/core-satellite.md) is at `docs/research/core-satellite.md`.

## Historical brief

The [Copernicus Jerusalem mosaic record](https://stac.dataspace.copernicus.eu/v1/collections/sentinel-2-global-mosaics/items/Sentinel-2_mosaic_2026_Q2_36SYA_0_0) dates the local observations to April–June 2026. The quarterly cloud filter combines different dates. Vegetation, construction and shorelines may differ in December. The outer context uses [NASA Blue Marble, July 2004, full-resolution C1](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/) to match the globe. The brief compares the geographic evidence in Arabic and Hebrew with the [UNESCO 148rev locator](https://whc.unesco.org/en/list/148/maps/). The layers do not represent live imagery or earlier historical periods.

Contains modified Copernicus Sentinel data 2026. Outer imagery by Reto Stöckli, NASA Earth Observatory and NASA Goddard Space Flight Center. Credits are embedded in the JPEGs. The brief records reuse terms and source links.

## Implementation and tests

- `tools/jerusalem_satellite.py` reads the required ranges from 36 public Sentinel-2 mosaic tiles. It checks the source samples and georeferencing, projects them to WGS84 and exports four north-up RGB images. The shared centre is 35.231° E, 31.777° N.
- `public/survey/jerusalem/imagery/` contains the manifest and JPEGs at approximately 500, 156, 40 and 10 m. Combined size is 23,154,576 bytes, about 194 MiB in RGBA8 before mipmaps. No new runtime dependencies.
- `node --test tests/jerusalem-satellite.test.mjs` passed all three tests under Node 26.13.0. They check nesting, scale, the Old City reference, dimensions, credit, integrity and size.
- `python tools/jerusalem_satellite.py PATH_TO_SCRATCH --offline` reproduced the JPEGs byte for byte. Comparing adjacent decoded rasters at 25 offsets gave peak luminance correlations at zero shift of 0.9637, 0.9924 and 0.9890. I inspected the regional views and the central crop at native scale.

## Limitations

The 40 m grid had 29 missing cells. They use samples from the same quarter at the coarser regional scale. Contrast and colour are balanced for display. Some offshore glint and acquisition differences may remain. The city view resolves blocks and terrain. Ground-level architecture comes from the other assignments. Amboise and the existing globe are unchanged.

## Main-thread review

The lead retains review of the precise source revision, source rights and geographic controls. Please inspect terrain registration, texture loading, blending across the four scales and the handoff to street geometry in the integrated WebGPU build. This branch supplies the assets and importer only.
