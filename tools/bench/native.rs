mod walk;

use std::hint::black_box;
use std::io::{self, BufReader, BufWriter, Read, Write};
use std::time::Instant;

// Measure the worker process itself, before serializing the final state.
#[cfg(windows)]
fn peak_bytes() -> Option<usize> {
    use std::ffi::c_void;

    #[repr(C)]
    #[derive(Default)]
    struct ProcessMemoryCounters {
        size: u32,
        page_faults: u32,
        peak_working_set: usize,
        other_counters: [usize; 7],
    }

    #[link(name = "kernel32")]
    extern "system" {
        fn GetCurrentProcess() -> *mut c_void;
        fn K32GetProcessMemoryInfo(
            process: *mut c_void,
            counters: *mut ProcessMemoryCounters,
            size: u32,
        ) -> i32;
    }

    let mut counters = ProcessMemoryCounters::default();
    let size = std::mem::size_of_val(&counters) as u32;
    // SAFETY: kernel32 gets a live pseudo-handle and a writable repr(C) buffer
    // with the layout and byte size of PROCESS_MEMORY_COUNTERS.
    let ok = unsafe { K32GetProcessMemoryInfo(GetCurrentProcess(), &mut counters, size) };
    (ok != 0).then_some(counters.peak_working_set)
}

#[cfg(target_os = "linux")]
fn peak_bytes() -> Option<usize> {
    let status = std::fs::read_to_string("/proc/self/status").ok()?;
    let line = status.lines().find(|line| line.starts_with("VmHWM:"))?;
    Some(line.split_whitespace().nth(1)?.parse::<usize>().ok()? * 1024)
}

#[cfg(not(any(windows, target_os = "linux")))]
fn peak_bytes() -> Option<usize> {
    None
}

fn main() -> io::Result<()> {
    let mut args = std::env::args().skip(1);
    let mut number = || args.next().unwrap().parse::<usize>().unwrap();
    let (count, ticks, warmup, samples) = (number(), number(), number(), number());
    assert!((1..=100_000).contains(&count));
    let mut input = vec![0u32; count * walk::STRIDE + walk::CELLS];
    let mut reader = BufReader::new(io::stdin().lock());
    for word in &mut input {
        let mut bytes = [0u8; 4];
        reader.read_exact(&mut bytes)?;
        *word = u32::from_le_bytes(bytes);
    }

    let mut state = input.clone();
    let mut expected = input.clone();
    let mut elapsed = Vec::with_capacity(samples);
    for run in 0..warmup + samples {
        state.copy_from_slice(&input);
        let start = Instant::now();
        walk::advance(black_box(&mut state), ticks as u32);
        black_box(&state);
        let nanos = start.elapsed().as_nanos();
        if run >= warmup {
            elapsed.push(nanos);
        }
        if run == 0 {
            expected.copy_from_slice(&state);
        } else {
            assert!(state == expected, "Native state changed on run {run}");
        }
    }
    let peak = peak_bytes().map_or("null".into(), |n| n.to_string());
    let working = state.capacity() * std::mem::size_of::<u32>();
    eprintln!("{{\"samplesNs\":{elapsed:?},\"workingBytes\":{working},\"peakRssBytes\":{peak}}}");
    let mut writer = BufWriter::new(io::stdout().lock());
    for word in state {
        writer.write_all(&word.to_le_bytes())?;
    }
    writer.flush()
}
