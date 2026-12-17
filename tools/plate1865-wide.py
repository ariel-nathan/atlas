"""Rectify the NLI environs sheet. See docs/research/core-atlas1865.md."""
import argparse
import hashlib
import json
from pathlib import Path
import warnings

import numpy as np
import rasterio
from rasterio import Affine
from rasterio.errors import NotGeoreferencedWarning
from rasterio.transform import from_bounds
from rasterio.warp import Resampling, reproject
from rasterio.windows import Window

from plate1865 import HERE, OUT, TO_WGS84, check_raster, registration

SOURCE = "https://www.nli.org.il/en/maps/NNL_ALEPH990023682170205171/NLI"
SHA256 = "4fbc94afeda1ccab526b4e27e5dfe0ae06680f22bfd6acd337281d31e91c520c"
WEST, NORTH = TO_WGS84 * (-2600, -1650)
EAST, SOUTH = TO_WGS84 * (1580, 1400)
WIDTH = 4096
HEIGHT = round(WIDTH * 3050 / 4180)
# Read just the central survey area, with a margin for the filter and the join.
CROP = Window(930, 6750, 9930, 7286)


def gap_edges(gap, columns):
    """Half-open intervals of unprinted cloth, in raw scan coordinates."""
    x, north, south = np.asarray(gap).T
    if not np.all(np.diff(x) > 0) or np.min(columns) < x[0] or np.max(columns) > x[-1]:
        raise ValueError("Missing or unordered mounting-gap observations")
    return tuple(np.rint(np.interp(columns, x, y)).astype(int) for y in (north, south))


def joined_points(controls):
    for p in controls["points"]:
        u, v = p["pixel"]
        a, b = gap_edges(controls["gap"], u)
        if a <= v < b:
            raise ValueError(f"Point on unprinted cloth: {p['name']}")
        yield dict(p, pixel=[u, int(v + b - a) if v < a else v])


def join_panels(rgb, gap):
    """Slide the upper panel down by whole pixels. Keep every row outside the gap."""
    cols = np.arange(rgb.shape[2])
    a, b = gap_edges(gap, cols + CROP.col_off)
    a -= CROP.row_off
    b -= CROP.row_off
    if not np.all((a > 0) & (b > a) & (b < rgb.shape[1])):
        raise ValueError("Invalid mounting gap")
    top = rgb[:, a - 1, cols].copy()
    bottom = rgb[:, b, cols].copy()
    # Copy runs of columns with identical source and destination edges.
    changes = np.flatnonzero((np.diff(a) != 0) | (np.diff(b) != 0)) + 1
    for left, right in zip(np.r_[0, changes], np.r_[changes, len(cols)]):
        offset = b[left] - a[left]
        rgb[:, offset:b[left], left:right] = rgb[:, :a[left], left:right].copy()
    if not (np.array_equal(rgb[:, b - 1, cols], top) and np.array_equal(rgb[:, b, cols], bottom)):
        raise ValueError("Mounting join changed the edge pixels")


def bake(scan, out):
    with scan.open("rb") as data:
        if hashlib.file_digest(data, "sha256").hexdigest() != SHA256:
            raise ValueError("Expected NLI FL47890604, 28 July 2023 original on Wikimedia Commons")
    controls = json.loads((HERE / "plate1865-wide.controls.json").read_text(encoding="utf-8"))
    points = list(joined_points(controls))
    transform, error = registration(points)
    origin = Affine.translation(CROP.col_off, CROP.row_off)
    cropped = [dict(p, pixel=~origin * tuple(p["pixel"])) for p in points]
    source = TO_WGS84 * transform * origin
    grid = from_bounds(WEST, SOUTH, EAST, NORTH, WIDTH, HEIGHT)
    for x in (0, WIDTH):
        for y in (0, HEIGHT):
            u, v = ~source * grid * (x, y)
            # Top rows vacated by the north panel must never reach the plate.
            if not (10 < u < CROP.width - 10 and 50 < v < CROP.height - 10):
                raise ValueError("Grid extends beyond usable scan area")

    pixels = np.empty((3, HEIGHT, WIDTH), dtype=np.uint8)
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", NotGeoreferencedWarning)
        with rasterio.open(scan) as src:
            original = src.read(window=CROP)
        join_panels(original, controls["gap"])
        reproject(
            original, pixels,
            src_transform=source, src_crs="EPSG:4326",
            dst_transform=grid, dst_crs="EPSG:4326",
            resampling=Resampling.lanczos, num_threads=1,
        )
        out.mkdir(parents=True, exist_ok=True)
        with rasterio.open(out / "1865-wide.jpg", "w", driver="JPEG", quality=93,
                           width=WIDTH, height=HEIGHT, count=3, dtype="uint8") as dst:
            dst.write(pixels)
        with rasterio.open(out / "1865-wide.jpg") as baked:
            check_raster(original[1], baked.read(2), cropped, ~grid * source)

    metadata = {
        "year": 1865, "file": "1865-wide.jpg",
        "west": WEST, "south": SOUTH, "east": EAST, "north": NORTH,
        "width": WIDTH, "height": HEIGHT,
        "source": SOURCE,
        "title": "Ordnance Survey of Jerusalem, environs, 1864–65",
        "attribution": "Charles W. Wilson, 1865. Public domain. Eran Laor Cartographic Collection, "
                       'National Library of Israel (אוסף המפות ע"ש ערן לאור), via Wikimedia Commons. '
                       f"Controls {controls['attribution']} (ODbL 1.0).",
        "errorMetres": error,
        "controlSource": controls["credit"],
        # Upper-panel pixels take the documented gap correction first.
        "originalPixelToMetres": [list(transform[:3]), list(transform[3:6])],
    }
    (out / "1865-wide.json").write_text(
        json.dumps(metadata, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n"
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("scan", type=Path, help="Original NLI 12,631 × 16,702 RGB JPEG")
    parser.add_argument("--out", type=Path, default=OUT)
    args = parser.parse_args()
    bake(args.scan, args.out)
