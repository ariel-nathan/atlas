//! Broad phase shared by authored obstacles and packed plots.
use crate::geometry::{Bounds, Point, Rect};
use std::collections::HashMap;

#[derive(Clone, Copy)]
pub struct Line {
    pub a: Point,
    pub b: Point,
    pub radius: f64,
}

impl Line {
    pub fn bounds(self) -> Bounds {
        Bounds::of([self.a, self.b].into_iter()).expand(self.radius)
    }
}

pub enum Obstacle {
    Polygon(Vec<Point>),
    Disk(Point, f64),
    Corridor(Line, Rect),
    Plot(Rect),
}

impl Obstacle {
    pub fn corridor(line: Line) -> Self {
        let d = line.b - line.a;
        let length = d.length();
        if length < 1e-6 {
            return Self::Disk(line.a, line.radius);
        }
        Self::Corridor(
            line,
            Rect {
                center: (line.a + line.b) * 0.5,
                forward: d * (1.0 / length),
                half: Point::new(line.radius, length * 0.5),
            },
        )
    }

    fn bounds(&self) -> Bounds {
        match self {
            Self::Polygon(ring) => Bounds::of(ring.iter().copied()),
            Self::Disk(p, r) => Bounds { low: *p, high: *p }.expand(*r),
            Self::Corridor(line, _) => line.bounds(),
            Self::Plot(plot) => plot.bounds(),
        }
    }

    fn meets(&self, plot: Rect) -> bool {
        match self {
            Self::Polygon(ring) => !plot.fits_ring(ring, false),
            Self::Disk(p, radius) => plot.meets_disk(*p, *radius),
            // The central strip and both end caps form the full swept line.
            Self::Corridor(line, strip) => {
                plot.meets(*strip)
                    || plot.meets_disk(line.a, line.radius)
                    || plot.meets_disk(line.b, line.radius)
            }
            Self::Plot(other) => plot.meets(*other),
        }
    }
}

type Key = (i32, i32);

fn cell(p: Point) -> Key {
    ((p.x / 32.0).floor() as i32, (p.z / 32.0).floor() as i32)
}

#[derive(Default)]
pub struct Index {
    items: Vec<(Bounds, Obstacle)>,
    cells: HashMap<Key, Vec<usize>>,
    large: Vec<usize>,
}

impl Index {
    pub fn add(&mut self, item: Obstacle) {
        let bounds = item.bounds();
        let id = self.items.len();
        self.items.push((bounds, item));
        let (x0, z0) = cell(bounds.low);
        let (x1, z1) = cell(bounds.high);
        // Do not allocate thousands of empty bins for a long diagonal route.
        if (x1 - x0 + 1) * (z1 - z0 + 1) > 256 {
            self.large.push(id);
            return;
        }
        for z in z0..=z1 {
            for x in x0..=x1 {
                self.cells.entry((x, z)).or_default().push(id);
            }
        }
    }

    pub fn permits(&self, plot: Rect) -> bool {
        let query = plot.bounds();
        let clear = |&id: &usize| {
            let (bounds, item) = &self.items[id];
            !bounds.meets(query) || !item.meets(plot)
        };
        let (x0, z0) = cell(query.low);
        let (x1, z1) = cell(query.high);
        for z in z0..=z1 {
            for x in x0..=x1 {
                if let Some(list) = self.cells.get(&(x, z))
                    && !list.iter().all(clear)
                {
                    return false;
                }
            }
        }
        self.large.iter().all(clear)
    }
}
