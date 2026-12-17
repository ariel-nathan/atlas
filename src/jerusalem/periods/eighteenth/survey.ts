import type { MeshBuilder } from '../../../mesh.ts'
import type { Point, Landmark } from '../../types.ts'
import { ORIGIN } from '../../types.ts'
import { limestone } from './stone.ts'

// Hand readings on a 2656 × 3787 reference view of the rectified Wilson
// sheet, 1864–65 (public domain). Calibration © OpenStreetMap contributors,
// ODbL 1.0, via the atlas1865 agent. See the brief for limits of continuity.
export function survey(u: number, v: number): Point {
  return [-890 + u * 1760/2656, -1420 + v * 2510/3787]
}

export function place(id: string, name: string, [x,z]: Point, clear: number, range: number,
                      yaw: number, note: string, make: (m: MeshBuilder) => void, angle = 0): Landmark {
  return {
    id: 'eighteenth-' + id, name, lon: ORIGIN.lon + x/94735, lat: ORIGIN.lat - z/110896,
    clear, range, yaw, note,
    build(m) {
      const previous = m.material
      m.material = limestone
      m.push(0,0,0,angle)
      make(m)
      m.pop()
      m.material = previous
    }
  }
}

// For a secondary building on the same level as its main anchor.
export function relative(m: MeshBuilder, here: Point, u: number, v: number, yaw = 0) {
  const [x,z] = survey(u,v)
  m.push(x-here[0],0,z-here[1],yaw)
}
