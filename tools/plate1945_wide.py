"""Build the 1945–46 Jerusalem environs layer from NLI scans FL25568034–37.

Run python tools/plate1945_wide.py SCAN_DIRECTORY. See
docs/research/core-atlas1945.md for the four exact URLs, dates and audit.
"""
import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image
from pyproj import Transformer

from plate1945 import OUT, basis, line

# Approximate neatline x, y, width and height at 1/4 scale, SHA-256 of the original.
SHEETS = [
    (292, 407, 2957, 2954, "875df26e163bede69241cd59093ef4b0146c85c285703f5e952d290ff5d6db15"),
    (227, 289, 2959, 2950, "11c12a713bf3f65a876eb618acce1752a354e55458be141ece000db448bf0ba9"),
    (243, 659, 2952, 2944, "52d1422bdd06f2ce1f222a2ac428b38850e85f45cc424107da620dd4d197f876"),
    (245, 651, 2961, 2936, "b7f023256c23c0df74dfa2b793bf8c7b922a20ee32dcd3336a0f9e17625a75b8"),
]
BBOX = (167900, 128300, 174500, 134900)
SIZE = 4096
N = 2 * SIZE  # supersample linework before the final reduction


def read_sheet(path, digest):
    with path.open("rb") as f:
        if hashlib.file_digest(f, "sha256").hexdigest() != digest:
            raise ValueError(f"Unexpected source scan {path}")
        limit = Image.MAX_IMAGE_PIXELS
        try:
            Image.MAX_IMAGE_PIXELS = 260_000_000
            with Image.open(f) as source:
                full = source.size
                source.draft("RGB", (5000, 6000))
                if source.size != tuple((v+1)//2 for v in full):
                    raise ValueError("Expected a half-size JPEG decode")
                return source.convert("RGB")
        finally:
            Image.MAX_IMAGE_PIXELS = limit


def register(sheet, x, y, w, h):
    gray = np.asarray(sheet.reduce(2).convert("L"), dtype=np.float32)
    crossings = []
    for j in range(6):
        for i in range(6):
            u, v = round(x+w*i/5), round(y+h*j/5)
            a = u-16 + line(gray[v-188:v+188, u-16:u+16])
            b = v-16 + line(gray[v-16:v+16, u-188:u+188].T)
            crossings.append((i, j, a, b))
    i, j, u, v = np.array(crossings).T
    # Withhold the eight interior points on the two diagonals.
    check = (i > 0) & (i < 5) & ((j == i) | (j == 5-i))
    ink = np.stack([u, v], axis=-1)
    coefficients = np.linalg.lstsq(basis(i[~check], j[~check]), ink[~check], rcond=None)[0]
    i, j = i[check], j[check]
    expected = basis(i, j) @ coefficients
    # Invert the local derivative of the scan displacement per grid metre.
    du = basis(i+.001, j) @ coefficients - expected
    dv = basis(i, j+.001) @ coefficients - expected
    delta = np.linalg.solve(np.stack([du, dv], axis=-1), (ink[check]-expected)[..., None])
    return coefficients, np.linalg.norm(delta[..., 0], axis=1)


def seams(geo, bounds):
    # Sample both printed dividing lines in output coordinates. Slight grid
    # convergence means they do not quite follow the pixel rows and columns.
    west, south, east, north = bounds
    l, b, r, t = BBOX
    s = np.arange(N) + .5
    lon, lat = geo.transform(np.full(65, 170000.), np.linspace(t+10, b-10, 65))
    x = np.interp(s, N*(north-lat)/(north-south), N*(lon-west)/(east-west))
    lon, lat = geo.transform(np.linspace(l-10, r+10, 65), np.full(65, 131000.))
    y = np.interp(s, N*(lon-west)/(east-west), N*(north-lat)/(north-south))
    return x, y


def draw(result, sheet, k, coefficients, geo, bounds, seams_xy):
    right, bottom = bool(k % 2), k >= 2
    sx, sy = seams_xy
    x0, x1 = (int(sx.min()), N) if right else (0, int(sx.max())+1)
    y0, y1 = (int(sy.min()), N) if bottom else (0, int(sy.max())+1)
    xs = np.append(np.arange(x0, x1, 128), x1)
    ys = np.append(np.arange(y0, y1, 128), y1)
    west, south, east, north = bounds
    lon, lat = np.meshgrid(west + xs*(east-west)/N, north - ys*(north-south)/N)
    e, n = geo.transform(lon, lat, direction="INVERSE", errcheck=True)
    i = (e - (170000 if right else 165000)) / 1000
    j = ((131000 if bottom else 136000) - n) / 1000
    # Source JPEG was decoded at twice the scale used for grid measurement.
    source = 2 * (basis(i, j) @ coefficients)
    mesh = []
    for r in range(len(ys)-1):
        for c in range(len(xs)-1):
            box = xs[c]-x0, ys[r]-y0, xs[c+1]-x0, ys[r+1]-y0
            quad = source[[r, r+1, r+1, r], [c, c, c+1, c+1]]
            mesh.append((tuple(map(int, box)), tuple(quad.flat)))
    piece = sheet.transform((x1-x0, y1-y0), Image.Transform.MESH, mesh, Image.Resampling.BICUBIC)
    # The later impressions have more yellowed paper. Small channel gains
    # based on the pale paper near the join preserve black and reduce the seam.
    if bottom:
        gains = (1, 1.012, 1.05) if right else (1, 1.018, 1.02)
        piece = piece.point([min(255, round(v*g)) for g in gains for v in range(256)])
    # Choose exactly one source per subpixel. Preserve the original printed
    # rules at the joins while removing margins and out-of-frame lettering.
    east_half = np.arange(x0, x1)+.5 >= sx[y0:y1, None]
    south_half = np.arange(y0, y1)[:, None]+.5 >= sy[x0:x1]
    mask = (east_half == right) & (south_half == bottom)
    result.paste(piece, (x0, y0), Image.fromarray(mask))


def bake(folder, out):
    geo = Transformer.from_crs(28191, 4326, always_xy=True, allow_ballpark=False)
    bounds = geo.transform_bounds(*BBOX, errcheck=True)
    geo.transform(170000, 131000, errcheck=True)
    if not any(op.to_json_dict().get("id", {}).get("code") == 1074
               for op in geo.get_last_used_operation().operations):
        raise ValueError("Expected EPSG operation 1074 for Palestine 1923 to WGS 84")
    seams_xy = seams(geo, bounds)
    result = Image.new("RGB", (N, N))
    distances = []
    for k, (x, y, w, h, digest) in enumerate(SHEETS):
        sheet = read_sheet(folder / f"FL255680{34+k}.jpg", digest)
        coefficients, errors = register(sheet, x, y, w, h)
        distances.extend(errors)
        print(f"Sheet {k+1}  {np.sqrt(np.mean(errors**2)):.3f} m RMS")
        draw(result, sheet, k, coefficients, geo, bounds, seams_xy)
        sheet.close()
    rms = round(float(np.sqrt(np.mean(np.square(distances)))), 3)
    maximum = round(float(max(distances)), 3)
    if not (rms < 1.25 and maximum < 2):
        raise ValueError(f"Check printed crossings ({rms} m RMS, {maximum} m maximum)")
    image = result.resize((SIZE, SIZE), Image.Resampling.LANCZOS)
    out.mkdir(parents=True, exist_ok=True)
    image.save(out / "1945-wide.jpg", quality=92, subsampling=1, optimize=True)
    west, south, east, north = [round(x, 10) for x in bounds]
    meta = dict(
        year=1945, file="1945-wide.jpg", west=west, south=south, east=east, north=north,
        width=SIZE, height=SIZE,
        source="https://commons.wikimedia.org/wiki/Category:Survey_of_Palestine_maps_of_Jerusalem_1:10,000",
        title="Jerusalem and environs · 1945–46",
        attribution="Survey of Palestine · Eran Laor Cartographic Collection, National Library of Israel · Public domain",
        libraryRecord="990023676690205171",
        scanIds=["FL25568034", "FL25568035", "FL25568036", "FL25568037"],
        sheets="1 and 3 dated 1945, 2 and 4 dated 1946. Sheets 3 and 4 reprinted April 1949.",
        errorMetres=rms,
        registration=dict(
            sourceGrid="EPSG:28191", datumOperation="EPSG:1074", datumAccuracyMetres=2,
            controls=112, heldOut=32, maximumMetres=maximum,
            note="RMS at withheld printed grid crossings on four full sheets. Survey and datum uncertainty are additional.",
            # Independent measurements of this rendering. See plate1945_landmarks.py.
            landmarkRmsMetres=11.7, landmarkCount=12, mamillaOffsetMetres=1.6,
            landmarkCredit="2026 comparison only · © OpenStreetMap contributors · https://www.openstreetmap.org/copyright",
        ),
    )
    (out / "1945-wide.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False)+"\n",
                                        encoding="utf-8", newline="\n")
    print(f"112 controls, 32 checks, {rms} m RMS, {maximum} m maximum")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--out", type=Path, default=OUT)
    args = parser.parse_args()
    bake(args.folder, args.out)
