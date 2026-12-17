//! Tangent metres, east and south. Every test uses the complete rotated envelope.
use std::ops::{Add, Mul, Sub};

#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct Point {
    pub x: f64,
    pub z: f64,
}

impl Point {
    pub fn new(x: f64, z: f64) -> Self {
        Self { x, z }
    }

    pub fn dot(self, b: Self) -> f64 {
        self.x * b.x + self.z * b.z
    }

    pub fn side(self) -> Self {
        Self::new(self.z, -self.x)
    }

    pub fn length(self) -> f64 {
        self.dot(self).sqrt()
    }

    pub fn yaw(self) -> f64 {
        self.x.atan2(self.z)
    }

    pub fn direction(yaw: f64) -> Self {
        // Round away libm's last-bit variation across native and wasm targets.
        let (s, c) = yaw.sin_cos();
        Self::new(round(s, 1e11), round(c, 1e11))
    }

    fn abs(self) -> Self {
        Self::new(self.x.abs(), self.z.abs())
    }
}

impl Add for Point {
    type Output = Point;
    fn add(self, b: Self) -> Point {
        Self::new(self.x + b.x, self.z + b.z)
    }
}

impl Sub for Point {
    type Output = Point;
    fn sub(self, b: Self) -> Point {
        Self::new(self.x - b.x, self.z - b.z)
    }
}

impl Mul<f64> for Point {
    type Output = Point;
    fn mul(self, a: f64) -> Point {
        Self::new(self.x * a, self.z * a)
    }
}

pub fn round(n: f64, scale: f64) -> f64 {
    (n * scale).round() / scale
}

#[derive(Clone, Copy, Debug)]
pub struct Bounds {
    pub low: Point,
    pub high: Point,
}

impl Bounds {
    pub fn of(points: impl Iterator<Item = Point>) -> Self {
        let mut low = Point::new(f64::INFINITY, f64::INFINITY);
        let mut high = low * -1.0;
        for p in points {
            low.x = low.x.min(p.x);
            low.z = low.z.min(p.z);
            high.x = high.x.max(p.x);
            high.z = high.z.max(p.z);
        }
        Self { low, high }
    }

    pub fn expand(self, amount: f64) -> Self {
        let delta = Point::new(amount, amount);
        Self {
            low: self.low - delta,
            high: self.high + delta,
        }
    }

    pub fn meets(self, b: Self) -> bool {
        self.low.x <= b.high.x
            && b.low.x <= self.high.x
            && self.low.z <= b.high.z
            && b.low.z <= self.high.z
    }
}

#[derive(Clone, Copy, Debug)]
pub struct Rect {
    pub center: Point,
    pub forward: Point,
    pub half: Point,
}

impl Rect {
    pub fn bounds(self) -> Bounds {
        let delta = self.forward.side().abs() * self.half.x + self.forward.abs() * self.half.z;
        Bounds {
            low: self.center - delta,
            high: self.center + delta,
        }
    }

    fn local(self, p: Point) -> Point {
        let d = p - self.center;
        Point::new(d.dot(self.forward.side()), d.dot(self.forward))
    }

    pub fn meets_disk(self, center: Point, radius: f64) -> bool {
        let d = self.local(center).abs() - self.half;
        d.x.max(0.0).powi(2) + d.z.max(0.0).powi(2) <= radius * radius
    }

    // Separating axis test on both pairs of face normals, including contact.
    pub fn meets(self, b: Self) -> bool {
        let cos = self.forward.dot(b.forward).abs();
        let sin = self.forward.dot(b.forward.side()).abs();
        let separated = |a: Self, b: Self| {
            let delta = a.local(b.center).abs();
            delta.x > a.half.x + b.half.x * cos + b.half.z * sin
                || delta.z > a.half.z + b.half.z * cos + b.half.x * sin
        };
        !separated(self, b) && !separated(b, self)
    }

    fn crosses_edge(self, a: Point, b: Point) -> bool {
        let mid = (a + b) * 0.5;
        let span = (a - b) * 0.5;
        mid.x.abs() <= self.half.x + span.x.abs()
            && mid.z.abs() <= self.half.z + span.z.abs()
            && mid.dot(span.side()).abs() <= self.half.dot(span.side().abs())
    }

    /// A center ray suffices only after checking every boundary edge. This catches
    /// both a slit between corners and an entire small exclusion under a roof.
    pub fn fits_ring(self, ring: &[Point], want_inside: bool) -> bool {
        let mut inside = false;
        let mut a = self.local(ring[ring.len() - 1]);
        for &point in ring {
            let b = self.local(point);
            if self.crosses_edge(a, b) {
                return false;
            }
            if (a.z > 0.0) != (b.z > 0.0) && a.x + (b.x - a.x) * (-a.z / (b.z - a.z)) > 0.0 {
                inside = !inside;
            }
            a = b;
        }
        inside == want_inside
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn square() -> Rect {
        Rect {
            center: Point::default(),
            forward: Point::direction(0.0),
            half: Point::new(5.0, 5.0),
        }
    }

    #[test]
    fn concavity_and_small_hole() {
        let p = Point::new;
        let boundary = [
            p(-9., -9.),
            p(9., -9.),
            p(9., 9.),
            p(4., 9.),
            p(4., 1.),
            p(3., 1.),
            p(3., 9.),
            p(-9., 9.),
        ];
        assert!(!square().fits_ring(&boundary, true));
        assert!(!square().fits_ring(&[p(1., 1.), p(1., 2.), p(2., 2.)], false));
        assert!(square().fits_ring(&[p(6., 1.), p(6., 2.), p(7., 2.)], false));
    }

    #[test]
    fn rotated_contact_and_round_corners() {
        let p = Point::new;
        let mut b = Rect {
            forward: Point::direction(std::f64::consts::FRAC_PI_4),
            ..square()
        };
        b.center = p(10., 10.);
        assert!(!square().meets(b));
        b.center = p(10., 2.);
        assert!(square().meets(b));
        assert!(square().meets_disk(p(8., 9.), 5.));
        assert!(!square().meets_disk(p(9., 9.), 5.));
    }
}
