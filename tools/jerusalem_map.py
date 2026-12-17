"""Compile the dated OSM extract into the standalone Jerusalem plan.

Python 3.12, osmium 4.4.0 and Shapely 2.2.0. See docs/research/core-geodata.md.
No network or scratch files are needed at runtime. The resulting database
is ODbL 1.0, © OpenStreetMap contributors and European Union, JRC.
Keep map.json and map.md alongside map.bin.
"""

import argparse
import csv
import json
import re
from collections import Counter
from functools import lru_cache
from hashlib import file_digest, sha256
from io import BytesIO, TextIOWrapper
from math import cos, radians, sin, sqrt
from pathlib import Path
from struct import pack
from zipfile import ZipFile
from zlib import crc32

import osmium
from shapely import (LineString, Point, Polygon, STRtree, box, make_valid,
                     orient_polygons, set_precision, union_all)

SOURCE = {
    'url': 'https://download.geofabrik.de/asia/israel-and-palestine/israel-and-palestine-261215.osm.pbf',
    'sha256': '0630a7d4e06b855d91036ec5b9f8e0ff5b7db36a051fa4a74a54895ce3734002',
    'timestamp': '2026-12-15T21:21:14Z',
    'retrieved': '2026-12-16',
    'processor': 'Geofabrik GmbH',
}
NOTICE = {
    'attribution': 'Map data © OpenStreetMap contributors',
    'copyright': 'https://www.openstreetmap.org/copyright',
    'license': 'Open Database License (ODbL) 1.0',
    'licenseUrl': 'https://opendatacommons.org/licenses/odbl/1-0/',
}
OUT = Path(__file__).resolve().parents[1] / 'public' / 'survey' / 'jerusalem'
LON, LAT, HEIGHT = 35.231, 31.777, 750
RADIUS, SCALE = 8000, 20  # metre radius of the square, units per metre
CROP = box(-RADIUS, -RADIUS, RADIUS, RADIUS)
A, F = 6378137.0, 1 / 298.257223563
E2 = F * (2 - F)
S0, C0 = sin(radians(LAT)), cos(radians(LAT))
N0 = A / sqrt(1 - E2 * S0 * S0)
X0, Y0 = (N0 + HEIGHT) * C0, (N0 * (1 - E2) + HEIGHT) * S0


@lru_cache(maxsize=100_000)
def project(lon, lat):
    """WGS84 ECEF, rotated about the origin meridian, then east and south."""
    angle, phi = radians(lon - LON), radians(lat)
    s = sin(phi)
    n = A / sqrt(1 - E2 * s * s)
    r = (n + HEIGHT) * cos(phi)
    x = r * sin(angle)
    z = (r * cos(angle) - X0) * S0 - ((n * (1 - E2) + HEIGHT) * s - Y0) * C0
    return x, z


# Trace only the outside of the UNESCO Old City circuit, once. Do not treat
# the interior precinct, garden walls, or any modern barriers as ramparts.
CIRCUIT = (391433915, 391433919, 137726904, 391433907, 1080613976, 391433911, 511655207)
# Heritage gates and arcades belong to landmark models or wall segments.
# Extruding their outlines to grade would close public paths.
OPEN_BUILDINGS = {158063849, 291841778, 748953239, 748953246, 748953248,
                  748953252, 748953254, 748953257, 748953265, 1393450805}
# Public, covered Old City streets identified against the dated snapshot.
# Other tunnel=yes ways are omitted. Rendering is at local ground level.
COVERED = {26492742, 26492743, 26493223, 44376193, 44376194, 44376205, 123231486,
           290691379, 290722441, 290730039, 290731782, 291836766, 291836769,
           508241135, 724596293, 744665958, 744670522}
BUILDINGS = set("""
    yes apartments residential house detached semidetached_house office hotel
    commercial retail school university college kindergarten dormitory library
    industrial museum public civic hospital sports_hall sports_centre church
    synagogue mosque cathedral religious basilica monastery chapel terrace
    farm_auxiliary greenhouse kiosk train_station warehouse shed barn pavilion hut
""".split())
PLANTS = {
    'leisure': {'park', 'garden', 'recreation_ground'},
    'landuse': {'forest', 'grass', 'orchard', 'meadow', 'vineyard', 'recreation_ground', 'flowerbed'},
    'natural': {'wood', 'scrub', 'grassland', 'heath'},
}
WIDTH = {
    'motorway': 10, 'trunk': 9, 'primary': 8, 'secondary': 7, 'tertiary': 7,
    'motorway_link': 5, 'trunk_link': 5, 'primary_link': 5, 'secondary_link': 5,
    'tertiary_link': 4.5, 'unclassified': 5.5, 'residential': 6, 'service': 4,
    'living_street': 4.5, 'track': 3, 'busway': 6.5, 'pedestrian': 3,
    'footway': 1.8, 'steps': 1.8, 'path': 1.4, 'cycleway': 2.4,
}
WALK = {'pedestrian', 'footway', 'steps', 'path', 'cycleway'}
PUBLIC = {None, 'yes', 'permissive', 'designated', 'public'}
EXCLUSION_KEYS = ('military', 'government', 'diplomatic', 'police', 'prison', 'embassy')
EXCLUSION_VALUES = {
    'amenity': {'police', 'prison', 'fire_station', 'courthouse', 'embassy', 'ranger_station'},
    'landuse': {'military', 'railway'},
    'building': {'military', 'government', 'government_office', 'guardhouse', 'fire_station', 'bunker'},
    'office': {'government', 'diplomatic'},
    'power': {'plant', 'generator', 'substation'},
    'man_made': {'works', 'water_works', 'wastewater_plant'},
    'access': {'military'},
}


def excluded(t):
    return (any(key in t for key in EXCLUSION_KEYS)
            or any(t.get(key) in values for key, values in EXCLUSION_VALUES.items()))


def number(value):
    if value:
        match = re.fullmatch(r'(\d+(?:[.,]\d+)?)\s*m?', value.strip())
        if match:
            return float(match[1].replace(',', '.'))
    return 0


def road_tags(t, wid):
    kind = t.get('highway')
    if kind not in WIDTH or t.get('area') == 'yes' or t.get('indoor') == 'yes':
        return
    if t.get('service') in {'driveway', 'drive-through', 'parking_aisle', 'emergency_access'}:
        return
    if t.get('location') == 'underground' or t.get('place') == 'square':
        return
    if t.get('access') not in PUBLIC:
        if t.get('foot') not in {'yes', 'permissive', 'designated'}:
            return
        kind = 'footway'
    if t.get('tunnel') not in {None, 'no', 'building_passage'} and wid not in COVERED:
        return
    if kind in WALK:
        if t.get('foot') not in PUBLIC and kind != 'cycleway':
            return
    elif t.get('motor_vehicle', t.get('vehicle')) not in PUBLIC:
        if (t.get('foot') not in {'yes', 'designated', 'permissive'}
                and (kind not in {'living_street', 'residential'} or t.get('foot') not in PUBLIC)):
            return
        kind = 'footway'

    direction = t.get('oneway')
    if direction is None:
        oneway = kind == 'motorway' or t.get('junction') == 'roundabout'
    else:
        oneway = direction in {'-1', 'yes', 'true', '1'}
    width = number(t.get('width'))
    if not .8 <= width <= 24:
        lanes = number(t.get('lanes'))
        if 1 <= lanes <= 7 and kind not in WALK:
            width = min(22, lanes * 3.15 + .55)
        else:
            width = WIDTH[kind]
            if oneway and kind in {'residential', 'tertiary', 'secondary', 'unclassified'}:
                width = 4.2
    return kind, width, oneway, direction == '-1'


def parts(geometry, shape):
    """Keep all islands, dropping the line or point debris of clipping."""
    if geometry.is_empty:
        return
    if isinstance(geometry, shape):
        yield geometry
    elif hasattr(geometry, 'geoms'):
        for g in geometry.geoms:
            yield from parts(g, shape)


def coords(nodes):
    return [project(n.lon, n.lat) for n in nodes]


def nearby(node):
    # Fast prefilter with over a kilometre of margin. Long ways and large
    # polygons bypass it to preserve features spanning the boundary.
    return abs(node.lon - LON) < .103 and abs(node.lat - LAT) < .09


def read_pbf(path):
    with path.open('rb') as stream:
        if file_digest(stream, 'sha256').hexdigest() != SOURCE['sha256']:
            raise ValueError('Expected the pinned Geofabrik extract of 15 December 2026')
    data = osmium.FileProcessor(path).with_areas().with_filter(osmium.filter.KeyFilter(
        'highway', 'building', 'natural', 'leisure', 'landuse', 'barrier',
        *EXCLUSION_KEYS, *EXCLUSION_VALUES))
    if data.header.get('osmosis_replication_timestamp') != SOURCE['timestamp']:
        raise ValueError('Unexpected OpenStreetMap snapshot date')
    buildings, roads, areas, trees, masks, walls = [], [], [], [], [], {}
    passages = set()
    for obj in data:
        if obj.is_node():
            if not obj.location.valid() or not nearby(obj):
                continue
            t = obj.tags
            if excluded(t):
                masks.append(Point(project(obj.lon, obj.lat)).buffer(20))
            elif t.get('natural') == 'tree':
                trees.append(Point(project(obj.lon, obj.lat)))
        elif obj.is_way():
            if obj.id in CIRCUIT:
                if obj.tags.get('barrier') != 'city_wall':
                    raise ValueError('Historic circuit changed')
                walls[obj.id] = LineString(coords(obj.nodes))
                continue
            if ('highway' not in obj.tags or len(obj.nodes) < 2
                    or not obj.nodes[0].location.valid()
                    or (len(obj.nodes) < 40 and not nearby(obj.nodes[0]))):
                continue
            values = road_tags(obj.tags, obj.id)
            if values and not excluded(obj.tags):
                kind, width, oneway, reverse = values
                if obj.tags.get("tunnel") == "building_passage" or obj.id in COVERED:
                    passages.add(obj.id)
                points = coords(obj.nodes)
                if reverse:
                    points.reverse()
                roads.append((obj.id, kind, width, oneway, LineString(points)))
        elif obj.is_area():
            wid = obj.orig_id() * (1 if obj.from_way() else -1)
            t = obj.tags
            for outer in obj.outer_rings():
                if len(outer) < 40 and not nearby(outer[0]):
                    continue
                hidden = excluded(t)
                kind = t.get('building')
                building = (kind in BUILDINGS and wid not in OPEN_BUILDINGS
                            and t.get('historic') != 'city_gate'
                            and t.get('location') != 'underground'
                            and t.get('access') not in {'private', 'no'}
                            and t.get('building:part') is None)
                surface = next((t[k] for k, vals in PLANTS.items() if t.get(k) in vals), None)
                if (t.get('highway') == 'pedestrian' and (t.get('area') == 'yes'
                        or t.get('place') == 'square') and t.get('access') in PUBLIC
                        and t.get('foot') in PUBLIC and t.get('indoor') != 'yes'):
                    surface = 'plaza'
                if not (hidden or building or surface):
                    continue
                polygon = Polygon(coords(outer), [coords(r) for r in obj.inner_rings(outer)])
                if not polygon.is_valid:
                    polygon = make_valid(polygon)
                if not CROP.intersects(polygon):
                    continue
                if hidden:
                    masks.append(polygon)
                elif building:
                    h, levels = number(t.get('height')), number(t.get('building:levels'))
                    buildings.append((wid, kind, h, levels, polygon))
                elif surface:
                    areas.append((wid, surface, polygon))
    if set(walls) != set(CIRCUIT):
        raise ValueError('Missing section of the historic circuit')
    return buildings, roads, areas, trees, masks, walls, passages


JRC_BASE = ('https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_OBAT_GLOBE_R2024A/'
            'GHS_OBAT_CSV_GLOBE_R2024A/V1-0/')
JRC = {
    'GHS_OBAT_CSV_ISR_E2020_R2024A_V1_0.zip': '4185ed43bf0a8c345172a53eb55e4fd5704413f9fb48f8f122781d0c658b5062',
    'GHS_OBAT_CSV_PSE_E2020_R2024A_V1_0.zip': '04d22764656dd58dd659dbfb326829c3f690cef00457f5ce67e80e5d693d93fd',
}
HEIGHT_NOTICE = {
    'credit': ('Height estimates adapted from Florio, Politis, Goch, Uhl, Melchiorri, Pesaresi and Kemper '
               '(2024), GHS-OBAT R2024A CSV, European Commission, Joint Research Centre. '
               '© European Union, 1995–2026. Building centroids from Overture Maps (2024-07-22.0).'),
    'source': 'https://data.jrc.ec.europa.eu/dataset/f41a22f1-5741-4c41-86eb-6384654f6927',
    'overture': 'https://docs.overturemaps.org/blog/2024/07/22/release-notes/',
    'sourceCredits': 'OpenStreetMap contributors, Esri Community Maps, Microsoft and Google Open Buildings',
    'license': 'ODbL 1.0 (CSV distribution). EU reuse notice also credits CC BY 4.0.',
    'reuse': 'https://creativecommons.org/licenses/by/4.0/',
    'notice': 'https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_OBAT_GLOBE_R2024A/copyright.txt',
    'changes': 'Local sample of 100 m height estimates blended with footprint-size priors.',
    'files': [{'url': JRC_BASE + name, 'sha256': h} for name, h in JRC.items()],
}


def read_heights(directory):
    samples, heights = [], []
    for name, h in JRC.items():
        path = directory / name
        with path.open('rb') as stream:
            if file_digest(stream, 'sha256').hexdigest() != h:
                raise ValueError('Unexpected GHS-OBAT input ' + name)
        with ZipFile(path) as archive, archive.open(path.stem + '.csv') as stream:
            rows = csv.reader(TextIOWrapper(stream, encoding='utf-8'))
            fields = next(rows)
            j, k, n = [fields.index(key) for key in ('lon', 'lat', 'height')]
            for row in rows:
                lon, lat = float(row[j]), float(row[k])
                if abs(lon - LON) > .087 or abs(lat - LAT) > .074:
                    continue
                value = float(row[n] or 'nan')
                if 2.5 <= value <= 100:
                    samples.append(Point(project(lon, lat)))
                    heights.append(value)
    return STRtree(samples), heights


def height_for(kind, h, levels, g, samples, heights):
    # Provenance codes are stored with each footprint, independent of its kind.
    if 2 <= h <= 250:
        return h, 1
    if 1 <= levels <= 60:
        return 3.15 * levels + .8, 2
    if g.area < 20 or kind in {'kiosk', 'shed', 'greenhouse', 'barn', 'hut'}:
        return 3.5, 0
    c = g.centroid
    inside = abs(c.x) < 640 and abs(c.y) < 690
    if inside:
        typical = 7.6 if g.area < 90 else 10.9
    elif kind in {'house', 'detached', 'semidetached_house'}:
        typical = 6.8
    elif kind in {'apartments', 'hotel', 'office'}:
        typical = 16
    elif kind in {'industrial', 'warehouse', 'sports_hall'}:
        typical = 8.5
    else:
        typical = 5.4 if g.area < 80 else 9.5 if g.area < 215 else 13.5
    # The nearest eligible JRC centroid locates a neighbourhood estimate.
    # Limit influence on tiny outbuildings. Do not extrapolate into data gaps.
    indices = samples.query_nearest(c, max_distance=75)
    if len(indices):
        sample = heights[min(indices)]
        return round(.65 * sample + .35 * typical, 1), 3
    return typical, 0


def crop(geometry):
    return geometry if CROP.covers(geometry) else geometry.intersection(CROP)


def no_holes(g):
    """Partition parks at courtyards. The area interface holds one simple ring."""
    if not g.interiors:
        yield g
        return
    hole = Polygon(g.interiors[0])
    pivot = hole.representative_point().x
    for half in (box(-RADIUS, -RADIUS, pivot, RADIUS), box(pivot, -RADIUS, RADIUS, RADIUS)):
        for piece in parts(g.intersection(half), Polygon):
            yield from no_holes(piece)


def simplify(g):
    c = g.centroid
    radius = max(abs(c.x), abs(c.y))
    tolerance = .06 if radius < 1100 else .22 if radius < 4000 else .55
    shape = g.simplify(tolerance, preserve_topology=True)
    if shape.area < .90 * g.area or shape.area > 1.10 * g.area:
        shape = g
    for part in parts(set_precision(shape, 1 / SCALE), Polygon):
        if part.area >= 3:
            yield orient_polygons(part)


def street_lines(roads, hidden, walls):
    for wid, kind, width, oneway, geometry in roads:
        if not CROP.intersects(geometry):
            continue
        for line in parts(crop(geometry), LineString):
            if line.length <= .2:
                continue
            # Two documented pedestrian links cross the historic Damascus
            # Gate. Keep the street even where a proximity mask overlaps it.
            midpoint = line.interpolate(.5, normalized=True)
            if wid not in {616186087, 616383626} and len(hidden.query(midpoint, predicate='within')):
                continue
            yield wid, kind, width, int(oneway), line

    # Leave openings for the mapped public paths through historic gates.
    # Geometry is cut only where the original OSM centreline meets the circuit.
    gate_paths = {26492726, 288395745, 616178281, 616186087, 288016679, 290693162,
                  1482457502, 472110707, 1195258205, 722675053}
    entrances = [line.buffer(max(2.1, width / 2 + .5))
                 for wid, _, width, _, line in roads if wid in gate_paths]
    openings = union_all(entrances)
    for wid in CIRCUIT:
        for line in parts(walls[wid].difference(openings), LineString):
            if line.length >= .5:
                yield wid, 'city_wall', 2.5, 0, line


def link_plazas(plazas, streets, buildings, masks):
    """Short inferred crossing segments within mapped pedestrian squares."""
    paths = [line for _, kind, _, _, line in streets
             if kind in WALK | {'living_street', 'residential', 'service'}]
    near = STRtree(paths)
    obstacles = STRtree(masks + [g for *_, g in buildings] +
                        [line for _, k, _, _, line in streets if k == 'city_wall'])
    for wid, square in plazas:
        surface = square.buffer(.03)
        vertices = set()
        connected = set()
        for idx in near.query(surface, predicate='intersects'):
            line = paths[idx]
            vertices.update(p for p in line.coords if surface.covers(Point(p)))
            connected.update(zip(line.coords, list(line.coords)[1:]))
        points = sorted(vertices)
        if len(points) < 2:
            continue
        # Kruskal forest over visible pairs. Already drawn segments cost zero.
        group = {p: i for i, p in enumerate(points)}
        edges = []
        for j, a in enumerate(points):
            for b in points[j + 1:]:
                d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
                if (a, b) in connected or (b, a) in connected:
                    edges.append((0, a, b))
                elif .25 <= d <= 85 ** 2:
                    edges.append((d, a, b))
        for cost, a, b in sorted(edges):
            if group[a] == group[b]:
                continue
            if cost:
                line = LineString((a, b))
                if not surface.covers(line) or len(obstacles.query(line, predicate='intersects')):
                    continue
                yield wid, 'footway', 1.65, 2, line
            old = group[b]
            for p in points:
                if group[p] == old:
                    group[p] = group[a]


def make_plan(raw, jrc):
    footprints, roads, areas, trees, masks, walls, passage_ids = raw
    hidden = STRtree(masks)
    streets = list(street_lines(roads, hidden, walls))
    surfaces, plazas = [], []
    for wid, kind, area in areas:
        if len(hidden.query(area, predicate='within')):
            continue
        for polygon in parts(crop(area), Polygon):
            if kind == 'plaza':
                plazas.append((wid, polygon))
            for piece in no_holes(polygon):
                for g in simplify(piece):
                    surfaces.append((wid, kind, 0, 0, g))

    # A through-passage needs a clearance in a ground-level extrusion.
    corridors = STRtree([g.buffer(width / 2, quad_segs=3)
                         for wid, _, width, _, g in streets if wid in passage_ids])
    buildings = []
    seen = set()
    for wid, kind, h, levels, raw_shape in footprints:
        # Keep public heritage outlines when only an incidental margin
        # touches a proximity mask. Omit any substantial overlap.
        hits = hidden.query(raw_shape, predicate='intersects')
        if len(hits) and (kind not in {'church', 'cathedral', 'synagogue', 'mosque'}
                         or any(masks[j].intersection(raw_shape).area > .05 * raw_shape.area
                                for j in hits)):
            continue
        shape = crop(raw_shape)
        cuts = corridors.query(shape, predicate='intersects')
        if len(cuts):
            shape = shape.difference(union_all(corridors.geometries[cuts]))
        for polygon in parts(shape, Polygon):
            if polygon.area < 5:
                continue
            height, mode = height_for(kind, h, levels, polygon, *jrc)
            for g in simplify(polygon):
                key = g.normalize().wkb
                if key in seen:
                    continue
                seen.add(key)
                buildings.append((wid, kind, height, mode, g))
    streets += list(link_plazas(plazas, streets, buildings, masks))
    canopy = [p for p in trees if CROP.covers(p) and not len(hidden.query(p, predicate='within'))]
    return buildings, streets, surfaces, canopy


def quantized(coords):
    result = []
    for x, z in coords:
        p = (round(x * SCALE), round(z * SCALE))
        if not result or p != result[-1]:
            result.append(p)
    return result


def write_points(stream, points):
    """First point absolute, followed by signed 5 cm deltas."""
    x0, z0 = points[0]
    stream.write(pack('<ii', x0, z0))
    for x, z in points[1:]:
        dx, dz = x - x0, z - z0
        if -32768 < dx <= 32767 and -32768 <= dz <= 32767:
            stream.write(pack('<hh', dx, dz))
        else:
            stream.write(pack('<hii', -32768, x, z))
        x0, z0 = x, z


def encode(plan, out):
    buildings, roads, areas, trees = plan
    kinds = sorted({row[1] for table in plan[:3] for row in table})
    counts = dict(zip(('buildings', 'roads', 'areas', 'trees'), map(len, plan)))
    meta = {
        'format': 'JLM1', 'file': 'map.bin', **NOTICE, 'source': SOURCE, 'heightSource': HEIGHT_NOTICE,
        'projection': {'frame': 'WGS84 ECEF tangent, east and south in metres',
                       'origin': {'lon': LON, 'lat': LAT, 'height': HEIGHT},
                       'radius': RADIUS, 'unitsPerMetre': SCALE},
        'counts': counts, 'kinds': kinds,
    }
    records = BytesIO()
    for table in (buildings, roads, areas):
        for wid, kind, dim, flags, geometry in table:
            if table is roads:
                points = quantized(geometry.coords)
                holes = []
            else:
                points = quantized(geometry.exterior.coords)[:-1]
                holes = [quantized(r.coords)[:-1] for r in geometry.interiors]
            if len(points) < (2 if table is roads else 3) or (holes and table is areas):
                raise ValueError(f'Invalid geometry {wid}')
            records.write(pack('<iBBHHH', wid, kinds.index(kind), flags,
                               round(dim * 100), len(points), len(holes)))
            write_points(records, points)
            for ring in holes:
                records.write(pack('<H', len(ring)))
                write_points(records, ring)
    for point in trees:
        records.write(pack('<ii', *quantized(point.coords)[0]))
    header = json.dumps(meta, ensure_ascii=False, separators=(',', ':')).encode()
    body = header + records.getvalue()
    payload = pack('<II', len(header), len(body)) + body
    data = pack('<4sI', b'JLM1', crc32(payload)) + payload
    meta['bytes'] = len(data)
    meta['sha256'] = sha256(data).hexdigest()
    meta['heightProvenance'] = {
        label: sum(row[3] == mode for row in buildings)
        for mode, label in enumerate(('typical', 'height', 'levels', 'neighbourhood'))
    }
    meta['roadKinds'] = dict(sorted(Counter(row[1] for row in roads).items()))
    meta['areaKinds'] = dict(sorted(Counter(row[1] for row in areas).items()))
    meta['oneway'] = sum(row[3] == 1 for row in roads)
    meta['inferredPlazaLinks'] = sum(row[3] == 2 for row in roads)
    meta['courtyards'] = sum(len(row[4].interiors) for row in buildings)
    meta['wallMetres'] = round(sum(g.length for _, kind, _, _, g in roads if kind == 'city_wall'), 1)
    meta['generator'] = 'tools/jerusalem_map.py'
    meta['decoder'] = 'src/jerusalem/map.ts'
    meta['documentation'] = 'map.md'
    out.mkdir(parents=True, exist_ok=True)
    (out / 'map.bin').write_bytes(data)
    (out / 'map.json').write_text(json.dumps(meta, indent=2, ensure_ascii=False) + '\n',
                                  encoding='utf-8', newline='\n')
    print(counts, len(data), meta['sha256'])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path, help='Directory containing the three pinned source files')
    parser.add_argument('--out', type=Path, default=OUT, help='Destination for map.bin and map.json')
    args = parser.parse_args()
    raw_data = read_pbf(args.directory / SOURCE['url'].split('/')[-1])
    encode(make_plan(raw_data, read_heights(args.directory)), args.out)
