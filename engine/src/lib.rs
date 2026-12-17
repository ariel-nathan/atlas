//! Deterministic metre-scale pedestrian simulation for native and wasm32.
//! Street plans are prepared once. The clock can then move in either
//! direction without replaying skipped frames or rebuilding the network.

mod graph;
mod resident;
mod schedule;
#[cfg(target_arch = "wasm32")]
mod wasm;

use graph::Tree;
use resident::Resident;

pub const SEED: u32 = 0x4154_4c53;
pub const MAX_RESIDENTS: usize = 32_768;
pub const MAX_SEGMENTS: usize = 1_000_000;
pub const PERIOD: f64 = 31.0 * 86_400.0;

/// A stable zero-based resident id indexes a pose directly.
/// East and south metres, yaw in radians east of south, m/s and activity.
pub type Pose = [f32; 5];

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Error {
    NoStreets,
    StreetLimit,
    PopulationLimit,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
pub enum Surface {
    Foot = 0,
    Steps = 1,
    Street = 2,
}

#[derive(Clone, Copy, Debug)]
pub struct Segment {
    pub a: [f32; 2],
    pub b: [f32; 2],
    pub width: f32,
    pub surface: Surface,
}

impl Segment {
    /// The JS adapter supplies only public walkable segments.
    pub fn unpack([x, z, u, v, width, surface]: [f32; 6]) -> Option<Self> {
        let surface = match surface {
            0.0 => Surface::Foot,
            1.0 => Surface::Steps,
            2.0 => Surface::Street,
            _ => return None,
        };
        Some(Self {
            a: [x, z],
            b: [u, v],
            width,
            surface,
        })
    }
}

fn mix(mut n: u32) -> u32 {
    n ^= n >> 16;
    n = n.wrapping_mul(0x7feb_352d);
    n ^= n >> 15;
    n = n.wrapping_mul(0x846c_a68b);
    n ^ (n >> 16)
}

/// A 24-bit fraction in [0,1), identical on both targets.
fn unit(n: u32) -> f32 {
    (n >> 8) as f32 * (1.0 / 16_777_216.0)
}

pub struct Engine {
    seed: u32,
    trees: Vec<Tree>,
    people: Vec<Resident>,
    poses: Vec<Pose>,
    seconds: f64,
    compensation: f64,
}

impl Engine {
    pub fn new(
        segments: impl IntoIterator<Item = Segment>,
        count: usize,
        seed: u32,
    ) -> Result<Self, Error> {
        if count > MAX_RESIDENTS {
            return Err(Error::PopulationLimit);
        }
        let trees = if count == 0 {
            Vec::new()
        } else {
            graph::compile(segments, seed)?
        };
        let people = (0..count)
            .map(|id| Resident::new(seed, id as u32, &trees))
            .collect();
        let mut engine = Self {
            seed,
            trees,
            people,
            poses: vec![[0.0; 5]; count],
            seconds: 0.0,
            compensation: 0.0,
        };
        engine.sample();
        Ok(engine)
    }

    fn sample(&mut self) {
        // Only the sample is quantized. Fractional frames accumulate at
        // double precision, including at the far end of the month.
        let t = (self.seconds * 1e6).round() * 1e-6;
        let t = if t >= PERIOD { 0.0 } else { t };
        for (id, (resident, pose)) in self.people.iter_mut().zip(&mut self.poses).enumerate() {
            *pose = resident.sample(&self.trees, self.seed, id as u32, t);
        }
    }

    pub fn agents(&self) -> &[Pose] {
        &self.poses
    }

    pub fn seek(&mut self, seconds: f64) {
        if !seconds.is_finite() {
            return;
        }
        self.seconds = seconds.rem_euclid(PERIOD);
        self.compensation = 0.0;
        self.sample();
    }

    pub fn step(&mut self, seconds: f64) {
        if !seconds.is_finite() || seconds == 0.0 {
            return;
        }
        // Compensated accumulation keeps many small steps aligned to seek.
        let delta = seconds - self.compensation;
        let next = self.seconds + delta;
        self.compensation = (next - self.seconds) - delta;
        self.seconds = next.rem_euclid(PERIOD);
        self.sample();
    }
}
