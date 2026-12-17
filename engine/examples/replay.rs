//! Native half of the byte-for-byte check in tools/build-engine.mjs.
//! Input is a little-endian header (population, segment count), packed
//! f32 street segments and f64 sample times. Output is a stream of poses.
use atlas::{Engine, SEED, Segment};
use std::io::{self, Read, Write};

fn main() -> io::Result<()> {
    let mut input = Vec::new();
    io::stdin().read_to_end(&mut input)?;
    let count = u32::from_le_bytes(input[..4].try_into().unwrap());
    let segments = u32::from_le_bytes(input[4..8].try_into().unwrap());
    let (streets, times) = input[8..].split_at(segments as usize * 24);
    let roads = streets.as_chunks::<24>().0.iter().filter_map(|segment| {
        Segment::unpack(std::array::from_fn(|i| {
            f32::from_le_bytes(segment[4 * i..][..4].try_into().unwrap())
        }))
    });
    let mut engine = Engine::new(roads, count as usize, SEED).unwrap();
    let mut out = io::BufWriter::new(io::stdout().lock());
    for time in times.as_chunks::<8>().0 {
        engine.seek(f64::from_le_bytes(*time));
        for value in engine.agents().iter().flatten() {
            out.write_all(&value.to_le_bytes())?;
        }
    }
    out.flush()
}
