# Survey and imagery credits

Amboise · Geographic inputs acquired 16 December 2026

## France at local and regional scale

© IGN, Institut national de l’information géographique et forestière, France. Data obtained from the Géoplateforme. [Licence Ouverte / Open Licence 2.0](https://github.com/etalab/licence-ouverte/blob/master/LO.md). Source and retrieval date are given here for the altered elevation grids, masks and geographic controls. Any historical interpretation, removal of features or error belongs to the reconstruction.

- [RGE ALTI](https://www.data.gouv.fr/datasets/rge-alti-r) and BD ALTI provide the terrain. WMS layers ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES and ELEVATION.ELEVATIONGRIDCOVERAGE are sampled on nested metric grids. The compiled height data are resampled, filtered and quantized. Local grading and historical waterways are supplied by the simulator.
- [BD TOPO](https://www.data.gouv.fr/datasets/bd-topo-r) and [Référentiel à grande échelle](https://www.data.gouv.fr/datasets/referentiel-a-grande-echelle-rge) provide modern feature controls. Buildings, roads, surface water, streams and place names were consulted through the [public WFS](https://data.geopf.fr/wfs/ows?service=WFS&request=GetCapabilities). Local and regional water masks at 2, 8 and 32 metres per texel are rasterized from BD TOPO surface water and stream features. Small stream widths use the recorded width class. The local river and channel shapes are edited at runtime. The town buildings use newly modelled geometry.
- [Géoplateforme raster service](https://data.geopf.fr/wms-r?SERVICE=WMS&REQUEST=GetCapabilities) layers IGNF_HYDROGRAPHY.HYDROGRAPHY and IGNF_FORETS-ANCIENNES supply coarse water masks at 128 and 512 metres per texel, and woodland masks at every scale. The masks are derived from cartographic coverage with filtering. Line widths are illustrative. [IGN’s woodland specification](https://geoservices.ign.fr/sites/default/files/2025-06/DC_For%C3%AAts_anciennes_1-0.pdf) describes its nineteenth-century reference. It cannot establish woodland cover in 1495.

## Beyond the local survey

[WGS 84](https://earth-info.nga.mil/?dir=wgs84&action=wgs84) supplies reference ellipsoid parameters. The terrain corrections use Lambert-93 projection coordinates and the WGS 84 ellipsoid. Satellite colors use NASA Earth Observatory’s July 2004 Blue Marble composite. Global relief, cloud imagery and the sandbox night image are detailed in [orbital credits](/globe/credits.txt). Modern city lighting is disabled in the 1495 scene.

## Reproducibility

The repository includes the compiled binary survey, grid corrections, color masks and a SHA-256 manifest. The optional offline import uses tools/amboise_survey.py. The application has no Python or third-party rendering dependency. Live geographic products change, so future queries may give different results. For the historical interpretation and specific archival locators see the [historical brief](/survey/amboise/brief.html).
