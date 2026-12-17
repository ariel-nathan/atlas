//! Reserve street frontages before filling the interiors of a zone.
//! Lot randomness comes from geometry, never array order, text or date.
use crate::geometry::{Bounds, Point, Rect, round};
use crate::index::{Index, Line, Obstacle};
use std::f64::consts::{FRAC_PI_2, PI, TAU};

#[derive(Clone, Copy, PartialEq)]
pub enum Use {
    Dense = 1,
    Residential,
    Suburb,
    Village,
    Ruin,
}

pub struct Zone {
    pub ring: Vec<Point>,
    pub land: Use,
    pub density: f64,
    pub yaw: Option<f64>,
    pub floors: f64,
}

#[derive(Clone, Copy)]
struct Pattern {
    width: f64,
    depth: f64,
    gap: f64,
    setback: f64,
    bend: f64,
    grouping: f64,
}

impl Pattern {
    fn for_use(land: Use) -> Self {
        // Characteristic dimensions in metres, varied per run and lot.
        let (width, depth, gap, setback, bend, grouping) = match land {
            Use::Dense => (9.4, 12.2, 0.92, 0.48, 3.0, 0.14),
            Use::Residential => (13.0, 13.3, 1.85, 1.1, 2.2, 0.25),
            Use::Suburb => (13.8, 14.1, 5.0, 3.3, 1.6, 0.20),
            Use::Village => (9.7, 10.8, 2.45, 1.8, 6.0, 0.65),
            Use::Ruin => (8.5, 10.0, 1.6, 0.75, 3.3, 0.45),
        };
        Self {
            width,
            depth,
            gap,
            setback,
            bend,
            grouping,
        }
    }
}

// lowbias32 by Chris Wellons (Unlicense), https://github.com/skeeto/hash-prospector
fn hash(mut key: u32) -> u32 {
    key = (key ^ (key >> 16)).wrapping_mul(0x7feb352d);
    key = (key ^ (key >> 15)).wrapping_mul(0x846ca68b);
    key ^ (key >> 16)
}

fn unit(key: u32) -> f64 {
    hash(key) as f64 / 4294967296.0
}

fn location(p: Point) -> u32 {
    hash((p.x * 100.0).round() as i32 as u32 ^ 0x3f9a82ef)
        ^ hash((p.z * 100.0).round() as i32 as u32 ^ 0x9ba553c1)
}

fn angle(yaw: f64) -> f64 {
    round((yaw + PI).rem_euclid(TAU) - PI, 1e8)
}

// A gently varying alignment shared by neighboring rows, sampled every 62 m.
fn bend(pos: Point, salt: u32) -> f64 {
    let p = pos * (1.0 / 62.0);
    let x = p.x.floor() as i32;
    let z = p.z.floor() as i32;
    let band = |row: i32| {
        let key = salt ^ hash(row as u32);
        let a = unit(key ^ (x as u32));
        let b = unit(key ^ ((x + 1) as u32));
        a + (b - a) * (p.x - x as f64)
    };
    let t = p.z - z as f64;
    2.0 * ((1.0 - t) * band(z) + t * band(z + 1)) - 1.0
}

// Avoid leaving a sliver at the far edge of a row.
fn span(desired: f64, available: f64, minimum: f64) -> f64 {
    if available >= desired + minimum {
        desired
    } else if available >= 2.0 * minimum && available > 1.3 * desired {
        available * 0.5
    } else {
        available
    }
}

struct Row {
    origin: Point,
    along: Point,
    facing: Point,
    length: f64,
    depth: f64,
    street: bool,
    seed: u32,
}

struct Block<'a> {
    zone: &'a Zone,
    pattern: Pattern,
    seed: u32,
    index: &'a mut Index,
    result: &'a mut Vec<f64>,
}

impl Block<'_> {
    fn place(&mut self, center: Point, yaw: f64, width: f64, depth: f64, seed: u32, group: u32) {
        let yaw = angle(yaw);
        let forward = Point::direction(yaw);
        let center = Point::new(round(center.x, 1e5), round(center.z, 1e5));
        // Small alternatives help a contested lot fit near a bend or cut-out.
        for (wx, dz) in [(1., 1.), (0.78, 1.), (1., 0.72), (0.71, 0.71)] {
            let w = round((width * wx).max(5.), 1e5);
            let d = round((depth * dz).max(6.), 1e5);
            let plot = Rect {
                center,
                forward,
                half: Point::new(w * 0.5 + 0.35, d * 0.5 + 0.35),
            };
            if !plot.fits_ring(&self.zone.ring, true) || !self.index.permits(plot) {
                continue;
            }
            self.index.add(Obstacle::Plot(plot));

            // Reserve the same envelope even for an unbuilt lot. Increasing
            // density then adds buildings without shuffling the earlier ones.
            let roll = if unit(seed ^ 2495) < self.pattern.grouping {
                group
            } else {
                seed
            };
            if unit(roll ^ 553) < self.zone.density {
                let floors = if self.zone.land == Use::Ruin {
                    1.0
                } else {
                    (self.zone.floors + unit(seed ^ 932) + unit(group ^ 89) - 0.5)
                        .floor()
                        .max(1.0)
                };
                self.result.extend([
                    center.x,
                    center.z,
                    yaw,
                    w,
                    d,
                    floors,
                    seed as f64,
                    self.zone.land as u32 as f64,
                ]);
            }
            return;
        }
    }

    fn row(&mut self, row: Row) {
        let p = self.pattern;
        let mut x = 0.0;
        let mut group = row.seed;
        let mut left = 0;
        let mut lot = 0;
        let yaw = row.facing.yaw();
        let lateral = row.along.side();
        while x + 5.75 <= row.length {
            lot += 1;
            let seed = hash(row.seed ^ lot);
            let split = left == 0;
            if split {
                group = hash(seed ^ 2177);
                left = (2 + group % 5) as i32;
            }
            left -= 1;
            let passage = if split && lot > 1 {
                1.6 + unit(group ^ 12) * 2.2
            } else {
                0.0
            };
            let gap = p.gap * (1.0 + 0.36 * unit(seed ^ 91)) + passage;
            let step = span(
                p.width * (0.74 + 0.52 * unit(seed ^ 1)) + gap,
                row.length - x,
                5.8,
            );
            let width = (step - gap).clamp(5.0, (p.width * 1.35).min(17.0));
            let mid = x + step * 0.5;
            let base = row.origin + row.along * mid;
            x += step;

            if row.street {
                let depth = (p.depth * (0.77 + 0.46 * unit(seed ^ 3))).min(17.0);
                let front = p.setback * (1.0 + 0.65 * unit(group ^ 54)) + 0.26 * unit(seed ^ 9);
                self.place(
                    base - row.facing * (depth * 0.5 + front),
                    yaw,
                    width,
                    depth,
                    seed,
                    group,
                );
            } else {
                // Pairs of rows share an alley. Set some façades back to form
                // small recesses, with occasional wings turned into the court.
                let room = row.depth - p.gap;
                let court = if unit(seed ^ 102) < 0.16 {
                    0.27 * room
                } else {
                    0.0
                };
                let depth = (room * (0.80 + 0.2 * unit(seed ^ 3)) - court)
                    .clamp(6.0, (p.depth * 1.3).min(17.0));
                let slack = (0.5 * (row.depth - depth) - 0.36).max(0.0);
                let shift =
                    (0.5 * (room - depth) - court - 0.25 * unit(group ^ 35)).clamp(-slack, slack);
                let amp = if row.length < 20.0 {
                    0.0
                } else if self.zone.yaw.is_some() {
                    0.6
                } else {
                    p.bend
                };
                let curve = |t| amp * bend(base + row.along * t, self.seed);
                let slope = (curve(width * 0.5) - curve(-width * 0.5)) / width;
                let center = base + row.facing * shift + lateral * curve(0.0);
                if unit(group ^ 52) < 0.18 && width >= 6.0 {
                    self.place(
                        center,
                        yaw + slope.atan() + FRAC_PI_2,
                        depth,
                        width,
                        seed,
                        group,
                    );
                } else {
                    self.place(center, yaw + slope.atan(), width, depth, seed, group);
                }
            }
        }
    }

    fn frontage(&mut self, line: Line) {
        let (a, b) = if (line.a.x, line.a.z) < (line.b.x, line.b.z) {
            (line.a, line.b)
        } else {
            (line.b, line.a)
        };
        let length = (b - a).length();
        if length < 5.75 {
            return;
        }
        let along = (b - a) * (1.0 / length);
        let salt = self.seed ^ location(a) ^ hash(location(b));
        for side in [-1.0, 1.0] {
            let facing = along.side() * side;
            self.row(Row {
                origin: a - facing * line.radius,
                along,
                facing,
                length,
                depth: 0.0,
                street: true,
                seed: hash(salt ^ if side < 0.0 { 4053 } else { 6876 }),
            });
        }
    }

    fn interiors(&mut self) {
        let ring = &self.zone.ring;
        let yaw = self.zone.yaw.unwrap_or_else(|| {
            let longest = ring
                .iter()
                .zip(ring.iter().cycle().skip(1))
                .map(|(&a, &b)| b - a)
                .max_by(|a, b| a.dot(*a).total_cmp(&b.dot(*b)))
                .unwrap();
            let yaw = longest.yaw();
            yaw - (yaw / FRAC_PI_2).round() * FRAC_PI_2
        });
        let axis = Point::direction(angle(yaw));
        let along = axis.side();
        let bounds = Bounds::of(ring.iter().map(|p| Point::new(p.dot(along), p.dot(axis))));
        self.parcel(bounds, axis, self.seed);
    }

    // Alternate the direction of short groups instead of running one set of
    // parallel alleys through a whole district. Unbalanced splits stagger the
    // joins, while both directions respect the same underlying street axes.
    fn parcel(&mut self, mut bounds: Bounds, mut axis: Point, key: u32) {
        let size = bounds.high - bounds.low;
        if size.x.max(size.z) > 58.0 + 34.0 * unit(key ^ 752) {
            let (mut a, mut b) = (bounds, bounds);
            let t = 0.38 + 0.24 * unit(key ^ 69);
            if size.x > size.z {
                a.high.x = bounds.low.x + size.x * t;
                b.low.x = a.high.x + 0.8;
            } else {
                a.high.z = bounds.low.z + size.z * t;
                b.low.z = a.high.z + 0.8;
            }
            self.parcel(a, axis, hash(key ^ 253));
            self.parcel(b, axis, hash(key ^ 6969));
            return;
        }
        if (unit(key ^ 441) < 0.46 || size.z < 6.75) && size.x >= 6.75 {
            axis = axis.side();
            bounds = Bounds {
                low: Point::new(-bounds.high.z, bounds.low.x),
                high: Point::new(-bounds.low.z, bounds.high.x),
            };
        }
        let along = axis.side();
        let mut z = bounds.low.z;
        let mut band = 0;
        let p = self.pattern;
        while z + 6.75 <= bounds.high.z {
            let seed = hash(key ^ band);
            let gap = if band % 2 == 0 {
                0.0
            } else {
                0.7 + 1.4 * unit(seed ^ 3)
            };
            let step = span(
                p.depth * (0.95 + 0.31 * unit(seed ^ 7)) + p.gap + gap,
                bounds.high.z - z,
                6.8,
            );
            let sign = if band % 2 == 0 { 1.0 } else { -1.0 };
            self.row(Row {
                origin: along * bounds.low.x + axis * (z + (step + gap) * 0.5),
                along,
                facing: axis * sign,
                length: bounds.high.x - bounds.low.x,
                depth: step - gap,
                street: false,
                seed,
            });
            band += 1;
            z += step;
        }
    }
}

pub fn fill(zones: Vec<Zone>, lines: &[Line], mut index: Index) -> Vec<f64> {
    let mut result = Vec::new();
    for zone in zones {
        if zone.density <= 0.0 {
            continue;
        }
        let bounds = Bounds::of(zone.ring.iter().copied());
        let mut block = Block {
            zone: &zone,
            pattern: Pattern::for_use(zone.land),
            seed: hash(location(bounds.low) ^ hash(location(bounds.high))),
            index: &mut index,
            result: &mut result,
        };
        for &line in lines {
            if line.bounds().expand(26.0).meets(bounds) {
                block.frontage(line);
            }
        }
        block.interiors();
    }
    result
}
