// Positions use 1/256 metre units. Each side has 64 cells, each 16 metres wide.
export const CELLS = 64 * 64
export const STRIDE = 8
const CELL = 4096
const centre = (cell: number) => cell * CELL + CELL / 2

function next(value: number) {
  value ^= value << 13
  value ^= value >>> 17
  return (value ^ (value << 5)) >>> 0
}

// One input, in agent order, followed by a reusable occupancy grid.
// Fields are x, z, destination x and z, pace, remaining wait, RNG, arrivals.
export function initial(count: number, seed: number) {
  const state = new Uint32Array(STRIDE * count + CELLS)
  for (let i = 0; i < STRIDE * count; i += STRIDE) {
    seed = next(seed)
    state[i] = state[i + 2] = centre(seed & 63)
    state[i + 1] = state[i + 3] = centre((seed >>> 6) & 63)
    state[i + 4] = 256 + ((seed >>> 12) & 127)
    state[i + 5] = (seed >>> 19) & 15
    // Separate each walker's random stream from its initial position.
    state[i + 6] = Math.imul(seed, 0x9e3779b1) >>> 0
  }
  return state
}

function candidate(cell: number, bits: number) {
  const delta = ((bits & 3) + 1) * ((bits & 4) ? -1 : 1)
  const dest = cell + delta
  return dest < 0 || dest >= 64 ? cell - delta : dest
}

function approach(x: number, goal: number, pace: number) {
  return x < goal ? Math.min(goal, x + pace) : Math.max(goal, x - pace)
}

export function advance(state: Uint32Array, ticks: number) {
  const grid = state.length - CELLS
  for (let t = 0; t < ticks; t++) {
    // All walkers see the same pre-movement counts, including people waiting.
    state.fill(0, grid)
    for (let i = 0; i < grid; i += STRIDE) {
      state[grid + (state[i + 1] >>> 12) * 64 + (state[i] >>> 12)]++
    }
    for (let i = 0; i < grid; i += STRIDE) {
      if (state[i + 5] !== 0) {
        state[i + 5]--
        continue
      }
      const x = state[i], z = state[i + 1]
      const col = x >>> 12, row = z >>> 12
      if (x === state[i + 2] && z === state[i + 3]) {
        const roll = state[i + 6] = next(state[i + 6])
        const eastWest = candidate(col, roll), northSouth = candidate(row, roll >>> 3)
        const a = state[grid + row * 64 + eastWest]
        const b = state[grid + northSouth * 64 + col]
        if (a < b || (a === b && (roll & 64))) state[i + 2] = centre(eastWest)
        else state[i + 3] = centre(northSouth)
      }
      const others = state[grid + row * 64 + col] - 1
      const pace = state[i + 4] - Math.min(128, 8 * others)
      state[i] = approach(x, state[i + 2], pace)
      state[i + 1] = approach(z, state[i + 3], pace)
      if (state[i] === state[i + 2] && state[i + 1] === state[i + 3]) {
        state[i + 5] = 2 + ((state[i + 6] >>> 7) & 7)
        state[i + 7]++
      }
    }
  }
}
