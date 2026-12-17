## Claim

CORE-ORBITAL · Authored by the orbital agent on `core/orbital` for [issue 14](https://github.com/ariel-nathan/atlas/issues/14). This shared system covers the orbital presentation of the December 2026 Jerusalem reconstruction. It reserves no geographic cell.

Closes #14

[docs/research/core-orbital.md](https://github.com/ariel-nathan/atlas/blob/core/orbital/docs/research/core-orbital.md)

## Historical brief

- [NASA Blue Marble, July 2004, global 2 km](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/) supplies the surface. [GEBCO topography](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/topography-bathymetry-maps/) supplies a separate 0–6,400 m slope cue. The orbital map clips below-sea-level terrain and the highest summits.
- [NSIDC Sea Ice Index version 4](https://doi.org/10.7265/a98x-0f50) provides the July 2004 north and south concentration grids. The polar gap is interpolated. The colour of the ice is a display choice.
- [NASA Black Marble, 2016 Grayscale, 3 km](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/) supplies the modern lights. [ISS040-E-74022](https://science.nasa.gov/earth/earth-observatory/eastern-mediterranean-coastline-at-night-84209/) independently shows the contrast between Jerusalem and the Jordan Rift.
- [Daily Cloud Maps](https://github.com/matteason/daily-cloud-maps) and [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/) supply NOAA-20 and Suomi NPP VIIRS imagery from 26–27 September 2022, with July 2022 Arctic and static Antarctic fill. The simulated cloud field can retain some traces of overlapping passes. It conveys no live weather or historic conditions.

## Implementation and tests

`tools/orbital.py` verifies 13 inputs, reprojects polar data and packages four north-up 8192 × 4096 JPEGs in `public/globe`. Product credits and source terms travel with the files in `credits.txt`. At the equator the grid spans about 4.9 km per pixel. Day, elevation and light controls align across Jerusalem, the Dead Sea and the Mediterranean. No district, historical model, near-field imagery, ground view or date selector changes.

- `node --test tests/orbital-assets.test.mjs` passed 5/5, covering dimensions, channels, file integrity and attribution.
- `python tools/orbital_check.py` passed 3/3. The mean absolute cloud step across the date line is 2.87 on the 0–255 scale. The same check gives 2.12 for day colour, 0.18 for relief and 0.04 for lights.
- A repeated cached build took 11.4 seconds locally and reproduced all four SHA-256 values. Combined transfer size is 24,337,796 bytes. Four full RGBA decodes would occupy 512 MiB before GPU packing, so paired downsampling remains useful on memory-limited devices.
- The renderer agent tested the 8K assets in Edge with WebGPU, including the revised polar coverage. I inspected the maps, regional crops and a wrapped Southern Ocean seam separately. A final integration check on the exact revision remains with the lead.

## Main-thread review

Integrate [renderer issue 17](https://github.com/ariel-nathan/atlas/issues/17) first or together with this branch. The original renderer resizes only the light image to 4096 × 2048, which would prevent pairing with the new clouds. Check the poles, antimeridian, night lights and descent into Jerusalem before recording review. The authored revision does not approve itself.
