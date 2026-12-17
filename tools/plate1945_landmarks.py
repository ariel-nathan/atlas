"""Recheck the environs plate against a local 15 December 2026 Geofabrik PBF.

Reference features © OpenStreetMap contributors, ODbL 1.0.
https://www.openstreetmap.org/copyright
These points are diagnostic only. The plate importer uses no modern geometry.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path

import osmium as osm
from shapely.geometry import Polygon

ROOT = Path(__file__).resolve().parents[1]
SHA256 = "0630a7d4e06b855d91036ec5b9f8e0ff5b7db36a051fa4a74a54895ce3734002"
# OSM way, followed by version and the independently read archival pixel.
CHECKS = {
    20216954: (12, 1188, 2396),  # Monastery of the Cross
    287464874: (14, 1916, 1986),  # Mamilla Pool
    375110590: (4, 2410, 1306),  # St George
    38548747: (16, 2031, 2234),  # King David Hotel
    4709536: (103, 2782, 1981),  # Dome of the Rock
    137729554: (30, 3040, 1895),  # Church of All Nations
    280394876: (18, 3342, 1682),  # Viri Galilaei
    1022672085: (14, 2450, 1946),  # Holy Sepulchre
    265410575: (21, 2426, 2233),  # St James
    164735407: (3, 1057, 3140),  # St Simon
    161032272: (1, 1889, 2562),  # L-shaped mass by Capuchin label
    161067744: (12, 2191, 2608),  # St Andrew
}


def audit(pbf, metadata):
    with pbf.open("rb") as f:
        if hashlib.file_digest(f, "sha256").hexdigest() != SHA256:
            raise ValueError("Expected israel-and-palestine-261215.osm.pbf")
    plate = json.loads(metadata.read_text(encoding="utf-8"))
    references = (osm.FileProcessor(pbf).with_locations()
                  .with_filter(osm.filter.EntityFilter(osm.osm.WAY))
                  .with_filter(osm.filter.IdFilter(list(CHECKS))))
    errors = {}
    for way in references:
        version, u, v = CHECKS[way.id]
        if version != way.version or not way.is_closed():
            raise ValueError(f"Unexpected reference feature {way.id}")
        point = Polygon([(n.lon, n.lat) for n in way.nodes]).centroid
        lon = plate["west"] + u / plate["width"] * (plate["east"] - plate["west"])
        lat = plate["north"] - v / plate["height"] * (plate["north"] - plate["south"])
        errors[way.id] = math.hypot((lon-point.x)*94735, (lat-point.y)*110896)
        print(f"Way {way.id} v{version}  {errors[way.id]:.2f} m")
    if errors.keys() != CHECKS.keys():
        raise ValueError("Missing modern controls")
    rms = math.sqrt(sum(e*e for e in errors.values()) / len(errors))
    print(f"{len(errors)} checks  {rms:.2f} m RMS")
    r = plate["registration"]
    if (len(errors) != r["landmarkCount"] or round(rms, 1) != r["landmarkRmsMetres"]
            or round(errors[287464874], 1) != r["mamillaOffsetMetres"]):
        raise ValueError("Modern comparison no longer matches the recorded diagnostics")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pbf", type=Path)
    parser.add_argument("--metadata", type=Path,
                        default=ROOT / "public/survey/jerusalem/archive/1945-wide.json")
    args = parser.parse_args()
    audit(args.pbf, args.metadata)
