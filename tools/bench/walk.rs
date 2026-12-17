// The input and tick contract are shared with walk.ts.
pub const CELLS: usize = 64 * 64;
pub const STRIDE: usize = 8;
const CELL: u32 = 4096;

fn next(mut value: u32) -> u32 {
    value ^= value << 13;
    value ^= value >> 17;
    value ^ (value << 5)
}

fn candidate(cell: usize, bits: u32) -> usize {
    let cell = cell as i32;
    let delta = ((bits & 3) as i32 + 1) * if bits & 4 != 0 { -1 } else { 1 };
    let dest = cell + delta;
    if (0..64).contains(&dest) {
        dest as usize
    } else {
        (cell - delta) as usize
    }
}

fn approach(x: u32, goal: u32, pace: u32) -> u32 {
    if x < goal {
        goal.min(x + pace)
    } else {
        goal.max(x - pace)
    }
}

pub fn advance(state: &mut [u32], ticks: u32) {
    let (walkers, grid) = state.split_at_mut(state.len() - CELLS);
    for _ in 0..ticks {
        grid.fill(0);
        for p in walkers.chunks_exact(STRIDE) {
            grid[((p[1] >> 12) * 64 + (p[0] >> 12)) as usize] += 1;
        }
        for p in walkers.chunks_exact_mut(STRIDE) {
            if p[5] != 0 {
                p[5] -= 1;
                continue;
            }
            let (x, z) = (p[0], p[1]);
            let (col, row) = ((x >> 12) as usize, (z >> 12) as usize);
            if x == p[2] && z == p[3] {
                let roll = next(p[6]);
                p[6] = roll;
                let east_west = candidate(col, roll);
                let north_south = candidate(row, roll >> 3);
                let a = grid[row * 64 + east_west];
                let b = grid[north_south * 64 + col];
                if a < b || (a == b && roll & 64 != 0) {
                    p[2] = east_west as u32 * CELL + CELL / 2;
                } else {
                    p[3] = north_south as u32 * CELL + CELL / 2;
                }
            }
            let others = grid[row * 64 + col] - 1;
            let pace = p[4] - (8 * others).min(128);
            p[0] = approach(x, p[2], pace);
            p[1] = approach(z, p[3], pace);
            if p[0] == p[2] && p[1] == p[3] {
                p[5] = 2 + ((p[6] >> 7) & 7);
                p[7] += 1;
            }
        }
    }
}
