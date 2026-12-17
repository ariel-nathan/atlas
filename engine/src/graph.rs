//! Compile the supplied street vertices into local shortest-path trees.
//! Nodes shared by mapped ways represent intersections. Two lines crossing
//! between their vertices need not be at the same elevation.
use crate::{Error, Segment, Surface, mix, unit};
use std::cmp::Reverse;
use std::collections::{BTreeMap, BinaryHeap};

const TREE_LIMIT: usize = 768;
const MAX_NODES: usize = 640;
const MAX_COST: f32 = 500.0;

#[derive(Clone, Copy, Default, Debug)]
pub(crate) struct Point(pub f32, pub f32);

impl Point {
    pub fn lerp(self, b: Point, t: f32) -> Self {
        Self(self.0 + (b.0 - self.0) * t, self.1 + (b.1 - self.1) * t)
    }

    pub fn minus(self, b: Point) -> Self {
        Self(self.0 - b.0, self.1 - b.1)
    }

    pub fn plus(self, delta: Point, k: f32) -> Self {
        Self(self.0 + delta.0 * k, self.1 + delta.1 * k)
    }

    pub fn length(self) -> f32 {
        (self.0 * self.0 + self.1 * self.1).sqrt()
    }
}

#[derive(Clone, Copy)]
struct Link {
    to: usize,
    cost: f32,
    margin: f32,
}

struct Vertex {
    point: Point,
    links: Vec<Link>,
}

struct Graph {
    vertices: Vec<Vertex>,
    // Cumulative home weights. Length matters more than map tessellation.
    origins: Vec<(f64, usize)>,
}

impl Graph {
    fn build(segments: impl IntoIterator<Item = Segment>) -> Result<Self, Error> {
        let mut vertices = Vec::<Vertex>::new();
        let mut ids = BTreeMap::new();
        let mut origins = Vec::new();
        let mut weight = 0.0;
        for Segment {
            a,
            b,
            width,
            surface,
        } in segments
        {
            if !a.iter().chain(&b).all(|v| v.abs() <= 100_000.0) || !width.is_finite() {
                continue;
            }
            let (a, b) = (Point(a[0], a[1]), Point(b[0], b[1]));
            let len = b.minus(a).length();
            if len < 0.05 {
                continue;
            }
            let street = surface == Surface::Street;
            let margin = (width * 0.5 - 0.35).clamp(0.0, if street { 4.0 } else { 1.15 });
            let preference = match surface {
                Surface::Foot => 1.5,
                Surface::Steps => 1.0,
                Surface::Street => 0.53,
            };

            // Interior samples of a long edge are private to that edge.
            // Only source vertices may connect otherwise unrelated ways.
            let pieces = (len / 18.0).ceil() as usize;
            let mut prev = 0;
            for k in 0..=pieces {
                let p = if k == pieces {
                    b
                } else {
                    a.lerp(b, k as f32 / pieces as f32)
                };
                let idx = if k == 0 || k == pieces {
                    let key = ((p.0 * 100.0).round() as i32, (p.1 * 100.0).round() as i32);
                    *ids.entry(key).or_insert(vertices.len())
                } else {
                    vertices.len()
                };
                if idx == vertices.len() {
                    if idx >= 500_000 {
                        return Err(Error::StreetLimit);
                    }
                    vertices.push(Vertex {
                        point: p,
                        links: Vec::new(),
                    });
                }
                if k != 0 && prev != idx {
                    let length = vertices[idx].point.minus(vertices[prev].point).length();
                    let cost = if surface == Surface::Steps {
                        length * 1.38
                    } else {
                        length
                    };
                    vertices[prev].links.push(Link {
                        to: idx,
                        cost,
                        margin,
                    });
                    vertices[idx].links.push(Link {
                        to: prev,
                        cost,
                        margin,
                    });
                    let r = vertices[prev].point.lerp(p, 0.5).length();
                    let density = match r {
                        r if r < 600.0 => 1.0,
                        r if r < 900.0 => 0.6,
                        r if r < 1150.0 => 0.12,
                        _ => 0.002,
                    };
                    weight += length as f64 * preference * density;
                    origins.push((weight, prev));
                }
                prev = idx;
            }
        }
        if origins.is_empty() {
            return Err(Error::NoStreets);
        }
        Ok(Self { vertices, origins })
    }

    // Keep opposite lanes separate on through streets. Taper toward the
    // centre at intersections and sharp bends. Each junction has a single
    // position from either direction, even on leaving a cul-de-sac.
    fn right(&self, from: usize, to: usize, margin: f32) -> Point {
        let here = &self.vertices[to];
        if here.links.len() > 2 {
            return Point::default();
        }
        let incoming = here.point.minus(self.vertices[from].point);
        let mut direction = incoming;
        let mut width = margin;
        if let Some(link) = here.links.iter().find(|link| link.to != from) {
            let outgoing = self.vertices[link.to].point.minus(here.point);
            let a = incoming.length();
            let b = outgoing.length();
            if incoming.0 * outgoing.0 + incoming.1 * outgoing.1 < a * b * 0.5 {
                return Point::default();
            }
            direction = incoming.plus(outgoing, a / b);
            width = width.min(link.margin).min(b * 0.25);
        }
        let k = width.min(incoming.length() * 0.25) / direction.length();
        Point(-direction.1 * k, direction.0 * k)
    }

    fn tree(&self, origin: usize, distances: &mut [f32]) -> Tree {
        // Nonnegative f32 costs order identically as bits. Break ties by
        // vertex and parent for consistent native and WebAssembly routes.
        let mut frontier = BinaryHeap::new();
        frontier.push(Reverse((0u32, origin, 0u16, origin, 0u32)));
        let mut touched = vec![origin];
        distances[origin] = 0.0;
        let mut nodes = Vec::<Node>::new();
        while let Some(Reverse((bits, id, parent, from, margin))) = frontier.pop() {
            let cost = f32::from_bits(bits);
            if cost > distances[id] {
                continue;
            }
            let vertex = &self.vertices[id];
            let index = nodes.len() as u16;
            let (depth, right) = if id == origin {
                (0, Point::default())
            } else {
                let source = &nodes[parent as usize];
                (
                    source.depth + 1,
                    self.right(from, id, f32::from_bits(margin)),
                )
            };
            nodes.push(Node {
                point: vertex.point,
                right,
                cost,
                depth,
                parent,
            });
            if nodes.len() >= MAX_NODES {
                break;
            }
            for link in &vertex.links {
                let next = cost + link.cost;
                if next > MAX_COST || next >= distances[link.to] {
                    continue;
                }
                if distances[link.to].is_infinite() {
                    touched.push(link.to);
                }
                distances[link.to] = next;
                frontier.push(Reverse((
                    next.to_bits(),
                    link.to,
                    index,
                    id,
                    link.margin.to_bits(),
                )));
            }
        }
        for id in touched {
            distances[id] = f32::INFINITY;
        }
        Tree {
            nodes: nodes.into_boxed_slice(),
        }
    }
}

pub(crate) fn compile(
    segments: impl IntoIterator<Item = Segment>,
    seed: u32,
) -> Result<Vec<Tree>, Error> {
    let graph = Graph::build(segments)?;
    let mut distances = vec![f32::INFINITY; graph.vertices.len()];
    let n = TREE_LIMIT.min(graph.origins.len());
    let total = graph.origins.last().unwrap().0;
    Ok((0..n)
        .map(|i| {
            let key = total * (i as f64 + unit(mix(seed ^ i as u32)) as f64) / n as f64;
            let origin = graph.origins.partition_point(|&(weight, _)| weight <= key);
            graph.tree(graph.origins[origin].1, &mut distances)
        })
        .collect())
}

struct Node {
    point: Point,
    right: Point,
    cost: f32,
    depth: u16,
    parent: u16,
}

impl Node {
    fn at(&self, lane: f32) -> Point {
        self.point.plus(self.right, lane)
    }
}

#[derive(Clone, Copy, Debug, Default)]
pub(crate) struct Stop {
    node: u16,
    distance: f32,
}

pub(crate) struct Tree {
    nodes: Box<[Node]>,
}

impl Tree {
    fn get(&self, node: u16) -> &Node {
        &self.nodes[node as usize]
    }

    // Fractional stops spread people along frontages instead of stacking
    // every workplace, household or visit on a street intersection.
    pub fn stop(&self, fraction: f32, variant: u32) -> Stop {
        let distance = self.nodes.last().unwrap().cost * fraction;
        let start = self.nodes.partition_point(|n| n.cost < distance).max(1);
        let end = self
            .nodes
            .partition_point(|n| n.cost < distance * 1.12)
            .max(start + 1);
        let node = start + variant as usize % (end - start);
        let parent = self.get(self.nodes[node].parent);
        let cost = self.nodes[node].cost;
        let distance = if node == start {
            distance
        } else {
            parent.cost + (cost - parent.cost) * (0.1 + 0.8 * unit(mix(variant)))
        };
        Stop {
            node: node as u16,
            distance,
        }
    }

    fn position(&self, target: Stop, distance: f32, lane: f32) -> Point {
        let mut node = self.get(target.node);
        while self.get(node.parent).cost > distance {
            node = self.get(node.parent);
        }
        let parent = self.get(node.parent);
        parent.at(lane).lerp(
            node.at(lane),
            (distance - parent.cost) / (node.cost - parent.cost),
        )
    }

    pub fn at_stop(&self, target: Stop, lane: f32) -> Point {
        self.position(target, target.distance, lane)
    }

    pub fn trip(&self, from: Stop, to: Stop) -> Trip {
        let (mut a, mut b) = (from.node, to.node);
        while a != b {
            if self.get(a).depth >= self.get(b).depth {
                a = self.get(a).parent;
            } else {
                b = self.get(b).parent;
            }
        }
        let join = self.get(a).cost.min(from.distance).min(to.distance);
        let turn = from.distance - join;
        Trip {
            from,
            to,
            turn,
            length: turn + (to.distance - join),
        }
    }
}

#[derive(Clone, Copy, Default)]
pub(crate) struct Trip {
    from: Stop,
    to: Stop,
    turn: f32,
    pub length: f32,
}

impl Trip {
    pub fn position(&self, tree: &Tree, lane: f32, progress: f32) -> Point {
        if progress < self.turn {
            tree.position(self.from, (self.from.distance - progress).max(0.0), lane)
        } else {
            tree.position(
                self.to,
                (self.from.distance - self.turn + (progress - self.turn))
                    .clamp(0.0, self.to.distance),
                lane,
            )
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn lane(a: [f32; 2], b: [f32; 2]) -> Segment {
        Segment {
            a,
            b,
            width: 2.0,
            surface: Surface::Foot,
        }
    }

    fn first_tree(segments: &[Segment]) -> Tree {
        let graph = Graph::build(segments.iter().copied()).unwrap();
        graph.tree(0, &mut vec![f32::INFINITY; graph.vertices.len()])
    }

    #[test]
    fn branch_visits_use_the_shared_junction_and_reverse_without_a_jump() {
        let t = first_tree(&[
            lane([0., 0.], [0., 10.]),
            lane([0., 10.], [-10., 10.]),
            lane([0., 10.], [10., 10.]),
        ]);
        let left = Stop {
            node: 2,
            distance: 17.0,
        };
        let right = Stop {
            node: 3,
            distance: 19.0,
        };
        let trip = t.trip(left, right);
        assert_eq!(trip.length, 16.0);
        let junction = trip.position(&t, 0.85, 7.0);
        assert_eq!((junction.0, junction.1), (0.0, 10.0));
        let back = t.trip(right, left);
        for j in 0..=160 {
            let progress = j as f32 / 10.0;
            let a = trip.position(&t, 0.85, progress);
            let b = back.position(&t, 0.85, back.length - progress);
            assert!(a.minus(b).length() < 0.00001);
        }
    }

    #[test]
    fn steps_cost_more_than_a_slightly_longer_level_path() {
        let stairs = Segment {
            surface: Surface::Steps,
            ..lane([0., 0.], [10., 0.])
        };
        let t = first_tree(&[stairs, lane([0., 0.], [5., 3.]), lane([5., 3.], [10., 0.])]);
        assert_eq!(t.nodes.len(), 3);
        assert_eq!(t.nodes[2].depth, 2);
        assert!(t.nodes[2].cost < 12.0);
        assert!((first_tree(&[stairs]).nodes[1].cost - 13.8).abs() < 0.00001);
    }

    #[test]
    fn crossing_between_vertices_does_not_invent_a_grade_connection() {
        let t = first_tree(&[lane([0., -18.], [0., 18.]), lane([-18., 0.], [18., 0.])]);
        assert!(t.nodes.iter().all(|n| n.point.0 == 0.0));
        let t = first_tree(&[
            lane([0., -18.], [0., 0.]),
            lane([0., 0.], [0., 18.]),
            lane([0., 0.], [18., 0.]),
        ]);
        assert!(t.nodes.iter().any(|n| n.point.0 == 18.0));
    }

    #[test]
    fn stops_in_one_link_take_the_direct_distance() {
        let t = first_tree(&[lane([0., 0.], [0., 12.])]);
        let a = t.stop(0.25, 1);
        let b = t.stop(0.75, 2);
        for trip in [t.trip(a, b), t.trip(b, a)] {
            assert_eq!(trip.length, 6.0);
            assert_eq!(trip.position(&t, 0.0, 3.0).1, 6.0);
        }
        assert_eq!(t.trip(a, a).length, 0.0);
    }
}
