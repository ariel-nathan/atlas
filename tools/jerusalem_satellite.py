"""Build the four north-up RGB rasters for the Jerusalem descent.

Run python tools/jerusalem_satellite.py /path/to/cache with numpy, rasterio,
Pillow, scipy and requests. All dependencies and network access are offline
build requirements only. The cache keeps original imagery outside the repo.
"""
import argparse
import hashlib
import json
import math
import warnings
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import rasterio
import requests
from PIL import Image, ImageEnhance, ImageFilter
from rasterio.errors import NotGeoreferencedWarning
from rasterio.transform import from_bounds
from rasterio.warp import reproject, Resampling, transform_bounds
from rasterio.windows import Window, from_bounds as window_from_bounds
from requests.adapters import HTTPAdapter
from scipy import ndimage
from urllib3.util.retry import Retry

OUT = Path(__file__).resolve().parents[1] / "public/survey/jerusalem/imagery"
MOSAIC = "https://data.source.coop/tge-labs/sentinel-2-quarterly-cloudless-mosaics/2026/Q2"
MARBLE = ("https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/"
          "bmng-topography-bathymetry/july/world.topo.bathy.200407.3x21600x21600.C1.jpg")
NASA = ("Blue Marble Next Generation with topography and bathymetry. July 2004. "
        "NASA Earth Observatory, Reto Stockli, NASA Goddard Space Flight Center.")
CREDIT = "Contains modified Copernicus Sentinel data 2026."
NODATA = -32768
# File, outer pixel edges west/south/east/north in WGS84, width, height.
CONTEXT = ("context.jpg", (27.231, 24.977, 43.231, 38.577), 3584, 3046)
REGION = ("region.jpg", (32.591, 29.519, 37.871, 34.035), 3200, 3200)
HILLS = ("hills.jpg", (34.475, 31.129, 35.987, 32.425), 3584, 3584)
CITY = ("city.jpg", (35.015, 31.592, 35.447, 31.962), 4096, 4096)
TILES = """
36RVT 36RWT 36RXT 36RYT 37RBN 37RCN
36RVU 36RWU 36RXU 36RYU 37RBP 37RCP
36RVV 36RWV 36RXV 36RYV 37RBQ 37RCQ
36SVA 36SWA 36SXA 36SYA 37SBR 37SCR
36SVB 36SWB 36SXB 36SYB 37SBS 37SCS
36SVC 36SWC 36SXC 36SYC 37SBT 37SCT
""".split()
LOCAL = {"36RXV", "36RYV", "36SXA", "36SYA"}
BANDS = ["B04", "B03", "B02"]
# Hash the original NASA file and the Sentinel samples actually consumed at
# each resolution. Catch changed upstream processing or an incomplete cache.
SOURCE_HASH = {
    "context.jpg": "ee8490ab1eb35d620d8d1ad8e69b3234c0b050e4eddb80e7232a2d165e475aa0",
    "region.jpg": "0db01c4d6f406b431e02311f43d43fc730d5b37c0148a6998bc629d01c08d10c",
    "hills.jpg": "e3728525a127e6956f6d90ea9b1f27c27491daea3f4f276c1186092bd5d523c4",
    "city.jpg": "a2d642ad4c96554ebf471553f611d97d3f3b9241cb6b33de5ab762e5eac7809d",
}


def session():
    client = requests.Session()
    retry = Retry(total=4, backoff_factor=1, status_forcelist=[429, 500, 502, 503, 504])
    client.mount("https://", HTTPAdapter(max_retries=retry))
    return client


def fetch_band(cache, tile, band):
    """Fetch the overview prefix plus only the native blocks touching the city."""
    path = cache / f"{tile}-{band}.tif"
    if path.exists():
        return
    tmp = path.with_suffix(".part")
    url = f"{MOSAIC}/{tile}_0_0/{band}.tif"
    with session() as client, tmp.open("wb") as out:
        def fetch(start, stop):
            r = client.get(url, headers={"Range": f"bytes={start}-{stop - 1}"}, timeout=90)
            r.raise_for_status()
            if (r.status_code != 206 or len(r.content) != stop - start
                    or not r.headers["Content-Range"].startswith(f"bytes {start}-{stop-1}/")):
                raise ValueError(f"Unexpected byte range for {url}")
            client.headers["If-Match"] = r.headers["ETag"]
            out.seek(start)
            out.write(r.content)
            out.flush()

        # Copernicus orders the overviews before full-resolution tiles.
        # Omitted ranges in the scratch GeoTIFF must never be sampled.
        prefix = 15_000_000 if tile in LOCAL else 1_200_000
        fetch(0, prefix)
        with rasterio.open(tmp) as f:
            if f.overviews(1) != [2, 4, 8, 16, 32] or f.shape != (10008, 10008):
                raise ValueError(f"Unexpected COG layout for {url}")
            if f.crs.to_epsg() != 32600 + int(tile[:2]) or f.nodata != NODATA:
                raise ValueError(f"Unexpected registration for {url}")
            # Next larger overview starts immediately after our last needed one.
            end = int(f.get_tag_item("BLOCK_OFFSET_0_0", "TIFF", bidx=1,
                                     ovr=0 if tile in LOCAL else 2))
            if end > prefix:
                fetch(prefix, end)
            if tile in LOCAL:
                win = city_window(f)
                bh, bw = f.block_shapes[0]
                left = win.col_off // bw
                right = (win.col_off + win.width - 1) // bw

                def block(key, col, row):
                    tag = f"BLOCK_{key}_{col}_{row}"
                    return int(f.get_tag_item(tag, "TIFF", bidx=1))

                # A row's blocks form one contiguous range in these COGs.
                for j in range(win.row_off // bh, (win.row_off + win.height - 1) // bh + 1):
                    fetch(block("OFFSET", left, j),
                          block("OFFSET", right, j) + block("SIZE", right, j))
    tmp.replace(path)
    print("Fetched", path.name, flush=True)


def city_window(src):
    # Extra native samples for the cubic reprojection kernel.
    roi = src.window(*transform_bounds("EPSG:4326", src.crs, *CITY[1]))
    x = max(0, int(roi.col_off) - 4)
    y = max(0, int(roi.row_off) - 4)
    right = min(src.width, int(roi.col_off + roi.width) + 5)
    bottom = min(src.height, int(roi.row_off + roi.height) + 5)
    return Window(x, y, right - x, bottom - y)


def download(cache):
    cache.mkdir(exist_ok=True, parents=True)
    context = cache / Path(MARBLE).name
    if not context.exists():
        with session() as client:
            r = client.get(MARBLE, timeout=120)
            r.raise_for_status()
            tmp = context.with_suffix(".part")
            tmp.write_bytes(r.content)
            tmp.replace(context)
    order = sorted(TILES, key=lambda t: t not in LOCAL)
    with ThreadPoolExecutor(6) as pool:
        jobs = [pool.submit(fetch_band, cache, tile, band) for tile in order for band in BANDS]
        for job in jobs:
            job.result()


def context_image(cache):
    file, bounds, width, height = CONTEXT
    path = cache / Path(MARBLE).name
    with path.open("rb") as src:
        if hashlib.file_digest(src, "sha256").hexdigest() != SOURCE_HASH[file]:
            raise ValueError("NASA C1 source checksum failed")
    # NASA's C1 covers 0–90 east, 0–90 north at 240 pixels per degree.
    # The published JPEG has no internal affine, unlike the GeoTIFF.
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", NotGeoreferencedWarning)
        with rasterio.open(path) as src:
            if src.shape != (21600, 21600) or src.count != 3:
                raise ValueError("Unexpected NASA C1 image")
            native = from_bounds(0, 0, 90, 90, src.width, src.height)
            region = window_from_bounds(*bounds, native)
            rgb = src.read(window=region, out_shape=(3, height, width),
                           resampling=Resampling.lanczos)
    return Image.fromarray(rgb.transpose(1, 2, 0))


def mosaic(cache, layer, overview=None):
    """Use the UTM affine of each COG, including the noninteger overview scales."""
    file, bounds, width, height = layer
    dest = np.full((3, height, width), NODATA, np.int16)
    target = from_bounds(*bounds, width, height)
    digest = hashlib.sha256()
    options = {} if overview is None else {"overview_level": overview}
    for tile in (TILES if layer == REGION else sorted(LOCAL)):
        for channel, band in enumerate(BANDS):
            with rasterio.open(cache / f"{tile}-{band}.tif", **options) as src:
                roi = city_window(src) if layer == CITY else Window(0, 0, src.width, src.height)
                grid = src.window_transform(roi)
                data = src.read(1, window=roi)
                digest.update(str((tile, band, src.crs.to_epsg(), *grid)).encode())
                digest.update(data.astype("<i2", copy=False))
                reproject(data, dest[channel], src_transform=grid, src_crs=src.crs,
                          src_nodata=NODATA, dst_transform=target, dst_crs="EPSG:4326",
                          dst_nodata=NODATA, init_dest_nodata=False, resampling=Resampling.cubic)
    if digest.hexdigest() != SOURCE_HASH[file]:
        raise ValueError(f"Source checksum failed for {file}")
    return dest


def fill_hills(hills, region):
    # Only 29 missing pixels on the 40 m grid. Use the nearest valid coarser
    # observation from the same mosaic, sampled at the missing pixel's centre.
    row, col = np.where((hills == NODATA).any(axis=0))
    fine = from_bounds(*HILLS[1], *HILLS[2:])
    coarse = from_bounds(*REGION[1], *REGION[2:])
    x, y = (~coarse * fine) * (col + .5, row + .5)
    hills[:, row, col] = region[:, y.astype(int), x.astype(int)]
    print(f"Filled {len(row)} missing hill pixels from the regional raster")


def grade(data, mediterranean):
    """Apply one display curve to visible reflectance at all three scales."""
    if (data == NODATA).any():
        raise ValueError("Unfilled source gap")
    stops = [0, 200, 400, 700, 1200, 1700, 2350, 3200, 4200, 5200, 6400, 8200, 10000]
    values = [7, 20, 35, 56, 90, 121, 157, 185, 208, 225, 239, 249, 253]
    result = np.empty_like(data, dtype=np.uint8)
    for i, gain in enumerate((1.0, 1.065, 1.18)):
        result[i] = np.rint(np.interp(data[i] * gain, stops, values))
    if mediterranean:
        reduce_glint(data, result)
    image = Image.fromarray(result.transpose(1, 2, 0))
    image = ImageEnhance.Color(image).enhance(1.07)
    return image.filter(ImageFilter.UnsharpMask(radius=1.15, percent=38, threshold=4))


def reduce_glint(data, result):
    # The upper-left sea has a visible sunglint stripe between satellite tracks.
    # Use the red excess as a proxy for glare over blue water. Only the connected
    # Mediterranean surface is adjusted. Inland water keeps its own colour.
    red, green, blue = data
    labels, _ = ndimage.label((red < 1200) & (blue > red * .96) & (green > red * .86))
    if labels[0, 0] == 0:
        raise ValueError("Missing Mediterranean at the northwest corner")
    water = ndimage.binary_fill_holes(labels == labels[0, 0])
    weight = ndimage.uniform_filter(water.astype(np.float32), size=3)
    weight *= np.clip((1150 - red) / 320, 0, 1)
    glint = np.maximum(red - 175, 0).astype(np.float32)
    g = green - red + .075 * glint
    display = (15 + .025 * (red - glint),
               49 + .065 * (g - 60) + .12 * np.maximum(g - 75, 0),
               89 + .055 * (blue - red + .23 * glint - 230))
    for i, target in enumerate(display):
        colour = result[i] + weight * (target - result[i])
        result[i] = np.rint(colour.clip(0, 255))


def check_registration(coarse, fine):
    """Compare decoded luminance on shared pixel edges and test +/-2 pixel slips."""
    name, extent, width, height = coarse
    child, area, w, h = fine
    grid = from_bounds(*extent, width, height)
    target = from_bounds(*area, w, h)
    # Retain only whole coarse pixels inside the child. Transfer the exact
    # crop edges to the child grid, then downsample that same footprint.
    roi = window_from_bounds(*area, grid)
    left, top = math.ceil(roi.col_off), math.ceil(roi.row_off)
    right, bottom = int(roi.col_off + roi.width), int(roi.row_off + roi.height)
    remap = ~target * grid
    box = remap * (left, top) + remap * (right, bottom)
    with Image.open(OUT / name) as parent, Image.open(OUT / child) as detail:
        overlap = parent.convert("L").crop((left, top, right, bottom))
        detail = detail.convert("L").resize(overlap.size, Image.Resampling.LANCZOS, box=box)
        a = np.asarray(overlap, dtype=np.float32)[2:-2, 2:-2]
        b = np.asarray(detail, dtype=np.float32)

    def score(x, y):
        shifted = b[y:y+a.shape[0], x:x+a.shape[1]]
        return ((a - a.mean()) * (shifted - shifted.mean())).mean() / (a.std() * shifted.std())

    scores = np.array([[score(x, y) for x in range(5)] for y in range(5)])
    print(f"{name} to {child} luminance correlation {scores[2, 2]:.4f}")
    if not (scores[2, 2] > .90 and scores.argmax() == 12):
        raise ValueError(f"Inconsistent coverage or alignment in {child}")


def build(cache):
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = []

    def save(layer, image):
        name, (west, south, east, north), width, height = layer
        if image.mode != "RGB" or image.size != (width, height):
            raise ValueError(f"Wrong format for {name}")
        image.save(OUT / name, quality=93, subsampling=0, optimize=True,
                   comment=(NASA if layer == CONTEXT else CREDIT).encode())
        manifest.append(dict(file=name, west=west, south=south, east=east, north=north,
                             width=width, height=height))
        print(f"{name} {(OUT / name).stat().st_size:,} bytes", flush=True)

    save(CONTEXT, context_image(cache))
    region = mosaic(cache, REGION, overview=3)
    save(REGION, grade(region, True))
    hills = mosaic(cache, HILLS, overview=1)
    fill_hills(hills, region)
    del region
    save(HILLS, grade(hills, True))
    del hills
    save(CITY, grade(mosaic(cache, CITY), False))
    layers = (CONTEXT, REGION, HILLS, CITY)
    for parent, child in zip(layers, layers[1:]):
        check_registration(parent, child)
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n",
                                       encoding="utf-8", newline="\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path)
    parser.add_argument("--offline", action="store_true", help="Use previously cached inputs")
    args = parser.parse_args()
    if not args.offline:
        download(args.cache)
    build(args.cache)
