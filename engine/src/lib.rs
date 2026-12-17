//! Standalone historical infill. The versioned replay stream is shared by
//! native applications, the command-line tool and a zero-import wasm module.
mod geometry;
mod index;
mod pack;

use geometry::Point;
use index::{Index, Line, Obstacle};
use pack::{Use, Zone};

type Result<T> = std::result::Result<T, &'static str>;

/// Synthetic 160 by 140 m dense block, a street and a circular court.
pub const SAMPLE: &[f64] = &[
    1., // version
    1., 0.9, 0., 2., 4., -80., -70., 80., -70., 80., 70., -80., 70., // zone
    8., 4., 2., -90., 0., 90., 0., // street
    7., 0., 0., 10., // landmark clearance
];

struct Reader<'a>(&'a [f64]);

impl Reader<'_> {
    fn number(&mut self, min: f64, max: f64) -> Result<f64> {
        let (&n, rest) = self.0.split_first().ok_or("truncated record")?;
        self.0 = rest;
        if min <= n && n <= max {
            Ok(n)
        } else {
            Err("number outside supported range")
        }
    }

    fn integer(&mut self, min: usize, max: usize) -> Result<usize> {
        let n = self.number(min as f64, max as f64)?;
        if n.fract() == 0.0 {
            Ok(n as usize)
        } else {
            Err("expected integer")
        }
    }

    fn point(&mut self) -> Result<Point> {
        Ok(Point::new(
            self.number(-32000., 32000.)?,
            self.number(-32000., 32000.)?,
        ))
    }

    fn path(&mut self, min: usize) -> Result<Vec<Point>> {
        let n = self.integer(min, self.0.len() / 2)?;
        (0..n).map(|_| self.point()).collect()
    }
}

/// Process a v1 scene. Every returned row is eight doubles in the order
/// x, z, yaw, width, depth, storeys, seed, land use. See docs/spatial.md.
pub fn plan(words: &[f64]) -> Result<Vec<f64>> {
    let mut reader = Reader(words);
    if reader.0.first() != Some(&1.) {
        return Err("expected v1 scene");
    }
    reader.0 = &reader.0[1..];
    let mut index = Index::default();
    let mut lines = Vec::new();
    let mut zones = Vec::new();
    while !reader.0.is_empty() {
        let tag = reader.integer(1, 9)?;
        match tag {
            1..=5 => {
                let land = [
                    Use::Dense,
                    Use::Residential,
                    Use::Suburb,
                    Use::Village,
                    Use::Ruin,
                ][tag - 1];
                let density = reader.number(0., 1.)?;
                let yaw = reader.number(-1000., 1000.)?;
                let floors = reader.number(0., 200.)?;
                zones.push(Zone {
                    ring: reader.path(3)?,
                    land,
                    density,
                    yaw: (yaw != -1000.).then_some(yaw),
                    floors,
                });
            }
            6 => index.add(Obstacle::Polygon(reader.path(3)?)),
            7 => index.add(Obstacle::Disk(reader.point()?, reader.number(0., 32000.)?)),
            8 | 9 => {
                let radius = 0.5 * reader.number(0., 32000.)?;
                for pair in reader.path(0)?.windows(2) {
                    let line = Line {
                        a: pair[0],
                        b: pair[1],
                        radius,
                    };
                    index.add(Obstacle::corridor(line));
                    if tag == 8 {
                        lines.push(line)
                    }
                }
            }
            _ => unreachable!(),
        }
    }
    Ok(pack::fill(zones, &lines, index))
}

#[cfg(target_arch = "wasm32")]
mod wasm {
    use std::cell::RefCell;

    // One owned buffer per instance. JS borrows the view only between calls.
    thread_local! {static BUFFER: RefCell<Vec<f64>> = const {RefCell::new(Vec::new())};}

    #[unsafe(no_mangle)]
    pub extern "C" fn geo_prepare(words: u32) -> *mut f64 {
        BUFFER.with_borrow_mut(|buffer| {
            buffer.resize(words as usize, 0.);
            buffer.as_mut_ptr()
        })
    }

    #[unsafe(no_mangle)]
    pub extern "C" fn geo_plan() -> i32 {
        BUFFER.with_borrow_mut(|buffer| match super::plan(buffer) {
            Ok(result) => {
                *buffer = result;
                buffer.len() as i32
            }
            Err(_) => -1,
        })
    }

    #[unsafe(no_mangle)]
    pub extern "C" fn geo_output() -> *const f64 {
        BUFFER.with_borrow(|buffer| buffer.as_ptr())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn replay_rejects_bad_records() {
        assert!(plan(&[]).is_err());
        assert!(plan(&[2.]).is_err());
        assert!(plan(&[1., 6., 3., 2., 1.]).is_err());
        assert!(plan(&[1., 7., f64::NAN, 0., 0.]).is_err());
        assert!(plan(&[1., 6., 1.5]).is_err());
        assert!(plan(&[1., 9., -1., 0.]).is_err());
        assert!(plan(&[1., 8., 1., 0.]).unwrap().is_empty());
    }

    #[test]
    fn native_replay_is_stable() {
        let a = plan(SAMPLE).unwrap();
        assert_eq!(a.len(), 109 * 8);
        assert_eq!(
            &a[..8],
            &[
                -75.70647, -9.49395, 0., 6.44074, 13.24088, 2., 629008967., 1.
            ]
        );
        assert_eq!(a, plan(SAMPLE).unwrap());
        assert!(
            a.as_chunks::<8>()
                .0
                .iter()
                .all(|lot| lot[4] >= 6. && lot[7] == 1.)
        );
    }
}
