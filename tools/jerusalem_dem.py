"""Bake Jerusalem's offline height grids from the public Copernicus DEM.

Run python tools/jerusalem_dem.py PATH_TO_CACHE with curl, numpy, rasterio,
pyproj and scipy installed. The cache holds the source COGs outside the repo.
See public/survey/jerusalem/dem.md for attribution and licence conditions.
"""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from hashlib import sha256
import json
from pathlib import Path
import struct
import subprocess
import sys

import numpy as np
from pyproj import Proj
import rasterio
from scipy.ndimage import gaussian_filter, grey_opening, map_coordinates

OUT = Path(__file__).resolve().parents[1] / 'public' / 'survey' / 'jerusalem'
LON, LAT, HEIGHT = 35.231, 31.777, 750
PROJECT = Proj(proj='ortho', lon_0=LON, lat_0=LAT, ellps='WGS84')
GRIDS = [(30, 400), (120, 512), (480, 672)]  # step in m, half-width in steps
WEST, NORTH, EAST, SOUTH = 31, 35, 39, 28


def tile(latitude, longitude, resolution):
    return f'Copernicus_DSM_COG_{resolution // 3:02d}_N{latitude:02d}_00_E{longitude:03d}_00_DEM'


def sources(cache):
    def fetch(resolution, name):
        url = f'https://copernicus-dem-{resolution}m.s3.amazonaws.com/{name}'
        file = cache / Path(name).name
        if not file.is_file():
            tmp = file.with_suffix('.part')
            subprocess.run(['curl', '-fLsS', '--retry', '3', '--max-time', '180',
                            '--output', str(tmp), url], check=True)
            tmp.replace(file)
        return file

    index = fetch(90, 'tileList.txt')
    listed = set(index.read_text(encoding='ascii').splitlines())
    names = {(lat, lon): tile(lat, lon, 90)
             for lat in range(SOUTH, NORTH) for lon in range(WEST, EAST)}
    # Only the eight open-water Mediterranean cells are absent in this extent.
    ocean = {(32, lon) for lon in range(31, 34)} | {(33, lon) for lon in range(31, 35)} | {(34, 31)}
    if {key for key, name in names.items() if name not in listed} != ocean:
        raise ValueError('Unexpected GLO-90 coverage. Check the AWS tile index.')
    city = tile(31, 35, 30)
    near = fetch(30, f'{city}/{city}.tif')
    land = {key: name for key, name in names.items() if key not in ocean}
    with ThreadPoolExecutor(max_workers=3) as pool:
        files = pool.map(lambda n: fetch(90, f'{n}/{n}.tif'), land.values())
        region = dict(zip(land, files, strict=True))
    return near, region, index


def read(file, lat, lon, size):
    with rasterio.open(file) as ds:
        if (ds.shape != (size, size) or ds.crs.to_epsg() != 4326
                or not np.allclose(ds.xy(0, 0), (lon, lat + 1), rtol=0)
                or not np.allclose(ds.res, (1 / size, 1 / size), rtol=0)):
            raise ValueError(f'Unexpected geographic registration in {file}')
        h = ds.read(1)
        if not (-500 < h.min() and h.max() < 3200):
            raise ValueError(f'Unexpected height range or voids in {file}')
        return h


def sample(field, west, north, density, step, radius):
    # The AWS tile's upper-left sample is a point at (west, north).
    axis = np.arange(-radius, radius + 1) * step
    result = np.empty((axis.size, axis.size), dtype=np.float32)
    for start in range(0, axis.size, 128):
        x, z = np.meshgrid(axis, axis[start:start+128])
        lon, lat = PROJECT(x, -z, inverse=True)
        row, col = (north - lat) * density, (lon - west) * density
        result[start:start+128] = map_coordinates(field, (row, col), order=1, cval=np.nan)
    if not np.all(np.isfinite(result)):
        raise ValueError('Projection outside the supplied grid')
    return result


def city_grid(near):
    step, radius = GRIDS[0]
    field = read(near, 31, 35, 3600)
    h = sample(field, 35, 32, 3600, step, radius + 8)
    # A parabolic opening suppresses sharp roof returns, preserving a plane
    # of any slope. A soft filter rounds off the residual cell transitions.
    dz, dx = np.mgrid[-2:3, -2:3]
    opened = grey_opening(h, structure=-1.0 * (dz*dz + dx*dx))
    return gaussian_filter(opened, 0.72)[8:-8, 8:-8]


def regional_grids(region):
    # Use a common mosaic so filtering crosses the one-degree tile seams.
    density = 1200
    shape = (density * (NORTH-SOUTH), density * (EAST-WEST))
    mosaic = np.zeros(shape, dtype=np.float32)
    for (lat, lon), file in region.items():
        r, c = (NORTH-1-lat) * density, (lon-WEST) * density
        mosaic[r:r+density, c:c+density] = read(file, lat, lon, density)
    step, radius = GRIDS[1]
    mid = sample(mosaic, WEST, NORTH, density, step, radius)
    yield gaussian_filter(mid, 0.55)
    step, radius = GRIDS[2]
    # Low-pass the 3 arcsecond raster before reduction to the broadest grid.
    gaussian_filter(mosaic, (2.4, 2.8), output=mosaic)
    yield sample(mosaic, WEST, NORTH, density, step, radius)


def bake(cache):
    cache.mkdir(parents=True, exist_ok=True)
    near, region, index = sources(cache)
    data = bytearray(struct.pack('<4siii', b'JDE1', round(LON*1e6), round(LAT*1e6), HEIGHT))
    for grid in (city_grid(near), *regional_grids(region)):
        data.extend(np.rint(grid * 10).astype('<i2').tobytes())
    files = [near, index, *region.values()]
    report = {
        'source': 'Copernicus DEM 2021, GLO-30 Public and GLO-90, via AWS',
        'lastDownloadUTC': datetime.fromtimestamp(max(f.stat().st_mtime for f in files),
                                                 timezone.utc).date().isoformat(),
        'sourceSHA256': {f.name: sha256(f.read_bytes()).hexdigest() for f in sorted(files)},
        'dem.bin': {'bytes': len(data), 'sha256': sha256(data).hexdigest()},
    }
    OUT.mkdir(exist_ok=True, parents=True)
    (OUT / 'dem.bin').write_bytes(data)
    (OUT / 'dem.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8', newline='\n')
    print(report['dem.bin'])


if __name__ == '__main__':
    bake(Path(sys.argv[1]))
