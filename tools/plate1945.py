"""Georeference Survey of Palestine FL32681151 for the optional 1945 layer.

Run python tools/plate1945.py path/to/FL32681151.jpg. Source URL, dates,
rights, dependencies and control methodology are in docs/research/core-atlas1945.md.
"""
import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image
from pyproj import Transformer

OUT = Path(__file__).resolve().parents[1] / "public/survey/jerusalem/archive"
SHA256 = "4ba7619a500eefedfeab9845528668e281a802c109d7c8dd74b18a3039b6492c"
WIDTH, HEIGHT = 3392, 4096
STEP = 32  # cells per axis in the output-to-source warp
LEFT, TOP = 171400, 132400  # Palestine Grid metres at the northwest corner


def read_sheet(path):
    with path.open("rb") as f:
        if hashlib.file_digest(f, "sha256").hexdigest() != SHA256:
            raise ValueError("Expected the original 27 July 2023 Commons scan of FL32681151")
        # The verified original is large. Decode the JPEG at quarter scale.
        limit = Image.MAX_IMAGE_PIXELS
        try:
            Image.MAX_IMAGE_PIXELS = 14557 * 17885
            with Image.open(f) as source:
                source.draft("RGB", (3300, 4000))
                if source.size != (3640, 4472):
                    raise ValueError("JPEG decoder did not select the expected 1/4 scale")
                return source.convert("RGB")
        finally:
            Image.MAX_IMAGE_PIXELS = limit


def line(strip):
    """Coordinate of a narrow dark rule in a 32-column search strip."""
    contrast = (strip[:, 6:] + strip[:, :-6]) / 2 - strip[:, 3:-3]
    # Average along the rule, capping contributions from dark lettering.
    signal = np.clip(contrast, -20, 90).mean(axis=0)
    i = 1 + np.argmax(signal[1:-1])
    a, b, c = signal[i-1:i+2]
    if b < 10 or 2*b <= a+c:
        raise ValueError("Ambiguous grid crossing")
    # Parabolic subpixel peak. Pixel centres are half-integers.
    return 3.5 + i + (c-a) / (2*(2*b-a-c))


def crossings(sheet):
    gray = np.array(sheet.convert("L"), dtype=float)
    points = []
    for j in range(18):
        for i in range(15):
            # Exclude the title cartouche and index, including its crest.
            if (i <= 4 and j <= 2) or (i >= 11 and j >= 13) or (i >= 12 and j == 12):
                continue
            # Initial search windows from the observed neatline and grid pitch.
            x, y = int(150 + 236*i + 1.1*j), int(180 - i + 234.8*j)
            u = x-16 + line(gray[y-144:y+144, x-16:x+16])
            v = y-16 + line(gray[y-16:y+16, x-144:x+144].T)
            points.append((i, j, u, v))
    return np.array(points).T


def basis(i, j):
    """Global cubic in grid intervals for the gently deformed paper."""
    return np.stack([np.ones_like(i), i, j, i*i, i*j, j*j,
                     i**3, i*i*j, i*j*j, j**3], axis=-1)


def fit(sheet):
    i, j, u, v = crossings(sheet)
    check = (i % 2 == 1) & (j % 2 == 1)
    scan = np.stack([u, v], axis=-1)
    coefficients = np.linalg.lstsq(basis(i[~check], j[~check]), scan[~check], rcond=None)[0]
    return coefficients, (i[check], j[check], scan[check]), int((~check).sum())


def build_mesh(coefficients, geo, bounds):
    # Evaluate the geographic transform on output pixel edges. Pillow's quad
    # order is northwest, southwest, southeast, northeast.
    west, south, east, north = bounds
    lon, lat = np.meshgrid(np.linspace(west, east, STEP+1), np.linspace(north, south, STEP+1))
    e, n = geo.transform(lon, lat, direction="INVERSE", errcheck=True)
    source = basis((e-LEFT)/100, (TOP-n)/100) @ coefficients
    dx, dy = WIDTH // STEP, HEIGHT // STEP
    mesh = []
    for r in range(STEP):
        for c in range(STEP):
            quad = source[[r, r+1, r+1, r], [c, c, c+1, c+1]]
            mesh.append(((c*dx, r*dy, (c+1)*dx, (r+1)*dy), tuple(quad.flat)))
    return mesh, source


def held_out_error(checks, geo, bounds, source):
    """Compare the actual warp with withheld ink centres, in local metres."""
    i, j, scan = checks
    lon, lat = geo.transform(LEFT+100*i, TOP-100*j, errcheck=True)
    west, south, east, north = bounds
    u = STEP * (lon-west) / (east-west)
    v = STEP * (north-lat) / (north-south)
    c, r = u.astype(int), v.astype(int)
    x, y = (u-c)[:, None], (v-r)[:, None]
    top = (1-x)*source[r, c] + x*source[r, c+1]
    bottom = (1-x)*source[r+1, c] + x*source[r+1, c+1]
    residual = (1-y)*top + y*bottom - scan
    # Convert the displacement through the cell's local Jacobian.
    du = (1-y)*(source[r, c+1]-source[r, c]) + y*(source[r+1, c+1]-source[r+1, c])
    dv = bottom-top
    scale = np.array([(east-west)*94735, (north-south)*110896]) / STEP
    d = np.linalg.solve(np.stack([du, dv], axis=-1), residual[..., None])[..., 0]
    distances = np.linalg.norm(d * scale, axis=1)
    rms = float(np.sqrt(np.mean(distances**2)))
    maximum = float(distances.max())
    if not (rms < 0.6 and maximum < 1.25):
        raise ValueError(f"Check printed grid fit ({rms:.3f} m RMS, {maximum:.3f} m maximum)")
    return round(rms, 3), round(maximum, 3)


def bake(path, out):
    sheet = read_sheet(path)
    coefficients, checks, count = fit(sheet)
    geo = Transformer.from_crs(28191, 4326, always_xy=True, allow_ballpark=False)
    # Keep 21 m of paper at each side for the printed ticks.
    bounds = geo.transform_bounds(LEFT-21, TOP-1721, LEFT+1421, TOP+21, errcheck=True)
    geo.transform(LEFT, TOP, errcheck=True)
    if not any(op.to_json_dict().get("id", {}).get("code") == 1074
               for op in geo.get_last_used_operation().operations):
        raise ValueError("Expected EPSG operation 1074 for Palestine 1923 to WGS 84")
    mesh, source = build_mesh(coefficients, geo, bounds)
    rms, maximum = held_out_error(checks, geo, bounds, source)
    image = sheet.transform((WIDTH, HEIGHT), Image.Transform.MESH, mesh, Image.Resampling.BICUBIC)
    out.mkdir(parents=True, exist_ok=True)
    image.save(out / "1945.jpg", quality=92, subsampling=0, optimize=True)
    west, south, east, north = [round(x, 10) for x in bounds]
    meta = dict(
        year=1945, file="1945.jpg", west=west, south=south, east=east, north=north,
        width=WIDTH, height=HEIGHT,
        source="https://www.nli.org.il/en/maps/NNL_ALEPH990023669910205171//NLI",
        title="Jerusalem. The Old City · 1936, revised 1945",
        attribution="Survey of Palestine · Eran Laor Cartographic Collection, National Library of Israel · Public domain",
        errorMetres=rms,
        registration=dict(
            sourceGrid="EPSG:28191", datumOperation="EPSG:1074", datumAccuracyMetres=2,
            controls=count, heldOut=len(checks[0]), maximumMetres=maximum,
            note="RMS at withheld printed grid crossings. Survey and datum uncertainty are additional.",
            # Fixed external comparison for this edition, documented in the brief.
            landmarkRmsMetres=5.6, landmarkCount=8,
            landmarkCredit="2026 comparison only · © OpenStreetMap contributors · https://www.openstreetmap.org/copyright",
        ),
    )
    (out / "1945.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False)+"\n",
                                   encoding="utf-8", newline="\n")
    print(f"{count} controls, {len(checks[0])} checks, {rms} m RMS, {maximum} m maximum")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("scan", type=Path)
    parser.add_argument("--out", type=Path, default=OUT)
    args = parser.parse_args()
    bake(args.scan, args.out)
