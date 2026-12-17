"""Rectify Wilson's 1864–65 plan. See docs/research/core-atlas1865.md for inputs."""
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

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "public/survey/jerusalem/archive"
SOURCE = "https://commons.wikimedia.org/wiki/File:1865_Ordnance_Survey_of_Jerusalem_Old_City_full_map.jpg"
SHA256 = "e2c2d272c62772ba4440daac6972ce44c2b030c0bb2e5e017f14971022d511a8"

# Inverse of ll in src/jerusalem/period.ts. x east, z south.
TO_WGS84 = Affine.translation(35.231, 31.777) * Affine.scale(1 / 94735, -1 / 110896)
# Just inside the printed frame. Coordinates refer to pixel edges.
WEST, NORTH = TO_WGS84 * (-890, -1420)
EAST, SOUTH = TO_WGS84 * (870, 1090)
HEIGHT = 4096
WIDTH = round(HEIGHT * 1760 / 2510)


def registration(points):
    """Fit the scan in local metres. Withheld points never enter the solve."""
    uv = np.array([p["pixel"] for p in points], dtype=float)
    design = np.column_stack((uv, np.ones(len(uv))))
    observed = np.array([~TO_WGS84 * tuple(p["lonLat"]) for p in points])
    fit = np.array([p["role"] == "fit" for p in points])
    check = np.array([p["role"] == "check" for p in points])
    if not (fit | check).all() or fit.sum() < 6 or check.sum() < 3:
        raise ValueError("Expected separate control and check sets")
    solution, _, rank, _ = np.linalg.lstsq(design[fit], observed[fit], rcond=None)
    if rank != 3:
        raise ValueError("Control points do not span a plane")

    transform = Affine(*solution.T.ravel())
    errors = np.linalg.norm(design @ solution - observed, axis=1)
    for point, error in zip(points, errors):
        print(f"{point['role']:5} {point['name']:32} {error:5.2f} m")
    rms = {}
    for role, subset in (("fit", fit), ("check", check)):
        rms[role] = float(np.sqrt(np.mean(errors[subset] ** 2)))
        print(f"{role} RMS {rms[role]:.2f} m, max {max(errors[subset]):.2f} m")
    return transform, round(rms["check"], 2)


def check_raster(original, baked, points, scan_to_grid):
    """Check decoded ink placement independently of GDAL's warper and JPEG codec."""
    minimum = 1.0
    for point in points:
        if point["role"] != "check":
            continue
        x, y = map(round, scan_to_grid * tuple(point["pixel"]))
        rows, cols = np.mgrid[y - 32:y + 32, x - 32:x + 32]
        reference = np.zeros(rows.shape)
        # Average sixteen equally spaced subpixels per output cell.
        for i in range(4):
            for j in range(4):
                u, v = ~scan_to_grid * (cols + (i + .5) / 4, rows + (j + .5) / 4)
                reference += original[v.astype(int), u.astype(int)] / 16
        score = np.corrcoef(reference.ravel(), baked[rows, cols].ravel())[0, 1]
        if not score > .85:
            raise ValueError(f"Raster check failed for {point['name']}, correlation {score}")
        minimum = min(minimum, score)
    print(f"Lowest check-window correlation {minimum:.3f}")


def bake(scan, out):
    with scan.open("rb") as data:
        if hashlib.file_digest(data, "sha256").hexdigest() != SHA256:
            raise ValueError("Expected the 18 November 2019 original from Wikimedia Commons")
    controls = json.loads((HERE / "plate1865.controls.json").read_text(encoding="utf-8"))
    transform, error = registration(controls["points"])
    grid = from_bounds(WEST, SOUTH, EAST, NORTH, WIDTH, HEIGHT)
    pixels = np.empty((HEIGHT, WIDTH), dtype=np.uint8)

    # Both JPEGs deliberately omit an embedded CRS. The JSON defines the final grid.
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", NotGeoreferencedWarning)
        with rasterio.open(scan) as src:
            original = src.read(1)
            reproject(
                original, pixels,
                src_transform=TO_WGS84 * transform, src_crs="EPSG:4326",
                dst_transform=grid, dst_crs="EPSG:4326",
                resampling=Resampling.lanczos, num_threads=1,
            )
        out.mkdir(parents=True, exist_ok=True)
        with rasterio.open(out / "1865.jpg", "w", driver="JPEG", quality=90,
                           width=WIDTH, height=HEIGHT, count=1, dtype="uint8") as dst:
            dst.write(pixels, 1)
        with rasterio.open(out / "1865.jpg") as baked:
            check_raster(original, baked.read(1), controls["points"], ~grid * TO_WGS84 * transform)

    metadata = {
        "year": 1865, "file": "1865.jpg",
        "west": WEST, "south": SOUTH, "east": EAST, "north": NORTH,
        "width": WIDTH, "height": HEIGHT,
        "source": SOURCE,
        "title": "Ordnance Survey of Jerusalem, 1864–65",
        "attribution": "Charles W. Wilson, 1865. Public domain via Wikimedia Commons. "
                       f"Controls {controls['attribution']} (ODbL 1.0).",
        "errorMetres": error,
        "controlSource": controls["credit"],
        "originalPixelToMetres": [list(transform[:3]), list(transform[3:6])],
    }
    (out / "1865.json").write_text(
        json.dumps(metadata, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n"
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("scan", type=Path, help="Original 12,000 × 17,474 monochrome JPEG")
    parser.add_argument("--out", type=Path, default=OUT)
    args = parser.parse_args()
    bake(args.scan, args.out)
