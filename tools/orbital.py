"""Package open global satellite grids as north-up WebGPU textures.

Use Python 3.12, rasterio, numpy, Pillow and curl. The argument is an external
cache for the full-resolution source data. No network is used at runtime.
"""

from argparse import ArgumentParser
from hashlib import file_digest
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image
import rasterio
from rasterio.enums import Resampling
from rasterio.fill import fillnodata
from rasterio.transform import from_origin
from rasterio.warp import reproject


OUT = Path(__file__).resolve().parents[1] / "public" / "globe"
W, H = 8192, 4096
NASA = "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/"
DAILY = "https://github.com/matteason/daily-cloud-maps/releases/download/"
ICE = "https://noaadata.apps.nsidc.org/NOAA/G02135/"
SOURCES = {
    "north.tif": (
        ICE + "north/monthly/geotiff/07_Jul/N_200407_concentration_v4.0.tif",
        "e94ab2c388cd73d8bbe271332f946391eebe03e1ed84a52eaff857447db8846e",
    ),
    "south.tif": (
        ICE + "south/monthly/geotiff/07_Jul/S_200407_concentration_v4.0.tif",
        "36f60f7eba62f8f7e0dec41cda5fa97701fd733d044874ab441881c484d58d62",
    ),
    "earth.tif": (
        NASA + "bmng/bmng-topography-bathymetry/july/world.topo.bathy.200407.3x21600x10800_geo.tif",
        "612b3a5e40b0ebfc4627170351da4466b9303210dc051f640eab133d7320cbb2",
    ),
    "relief.tif": (
        NASA + "bmng/topography/gebco_08_rev_elev_21600x10800.tif",
        "d74416ee4de4b9b2cbc20f25f8975e213a4148f6810d1d60e104a4ed6150dbcf",
    ),
    "night.tif": (
        NASA + "imagerecords/144000/144897/BlackMarble_2016_3km_gray_geo.tif",
        "3c1bc09978fa6a7f2c65453460fbd290b66441389f1135c111d699816b59b926",
    ),
    "clouds.jpg": (
        DAILY + "2022-09-27/8192x4096-clouds.jpg",
        "ef918f907128561fa56128cf7de599b67ec11f920b51f8dc88b6b574578a59f4",
    ),
    "arctic.jpg": (
        DAILY + "2022-07-27/8192x4096-clouds.jpg",
        "2e96fb59c162d0caa2fb5bf122f38fc9c18619a7b8d3a2a5c7bd7893d750090a",
    ),
}


# WMS 1.3.0 uses latitude then longitude for EPSG:4326. The 320-column
# overlap has the same cell size as a full-width global pass.
GIBS = ("https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?version=1.3.0"
        "&service=WMS&request=GetMap&format=image/png&STYLE=default&bbox=-90,-180,90,{east}"
        "&CRS=EPSG:4326&WIDTH={width}&HEIGHT=4096&TIME=2022-09-{day}&layers=VIIRS_{layer}")
for key, sensor, day, width, reflectance_hash, confidence_hash in [
    ("NOAA20", "NOAA20", 27, W,
     "1c647799382d64fb6e50921dc9e94a1f378937c5ed2227aa2a309a6196ce48fd",
     "2937a5dc158ef112e622035fc05106ea34e6734a747b6d2c8642468561e132a9"),
    ("SNPP", "SNPP", 27, W,
     "a3b11a75a638e22273b2e30f8ef46c6dc98d64624a324786974d25d6a60d34cb",
     "a5c1958b20d484b606e66a7422dec4e87740711e88cae684629a48a69dc0d419"),
    ("west", "NOAA20", 26, 320,
     "fffeca2cfe090b877afd894fe4996ba202903fe04bcb078df30e0c6ad356110f",
     "fea3e7550beabb596eceae92d899c4641ae8a657552905884319dabcb56c21c9"),
]:
    for layer, digest in [("CorrectedReflectance_TrueColor", reflectance_hash),
                          ("Clear_Sky_Confidence_Day", confidence_hash)]:
        url = GIBS.format(east=180 if width == W else -165.9375,
                          width=width, day=day, layer=sensor + "_" + layer)
        SOURCES[key + "_" + layer + ".png"] = (url, digest)


def source(cache, name):
    path = cache / name
    url, expected = SOURCES[name]
    candidate = path if path.is_file() else cache / (name + ".part")
    if candidate != path:
        subprocess.run(["curl", "-fLsS", "--retry", "2", "-o", str(candidate), url], check=True)
    with candidate.open("rb") as f:
        if file_digest(f, "sha256").hexdigest() != expected:
            raise ValueError(f"{candidate} differs from the reviewed source")
    if candidate != path:
        candidate.replace(path)
    return path


def pack(name, grid, quality):
    path = OUT / (name + ".jpg")
    # Keep chroma at full resolution. The shader uses blue excess over green
    # to distinguish water along coastlines and islands.
    Image.fromarray(grid).save(path, quality=quality, subsampling=0, optimize=True)
    print(f"{name}: {path.stat().st_size:,} bytes", flush=True)


def sea_ice(cache, rgb):
    # Monthly concentrations are stored in tenths of one percent. Interpolate
    # through the small Arctic pole hole and masked coastal cells on the
    # original 25 km polar grid, then restrict the tint to Blue Marble water.
    rows = 1152
    for name, epsg, top in [("north", 3411, 0), ("south", 3412, H - rows)]:
        with rasterio.open(source(cache, name + ".tif")) as src:
            if src.crs.to_epsg() != epsg:
                raise ValueError(f"Unexpected sea ice projection in {name}")
            values = src.read(1)
            valid = values <= 1000
            ice = np.where(valid, values, 0).astype(np.float32) / 1000
            filled = fillnodata(ice, mask=valid.astype("uint8"),
                                max_search_distance=20, smoothing_iterations=2)
            coverage = np.empty((rows, W), np.float32)
            reproject(filled, coverage, src_crs=src.crs, src_transform=src.transform,
                      dst_crs="EPSG:4326", resampling=Resampling.bilinear,
                      dst_transform=from_origin(-180, 90 - top*180/H, 360/W, 180/H))
        view = rgb[:, top:top + rows]
        water = (view[2].astype(np.float32) - view[1] > 4) & (view[0] < 70)
        if name == "north":
            # Above 84° N this grid is all ocean. The source's bright
            # antialiased border at +180° would otherwise leave a thin cut.
            water[:136] = True
            water[:151, -12:] = True
            view[:, :151, -12:] = view[:, :151, :1]
        coverage *= water
        for band, white in zip(view, [220, 234, 242]):
            band[:] = np.rint(band * (1 - coverage) + white * coverage)


def surface(cache):
    for name, method, quality in [
        ("earth", Resampling.lanczos, 94),
        ("relief", Resampling.cubic, 96),
        ("night", Resampling.average, 96),
    ]:
        with rasterio.open(source(cache, name + ".tif")) as src:
            # The published GEBCO geotransform rounds the southern edge
            # to -89.99928°. Treat all three full-world extents identically.
            if (src.crs.to_epsg() != 4326 or src.transform.e >= 0 or src.transform.a <= 0
                    or not np.allclose(src.bounds, [-180, -90, 180, 90], atol=.001, rtol=0)):
                raise ValueError(f"Unexpected geographic registration in {name}")
            if name == "earth":
                rgb = src.read((1, 2, 3), out_shape=(3, H, W), resampling=method)
                sea_ice(cache, rgb)
                pack(name, rgb.transpose(1, 2, 0), quality)
            else:
                # The grayscale Black Marble GeoTIFF has three equal bands.
                pack(name, src.read(1, out_shape=(H, W), resampling=method), quality)


def channel(cache, name, band):
    with Image.open(source(cache, name)) as im:
        width = 320 if name.startswith("west_") else W
        if im.size != (width, H):
            raise ValueError(f"Unexpected global grid in {name}")
        return np.asarray(im.convert("L") if band == "L" else im.getchannel(band), np.float32)


def viirs(cache, satellite):
    # Follow the Daily Cloud Maps display convention. The highest red
    # in the VIIRS clear-sky confidence palette represents overcast.
    opacity = channel(cache, satellite + "_Clear_Sky_Confidence_Day.png", "R")
    opacity -= 127
    np.clip(opacity, 0, 128, out=opacity)
    opacity *= channel(cache, satellite + "_CorrectedReflectance_TrueColor.png", "L")
    return opacity / 128


def ramp(x, lo, hi):
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def clouds(cache):
    x = np.arange(W, dtype=np.float32)[None, :] + .5
    y = np.arange(H, dtype=np.float32)[:, None] + .5
    lat = 90 - 180 * y / H
    daily = channel(cache, "clouds.jpg", "R")
    # Recover actual Southern Ocean fronts where the daily product
    # normally transitions to a static polar overlay.
    southern = ramp(-lat, 22, 34) * (1 - ramp(-lat, 59, 67))
    daily += (viirs(cache, "NOAA20") - daily) * southern

    # Empirical NOAA-20 swath boundaries measured on this dated grid.
    # At mid-latitudes one orbit spans about 577 columns. Use a second
    # satellite at the same coordinates across the abrupt hand-offs.
    snpp = viirs(cache, "SNPP")
    mid = np.interp(y, [440, 540, 650, 760, 925, 1035, 1145, 1320,
                        2550, 2800, 3000, 3200, 3400, 3550],
                       [275, 217, 184, 168, 161, 162, 168, 184,
                        389, 467, 531, 611, 717, 835]).astype(np.float32)
    dist = np.abs((x - mid + 288.7) % 577.4 - 288.7)
    weight = (1 - ramp(dist, 24, 92)) * ramp(abs(lat), 30, 40) * (1 - ramp(abs(lat), 60, 69))
    weight *= ramp(np.minimum(x, W-x), 10, 84)
    daily += (snpp - daily) * weight
    del snpp, weight, dist

    # Daily UTC mosaics place adjacent Pacific passes on different dates.
    # Use the previous day's western margin to join the adjacent passes.
    overlap = viirs(cache, "west")
    span = overlap.shape[1]
    edge = daily[:, :span]
    join = (1 - ramp(x[:, :span], 24, span)) * (1 - ramp(abs(lat), 59, 67))
    edge += (overlap - edge) * join
    # The Arctic was partly in darkness in September. Use July coverage.
    daily += (channel(cache, "arctic.jpg", "R") - daily) * ramp(lat, 62, 73)
    # Reduce the last few residual differences in the periodic border
    # and collapse the polar singularities to a common value per pole.
    ends = (daily[:, 2:3] + daily[:, -3:-2]) * .5
    for side in (daily[:, :24], daily[:, :-25:-1]):
        width = 3 + 20 * ramp(abs(lat), 60, 76)
        side += (ends - side) * (1 - ramp(x[:, :24], 0, width))
    for pole in (daily[:120], daily[-1:-121:-1]):
        pole += (pole.mean() - pole) * (1 - ramp(y[:120], 8, 120))
    pack("clouds", np.rint(daily).clip(0, 255).astype("uint8"), 92)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path)
    cache = parser.parse_args().cache
    cache.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    surface(cache)
    clouds(cache)
