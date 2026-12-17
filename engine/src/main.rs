//! Native replay without a browser, graphics adapter or external dependencies.
use std::io::{self, Read, Write};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    match std::env::args().nth(1).as_deref() {
        Some("--sample") => {
            let result = geography::plan(geography::SAMPLE)?;
            println!(
                "{} footprints, first record {:?}",
                result.len() / 8,
                &result[..8]
            );
        }
        Some("--replay") => {
            let mut bytes = Vec::new();
            io::stdin().read_to_end(&mut bytes)?;
            let (chunks, remainder) = bytes.as_chunks::<8>();
            if !remainder.is_empty() {
                return Err("expected doubles".into());
            }
            let words: Vec<_> = chunks.iter().copied().map(f64::from_le_bytes).collect();
            let mut out = io::BufWriter::new(io::stdout().lock());
            for word in geography::plan(&words)? {
                out.write_all(&word.to_le_bytes())?;
            }
            out.flush()?;
        }
        _ => return Err("usage: atlas-geography --sample | --replay".into()),
    }
    Ok(())
}
