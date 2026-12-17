//! Byte offsets refer to this module's own WebAssembly.Memory.
//! Each browser engine has a fresh instance and no imported functions.
use crate::{Engine, Error, MAX_SEGMENTS, Segment};
use std::cell::RefCell;

thread_local! {
    static STREETS: RefCell<Vec<[f32; 6]>> = const { RefCell::new(Vec::new()) };
    static ENGINE: RefCell<Option<Engine>> = const { RefCell::new(None) };
}

#[unsafe(no_mangle)]
pub extern "C" fn atlas_reserve(n: usize) -> *mut f32 {
    if n > MAX_SEGMENTS {
        return std::ptr::null_mut();
    }
    STREETS.with_borrow_mut(|streets| {
        streets.resize(n, [0.0; 6]);
        streets.as_mut_ptr().cast()
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn atlas_init(count: usize, seed: u32) -> u32 {
    let segments = STREETS.take().into_iter().filter_map(Segment::unpack);
    match Engine::new(segments, count, seed) {
        Ok(engine) => {
            ENGINE.set(Some(engine));
            0
        }
        Err(Error::NoStreets) => 1,
        Err(Error::PopulationLimit) => 2,
        Err(Error::StreetLimit) => 3,
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn atlas_agents() -> *const f32 {
    ENGINE.with_borrow(|e| {
        e.as_ref()
            .map_or(std::ptr::null(), |e| e.agents().as_ptr().cast())
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn atlas_seek(seconds: f64) {
    ENGINE.with_borrow_mut(|e| {
        if let Some(engine) = e {
            engine.seek(seconds);
        }
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn atlas_step(seconds: f64) {
    ENGINE.with_borrow_mut(|e| {
        if let Some(engine) = e {
            engine.step(seconds);
        }
    })
}
