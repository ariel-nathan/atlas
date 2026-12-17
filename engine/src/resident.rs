use crate::graph::{Point, Stop, Tree, Trip};
use crate::{Pose, mix, schedule, unit};
use std::f32::consts::{FRAC_PI_2, FRAC_PI_4, PI, TAU};

pub(crate) struct Resident {
    tree: usize,
    lane: f32,
    pace: f32,
    variant: u32,
    places: [Stop; 5],
    visit: Visit,
}

#[derive(Default)]
struct Visit {
    start: u32,
    end: u32,
    trip: Trip,
    from_yaw: f32,
    idle: Pose,
    excursion: Trip,
    period: f32,
    departure: f32,
}

impl Resident {
    pub fn new(seed: u32, id: u32, trees: &[Tree]) -> Self {
        let household = mix(seed ^ schedule::routine(seed, id, 0).household);
        let index = household as usize % trees.len();
        let tree = &trees[index];
        let variant = mix(seed.wrapping_add(id));
        let choose = |key, low, span| tree.stop(low + span * unit(mix(key)), key);
        let places = [
            choose(household, 0.025, 0.095),
            choose(mix(variant ^ 1), 0.62, 0.34),
            choose(mix(variant ^ 2), 0.2, 0.35),
            choose(mix(variant ^ 3), 0.35, 0.55),
            choose(mix(variant ^ 4), 0.15, 0.61),
        ];
        let side = if variant & 1 == 0 { 1.0 } else { -1.0 };
        let lane = side * (0.72 + 0.28 * unit(mix(variant ^ 5)));
        let pace = 1.03 + 0.56 * unit(mix(variant ^ 6));
        Self {
            tree: index,
            lane,
            pace,
            variant,
            places,
            visit: Visit::default(),
        }
    }

    fn facing(&self, destination: usize) -> f32 {
        TAU * unit(mix(self.variant ^ 0xabcd ^ destination as u32)) - PI
    }

    fn change_visit(&mut self, tree: &Tree, seed: u32, id: u32, second: u32) {
        let event = schedule::routine(seed, id, second);
        let previous = if event.started == 0 {
            0
        } else {
            schedule::routine(seed, id, event.started - 1).destination as usize
        };
        let destination = event.destination as usize;
        let place = self.places[destination];
        let trip = tree.trip(self.places[previous], place);
        let pos = tree.at_stop(place, self.lane);
        let activity = event.activity as u8;
        let idle = [pos.0, pos.1, self.facing(destination), 0.0, activity as f32];

        // A worker may make a delivery, a shopper may browse, and visitors
        // may stroll. Each outing returns before the next appointment.
        let (range, rest) = match activity {
            _ if destination == 0 => (0.0, 0.0),
            2 | 9 if !self.variant.is_multiple_of(3) => (135.0, 600.0),
            4 | 6 | 8 => (185.0, 130.0),
            5 => (75.0, 420.0),
            _ => (0.0, 0.0),
        };
        let jitter = unit(mix(self.variant ^ event.started));
        let mut excursion = tree.trip(place, self.places[if destination == 2 { 3 } else { 2 }]);
        let distance = excursion.length.min(range * (0.4 + jitter * 0.6));
        let available = (event.until - event.started) as f32 - duration(trip.length, self.pace);
        let walking = 2.0 * duration(distance, self.pace) + 20.0;
        let laps = (available / (walking + rest * (0.65 + jitter))).floor();
        let period = if distance > 1.0 && laps >= 1.0 {
            available / laps
        } else {
            0.0
        };
        let departure = (period - walking) * (0.15 + 0.7 * jitter);
        excursion.length = distance;
        self.visit = Visit {
            start: event.started,
            end: event.until,
            trip,
            from_yaw: self.facing(previous),
            idle,
            excursion,
            period,
            departure,
        };
    }

    pub fn sample(&mut self, trees: &[Tree], seed: u32, id: u32, t: f64) -> Pose {
        let tree = &trees[self.tree];
        let second = t as u32;
        if second < self.visit.start || second >= self.visit.end {
            self.change_visit(tree, seed, id, second);
        }
        let visit = &self.visit;
        let elapsed = t - visit.start as f64;
        let transit = duration(visit.trip.length, self.pace);
        if elapsed < transit as f64 {
            return self.walk(
                tree,
                &visit.trip,
                elapsed as f32,
                false,
                visit.from_yaw,
                visit.idle[2],
            );
        }
        if visit.period > 0.0 {
            let phase = ((elapsed - transit as f64) % visit.period as f64) as f32 - visit.departure;
            let turn = duration(visit.excursion.length, self.pace);
            let yaw = self.facing(5);
            if phase >= 0.0 && phase < turn {
                return self.walk(tree, &visit.excursion, phase, false, visit.idle[2], yaw);
            }
            if phase >= turn && phase < turn + 20.0 {
                let p = visit
                    .excursion
                    .position(tree, self.lane, visit.excursion.length);
                return [p.0, p.1, yaw, 0.0, visit.idle[4]];
            }
            if phase >= turn + 20.0 && phase < 2.0 * turn + 20.0 {
                return self.walk(
                    tree,
                    &visit.excursion,
                    phase - turn - 20.0,
                    true,
                    yaw,
                    visit.idle[2],
                );
            }
        }
        visit.idle
    }

    fn walk(
        &self,
        tree: &Tree,
        path: &Trip,
        t: f32,
        returning: bool,
        start: f32,
        end: f32,
    ) -> Pose {
        let distance = path.length;
        let accel = (distance / self.pace).min(0.8);
        let left = duration(distance, self.pace) - t;
        let progress = if t < accel {
            self.pace * t * t / (2.0 * accel)
        } else if left < accel {
            distance - self.pace * left * left / (2.0 * accel)
        } else {
            self.pace * (t - accel * 0.5)
        }
        .clamp(0.0, distance);
        let d = if returning {
            distance - progress
        } else {
            progress
        };
        let sample = |s| path.position(tree, self.lane, s);
        // A short symmetric filter rounds corners and anticipates the
        // heading without moving the endpoints of the trip.
        let before = (d - 0.42).max(0.0);
        let after = (d + 0.42).min(distance);
        let a = sample(before);
        let b = sample(after);
        let centre = sample(d);
        let tangent = if returning { a.minus(b) } else { b.minus(a) };
        let chord = a.lerp(b, (d - before) / (after - before));
        let pos = centre.lerp(chord, 0.5);
        let ramp = (t.min(left) / accel).clamp(0.0, 1.0);
        let speed = self.pace * ramp * tangent.length() / (after - before);
        let heading = angle(tangent);
        let yaw = if ramp < 1.0 {
            let idle = if t < left { start } else { end };
            let delta = (heading - idle + PI).rem_euclid(TAU) - PI;
            (idle + delta * ramp + PI).rem_euclid(TAU) - PI
        } else {
            heading
        };
        [pos.0, pos.1, yaw, speed, self.visit.idle[4]]
    }
}

fn duration(length: f32, pace: f32) -> f32 {
    let travel = length / pace;
    travel + travel.min(0.8)
}

// The standard library uses different atan2 implementations on native and
// wasm. Reduce to |x| <= tan(pi/8), then use the same odd series everywhere.
fn angle(Point(x, z): Point) -> f32 {
    let (east, south) = (x.abs(), z.abs());
    let large = east.max(south);
    if large == 0.0 {
        return 0.0;
    }
    let t = east.min(south) / large;
    let (offset, u) = if t > 0.414_213_57 {
        (FRAC_PI_4, (t - 1.0) / (t + 1.0))
    } else {
        (0.0, t)
    };
    let u2 = u * u;
    let mut a = 1.0 / 15.0;
    for divisor in [13.0, 11.0, 9.0, 7.0, 5.0, 3.0, 1.0] {
        a = 1.0 / divisor - u2 * a;
    }
    a = offset + u * a;
    if east > south {
        a = FRAC_PI_2 - a;
    }
    if z < 0.0 {
        a = PI - a;
    }
    if x < 0.0 { -a } else { a }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn yaw_matches_radians_east_of_south() {
        for x in -50..=50 {
            for z in -50..=50 {
                let p = Point(x as f32, z as f32);
                assert!((angle(p) - p.0.atan2(p.1)).abs() < 0.000_001);
            }
        }
    }
}
