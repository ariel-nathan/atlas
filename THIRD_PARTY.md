# Atlas source credits and reuse

The [MIT license](LICENSE) covers original Atlas software. Third-party material keeps its own terms, including geographic data embedded in source files. Retain the relevant notices when sharing a build, extract, screenshot or video. The data providers do not endorse this project.

## Jerusalem

- **Map and place names.** [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via Geofabrik. The [adapted database](public/survey/jerusalem/map.bin), [name records](public/survey/jerusalem/names.json) and OpenStreetMap control data are available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Height estimates adapt GHS-OBAT R2024A, European Commission Joint Research Centre, © European Union 1995–2026, with Overture Maps. The [map notes](public/survey/jerusalem/map.md) document the inputs, changes and reuse terms. Keep the [map attribution](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) visible and the adapted database available.
- **Elevation.** The city and regional grids adapt Copernicus WorldDEM-30 and WorldDEM™-90. The [source, liability and redistribution notices](public/survey/jerusalem/dem.md) form part of this notice. Preserve them and pass the obligations on to subsequent users. Lossless compression of the map and elevation data leaves their terms unchanged.
- **Regional imagery.** Contains modified Copernicus Sentinel data 2026. The outer view uses NASA Earth Observatory’s Blue Marble, Reto Stöckli, NASA Goddard Space Flight Center. See the [satellite sources and processing](docs/research/core-satellite.md).
- **Historical maps.** The [1865 Wilson surveys](docs/research/core-atlas1865.md) and [1945–46 Survey of Palestine maps](docs/research/core-atlas1945.md) use public-domain source sheets via Wikimedia Commons and the Eran Laor Cartographic Collection, National Library of Israel. The [July 1980 CIA map](docs/research/core-atlas1980.md), Library of Congress, Geography and Map Division, is public domain in the US. Keep the [registration and source records](public/survey/jerusalem/archive/) with the images. Modern alignment data have separate credits.

## Globe and preview images

The [orbital credits](public/globe/credits.txt) document NASA Earth Observatory, NSIDC, GEBCO, NASA GIBS, NOAA VIIRS and Matt Eason’s CC0 Daily Cloud Maps. The lower-resolution WebP files in `public/preview/` derive from these orbital and regional images and from the historical surveys credited above. The `survey-*.webp` files preserve the extent and alignment in each [archive registration record](public/survey/jerusalem/archive/). Their source credits also apply when those images appear in a rendered preview.

The [launch artwork](public/launch/jerusalem.jpg) and [instrumental trailer](public/launch/atlas.mp4) use the Atlas renderer. Keep the [video and map credits](public/launch/credits.txt) with these media. The promotional images and soundtrack are separate from the software license.

The [Amboise archive](public/survey/amboise/credits.md) includes adapted IGN France data under the Open Licence 2.0, retrieved 16 December 2026.

## Fonts and software

- [Inter](public/fonts/OFL-Inter.txt) and [IBM Plex Mono](public/fonts/OFL-Plex.txt) use the SIL Open Font License 1.1. Keep both notices with the fonts.
- The [WebAssembly planner](docs/spatial.md) uses Chris Wellons’ lowbias32 parameters under the Unlicense. Its Rust 1.99.1 standard library and bundled components have [separate copyright and license notices](public/engine/COPYRIGHT-library.html), served at `/engine/COPYRIGHT-library.html`.
- Vite’s browser preload helpers are © 2019–present, VoidZero Inc. and Vite contributors, under the [MIT license](LICENSE). The installed package includes the full [Vite notices](https://github.com/vitejs/vite/blob/main/packages/vite/LICENSE.md).
