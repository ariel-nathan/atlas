/** Export the committed ODbL extract as an RFC 7946 FeatureCollection.
 * Usage: node tools/jerusalem_map_geojson.mjs <new-file.geojson>
 * No source downloads or package installation are needed. */
import {createWriteStream, readFileSync} from 'node:fs'
import {pipeline} from 'node:stream/promises'
import {decodeSurvey} from '../src/jerusalem/map.ts'
import {ORIGIN} from '../src/jerusalem/types.ts'

const degree = Math.PI/180, phi0 = ORIGIN.lat * degree
const a = 6378137, f = 1/298.257223563, e2 = f*(2-f)
const s = Math.sin(phi0), c = Math.cos(phi0), h = ORIGIN.height
const n = a / Math.sqrt(1 - e2*s*s)
const eastScale = (n+h)*c
const northScale = n*(1-e2)/(1-e2*s*s) + h
const pole = (n*(1-e2)+h)*s

// Solve the tangent projection at the original constant ellipsoid height.
// Two corrections remove the metre-scale errors of a linear inverse.
export function geographic([x,z]) {
  let dl = x/eastScale, phi = phi0 - z/northScale
  for (let i = 0; i < 2; i++) {
    const sin = Math.sin(phi), radius = a / Math.sqrt(1 - e2*sin*sin)
    const r = (radius+h)*Math.cos(phi)
    const south = (r*Math.cos(dl) - eastScale)*s - ((radius*(1-e2)+h)*sin - pole)*c
    dl += (x - r*Math.sin(dl))/eastScale
    phi += (south - z)/northScale
  }
  return [Number((ORIGIN.lon + dl/degree).toFixed(7)), Number((phi/degree).toFixed(7))]
}

function ring(points) {
  const coords = points.map(geographic).reverse()
  coords.push(coords[0])
  return coords
}

const provenance = ['typical', 'height', 'levels', 'neighbourhood']

export function* features({plan, heightModes, roadFlags}) {
  function feature(type, coordinates, properties) {
    return {type:'Feature', geometry:{type, coordinates}, properties}
  }
  for (const [i,b] of plan.buildings.entries()) {
    yield feature('Polygon', [ring(b.points), ...(b.holes ?? []).map(ring)], {
      layer:'buildings', sourceId:b.id, kind:b.kind,
      height:b.height, heightSource:provenance[heightModes[i]],
    })
  }
  for (const [i,r] of plan.roads.entries()) {
    yield feature('LineString', r.points.map(geographic), {
      layer:'roads', sourceId:r.id, kind:r.kind,
      width:r.width, oneway:r.oneway, inferred:roadFlags[i] === 2,
    })
  }
  for (const a of plan.areas) {
    yield feature('Polygon', [ring(a.points)], {layer:'areas', sourceId:a.id, kind:a.kind})
  }
  for (const p of plan.trees) yield feature('Point', geographic(p), {layer:'trees'})
}

if (import.meta.main) {
  if (process.argv.length !== 3) throw new Error('Expected a new GeoJSON file path')
  const base = new URL('../public/survey/jerusalem/', import.meta.url)
  const data = readFileSync(new URL('map.bin', base))
  const metadata = JSON.parse(readFileSync(new URL('map.json', base), 'utf8'))
  const survey = decodeSurvey(data.buffer.slice(data.byteOffset, data.byteOffset+data.byteLength))
  function* output() {
    yield '{"type":"FeatureCollection","sourceSurvey":' + JSON.stringify(metadata) + ',"features":[\n'
    let prefix = ''
    for (const item of features(survey)) {
      yield prefix + JSON.stringify(item)
      prefix = ',\n'
    }
    yield '\n]}\n'
  }
  await pipeline(output(), createWriteStream(process.argv[2], {flags:'wx'}))
}
