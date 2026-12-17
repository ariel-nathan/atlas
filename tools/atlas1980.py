"""Register the Library of Congress master of Jerusalem and vicinity (July 1980).

Offline usage: python tools/atlas1980.py path/to/ct012054.tif [--output DIR]
See docs/research/core-atlas1980.md for the original, controls and limits.
US Central Intelligence Agency, public domain in the US. Source copy from
the Library of Congress, Geography and Map Division.
"""

import argparse
from hashlib import sha256
import json
from math import atan2, degrees
from pathlib import Path

import numpy as np
from PIL import Image
from pyproj import Transformer


ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "public/survey/jerusalem/archive"
MASTER = "https://tile.loc.gov/storage-services/master/gmd/gmd7/g7504/g7504j/ct012054.tif"
DIGEST = "9512023648f92759ae6dd86564fe8e02b30cfd2a5e82b280a7772e0c97056dfe"

# Geographic outer pixel edges just inside the four sides of the printed frame.
WEST, SOUTH, EAST, NORTH = 35.13325, 31.6901, 35.3027, 31.8856
WIDTH, HEIGHT = 1784, 2410
PLANE = Transformer.from_pipeline(
    "+proj=pipeline +step +proj=cart +ellps=WGS84 "
    "+step +proj=topocentric +ellps=WGS84 +lat_0=31.777 +lon_0=35.231 +h_0=750"
)


def ground(lon, lat):
    """Atlas coordinates in tangent metres, east and south as real and imaginary."""
    east, north, _ = PLANE.transform(lon, lat, 750)
    return complex(east, -north)


def reference(row):
    if "grid" in row:
        datum = Transformer.from_crs(28191, 4326, always_xy=True, allow_ballpark=False)
        lon_lat = datum.transform(*row["grid"])
        if max(abs(a - b) for a, b in zip(lon_lat, row["lonLat"])) > 1e-7:
            raise ValueError("Check EPSG operation 1074 for " + row["id"])
    if "eastSouth" in row:
        return complex(*row["eastSouth"])
    return ground(*row["lonLat"])


def fit(rows):
    # A single complex multiplier and translation give a similarity, with
    # no anisotropic scaling or local warping of the cartographer's linework.
    pixels = np.array([complex(*row["pixel"]) for row in rows])
    metres = np.array([reference(row) for row in rows])
    system = np.column_stack([pixels, np.ones(len(rows))])
    return np.linalg.lstsq(system, metres, rcond=None)[0]


def residuals(rows, factor, origin):
    errors = []
    for row in rows:
        predicted = factor * complex(*row["pixel"]) + origin
        delta = predicted - reference(row)
        print(f"{row['id']:18s} {delta.real:7.1f} {delta.imag:7.1f} {abs(delta):7.1f}")
        errors.append(abs(delta))
    rms = float(np.sqrt(np.mean(np.square(errors))))
    return round(rms, 2), round(float(max(errors)), 2)


def leave_one_out(rows):
    """Sensitivity at sparse outer controls when each is dropped in turn."""
    errors = []
    for i, row in enumerate(rows):
        factor, origin = fit(rows[:i] + rows[i+1:])
        prediction = factor * complex(*row["pixel"]) + origin
        errors.append(abs(prediction - reference(row)))
    return round(float(np.sqrt(np.mean(np.square(errors)))), 2)


def mesh(factor, origin):
    def source(x, y):
        lon = WEST + x / WIDTH * (EAST - WEST)
        lat = NORTH - y / HEIGHT * (NORTH - SOUTH)
        point = (ground(lon, lat) - origin) / factor
        u, v = float(point.real), float(point.imag)
        # Approximate inner neatline in the tilted scan, plus a sampling margin.
        if not (371.5 - 0.0038*y <= u <= 2161.8 - 0.0038*y and
                454 + 0.004*x <= v <= 2871 + 0.004*x):
            raise ValueError(f"Outside the printed frame at {u}, {v}")
        return u, v

    # Piecewise bilinear inversion approximates the ellipsoid-to-plane step.
    # Pillow takes source corners counterclockwise from the upper left.
    step = 64
    for top in range(0, HEIGHT, step):
        bottom = min(HEIGHT, top + step)
        for left in range(0, WIDTH, step):
            right = min(WIDTH, left + step)
            box = (left, top, right, bottom)
            quad = (*source(left, top), *source(left, bottom),
                    *source(right, bottom), *source(right, top))
            yield box, quad


def build(path, output):
    if sha256(path.read_bytes()).hexdigest() != DIGEST:
        raise ValueError("Expected the unmodified Library of Congress ct012054.tif master")
    controls = json.loads(Path(__file__).with_suffix(".controls.json").read_text("utf-8"))
    factor, origin = fit(controls["fit"])
    print("Control             East   South  Radial (metres)")
    fit_rms, _ = residuals(controls["fit"], factor, origin)
    print("Withheld")
    check_rms, maximum = residuals(controls["check"], factor, origin)
    print(f"Fit RMS {fit_rms} m, withheld RMS {check_rms} m, maximum {maximum} m")
    sensitivity = leave_one_out(controls["fit"])
    print(f"Leave-one-out RMS among the six fit marks {sensitivity} m")

    output.mkdir(parents=True, exist_ok=True)
    jpg = output / "1980.jpg"
    with Image.open(path) as master:
        plate = master.transform((WIDTH, HEIGHT), Image.Transform.MESH,
                                 list(mesh(factor, origin)), Image.Resampling.BICUBIC)
        plate.save(jpg, quality=94, subsampling=0, optimize=True)

    meta = {
        "year": 1980,
        "file": jpg.name,
        "west": WEST, "south": SOUTH, "east": EAST, "north": NORTH,
        "width": WIDTH, "height": HEIGHT,
        "source": "https://www.loc.gov/item/2002623116/",
        "title": "Jerusalem and vicinity · July 1980",
        "attribution": ("US Central Intelligence Agency · Library of Congress, "
                        "Geography and Map Division · Public domain in the US"),
        "edition": "504537 7-80",
        "master": MASTER,
        "masterSha256": DIGEST,
        "sha256": sha256(jpg.read_bytes()).hexdigest(),
        "errorMetres": check_rms,
        "registration": {
            "method": "Similarity from master pixel edges to Atlas east and south metres",
            "tangentOriginWgs84": [35.231, 31.777, 750],
            "originalPixelToMetres": [
                [factor.real, -factor.imag, origin.real],
                [factor.imag, factor.real, origin.imag],
            ],
            "metresPerSourcePixel": round(float(abs(factor)), 5),
            "rotationDegreesClockwise": round(degrees(atan2(factor.imag, factor.real)), 5),
            "controls": len(controls["fit"]),
            "fitRmsMetres": fit_rms,
            "leaveOneOutRmsMetres": sensitivity,
            "heldOut": len(controls["check"]),
            "maximumMetres": maximum,
            "note": ("Radial RMS at withheld landmarks, weighted toward the centre. "
                     "Generalized regional overview. Street positions and boundaries "
                     "are approximate. Historical lines reflect the publisher's depiction."),
            "checkCredit": ("Selected check points © OpenStreetMap contributors, ODbL 1.0 "
                            "https://www.openstreetmap.org/copyright"),
        },
    }
    (output / "1980.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2)
                                     + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("master", type=Path)
    parser.add_argument("--output", type=Path, default=ARCHIVE)
    args = parser.parse_args()
    build(args.master, args.output)
