"""Build the local survey from open IGN Géoplateforme WMS and WFS data.

This offline importer requires Python, numpy, scipy, Pillow, pyproj, rasterio,
shapely and curl.
Run with a scratch directory argument to keep WMS responses outside the repo.
Committed assets are sufficient for all rendering and tests.
"""
from pathlib import Path
from urllib.parse import urlencode
import hashlib
import json
from rasterio.features import rasterize
from rasterio.transform import from_origin
from shapely.geometry import shape
import subprocess
import sys

import numpy as np
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import gaussian_filter, distance_transform_edt

OUT = Path(__file__).resolve().parents[1] / "public" / "survey" / "amboise"
CACHE = Path(sys.argv[1])
CACHE.mkdir(exist_ok=True, parents=True)
OUT.mkdir(exist_ok=True, parents=True)

EAST, NORTH = 548000, 6703300
K = 0.9991727192826644  # local scale of Lambert 93
GAMMA = np.deg2rad(-1.462804051451499)
BASE = 52  # IGN69 datum offset in the renderer
N = 128


def fetch(layer, n, step, file, fmt='image/png'):
    path = CACHE / file
    radius = step * K * n / 2
    bbox = ','.join(str(round(c, 5)) for c in
                    [EAST-radius, NORTH-radius, EAST+radius, NORTH+radius])
    url = 'https://data.geopf.fr/wms-r?' + urlencode(dict(
        SERVICE='WMS', VERSION='1.3.0', REQUEST='GetMap', LAYERS=layer,
        STYLES='normal', CRS='EPSG:2154', BBOX=bbox, WIDTH=n, HEIGHT=n,
        FORMAT=fmt, TRANSPARENT='TRUE'), safe=',/:')
    if not path.is_file():
        subprocess.run(['curl', '-fLsS', '--retry', '2', '-o', str(path), url], check=True)
    return path


def positions():
    # Earth-centred coordinates, in the GIS convention X at Greenwich and Z north.
    geo = Transformer.from_crs(2154, 4326, always_xy=True)
    ecef = Transformer.from_crs(4979, 4978, always_xy=True)
    ll = geo.transform(EAST, NORTH)
    lon, lat = np.deg2rad(ll)
    east = np.array([-np.sin(lon), np.cos(lon), 0])
    up = np.array([np.cos(lon)*np.cos(lat), np.sin(lon)*np.cos(lat), np.sin(lat)])
    north = np.cross(up, east)
    axes = np.stack([east*np.cos(GAMMA)-north*np.sin(GAMMA), up,
                     -east*np.sin(GAMMA)-north*np.cos(GAMMA)])
    origin = ecef.transform(*ll, BASE)
    print('Geographic origin', ll)
    with (OUT / 'height.bin').open('wb') as elev, (OUT / 'ellipsoid.bin').open('wb') as delta:
        for level in range(12):
            source = min(level, 9)
            s = 2**source
            name = 'ELEVATION.ELEVATIONGRIDCOVERAGE' + ('.HIGHRES' if source < 6 else '')
            path = fetch(name, 1025, s, 'e%d.bil' % source, 'image/x-bil;bits=32')
            raw = np.fromfile(path, '<f4').reshape(1025, 1025)
            if not 50 < raw[512, 512] < 79:
                raise ValueError('Elevation service or byte order changed')
            z, x = np.mgrid[-N:N+1, -N:N+1] * 2**level
            h = raw[512+z//s, 512+x//s].copy()
            h[h < -1000] = 0
            if level > 1:
                # Subdue isolated samples at progressively coarser intervals.
                h = gaussian_filter(h, .48)
            # Near ground is encoded to the centimetre, the wider region to 10 cm.
            encode = 100 if level <= 8 else 10
            np.rint(h * encode).astype('<i2').tofile(elev)
            if level < 5:
                continue
            # Compact smooth corrections to tangent-plane coordinates. A local 129^2
            # grid includes the full ellipsoid curvature and projection distortion.
            # Duplicate endpoints allow the exact position on every ring boundary.
            xs, zs = x[::2, ::2], z[::2, ::2]
            g = geo.transform(EAST + xs*K, NORTH - zs*K)
            xyz = np.stack(ecef.transform(*g, np.full_like(xs, BASE)), axis=-1)
            local = (xyz - origin) @ axes.T
            shift = local - np.stack([xs, np.zeros_like(xs), zs], axis=-1)
            # Quadratic curvature is restored in the shader-facing mesh generator.
            shift[..., 1] += (xs*xs + zs*zs) / 12750000
            quant = 100 if level < 11 else 25
            assert abs(shift * quant).max() < 32767
            np.rint(shift * quant).astype('<i2').tofile(delta)


def waterways(layer, radius, label):
    file = CACHE / f"{label}{radius}.json"
    bbox = f"{EAST-radius},{NORTH-radius},{EAST+radius},{NORTH+radius},EPSG:2154"
    url = "https://data.geopf.fr/wfs/ows?" + urlencode(dict(
        SERVICE="WFS", VERSION="2.0.0", REQUEST="GetFeature",
        TYPENAMES="BDTOPO_V3:" + layer, SRSNAME="EPSG:2154",
        BBOX=bbox, COUNT=5000, OUTPUTFORMAT="application/json"), safe=',/:')
    if not file.is_file():
        subprocess.run(["curl", "-fLsS", "--retry", "2", "-o", str(file), url], check=True)
    result = json.loads(file.read_text(encoding='utf8'))
    if int(result['numberMatched']) != len(result['features']):
        raise ValueError("Incomplete water features from IGN")
    for f in result['features']:
        p = f['properties']
        if p['nature'] != 'Ecoulement naturel' or p.get('fictif'):
            continue
        geom = shape(f['geometry'])
        if label == 'streams':
            # Small channels use the recorded width class. Remove underground
            # culverts, reservoirs and the town reach reconstructed in plan.ts.
            if p['position_par_rapport_au_sol'] != '0':
                continue
            width = 4.0 if p['classe_de_largeur'] == 'Entre 0 et 5 m' else 7.0
            geom = geom.buffer(width / 2, quad_segs=2)
        yield geom


def surfaces():
    shapes = list(waterways("surface_hydrographique", 16400, "river"))
    shapes.extend(waterways("troncon_hydrographique", 4100, "streams"))

    # Keep cover and hydrography as separate masks so colour and shading stay
    # continuous when zooming. Pink represents cleared forest in the IGN legend.
    for n, step in enumerate([2, 8, 32, 128, 512]):
        def load(key, layer):
            src = fetch(layer, 1024, step, '%s%d.png' % (key, step))
            return np.moveaxis(np.array(Image.open(src).convert('RGBA')).astype(float), -1, 0)
        r, g, b, a = load('woods', 'IGNF_FORETS-ANCIENNES')
        tree = np.where(g > r, a, 0)
        if n <= 2:
            ss = 4
            radius = K * step * 512
            tr = from_origin(EAST-radius, NORTH+radius, K*step/ss, K*step/ss)
            wet = rasterize(shapes, out_shape=(ss*1024, ss*1024), transform=tr,
                            fill=0, default_value=255, dtype='uint8')
            water = wet.reshape(1024, ss, 1024, ss).mean(axis=(1, 3))
            water = gaussian_filter(water, .46)
        else:
            # The relief at national scale uses a generalized cartographic
            # stroke. Attenuate it so streams never grow to kilometre widths.
            r, g, b, a = load('hydro', 'IGNF_HYDROGRAPHY.HYDROGRAPHY')
            water = gaussian_filter(a, .72) * (.35 if n == 3 else .14)
        if n > 1:
            tree = gaussian_filter(tree, .58)
        bank = np.zeros_like(water)
        if n < 3:
            bank = np.clip(1-distance_transform_edt(water < 44)*step/57, 0, 1) * 255
        rgb = np.stack([tree, water, bank], axis=-1)
        Image.fromarray(np.uint8(np.clip(rgb, 0, 255))).save(OUT / ('cover%d.png' % n), optimize=True)


def manifest():
    path = OUT / 'survey.json'
    previous = json.loads(path.read_text(encoding='utf8')) if path.is_file() else {}
    def digest(f):
        return hashlib.sha256(f.read_bytes()).hexdigest()
    wms = [f'e{i}.bil' for i in range(10)]
    wms += [f'woods{i}.png' for i in [2, 8, 32, 128, 512]] + ['hydro128.png', 'hydro512.png']
    wfs = dict(previous.get('wfs', {}))  # keep manual control extracts
    for f in ['river16400.json', 'streams4100.json']:
        wfs[f] = digest(CACHE / f)
    report = dict(source='IGN Géoplateforme', retrieved=previous.get('retrieved', 'unspecified'),
                  wms={f: digest(CACHE / f) for f in sorted(wms)}, wfs=wfs,
                  derived={f.name: digest(f) for f in sorted(OUT.glob('*')) if f.suffix in ('.bin', '.png')})
    path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf8')


if __name__ == '__main__':
    positions()
    surfaces()
    manifest()
    for f in sorted(OUT.glob('*')):
        if f.suffix in ('.bin', '.png'):
            print(f.name, f.stat().st_size, hashlib.sha256(f.read_bytes()).hexdigest())
