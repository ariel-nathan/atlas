mod walk;

use std::cell::RefCell;

thread_local! {
    static STATE: RefCell<Vec<u32>> = const { RefCell::new(Vec::new()) };
}

// A single allocation per instance. Host views remain valid until another
// allocation or memory growth. The measured call never resizes the buffer.
#[no_mangle]
pub extern "C" fn allocate(count: usize) -> *mut u32 {
    assert!((1..=100_000).contains(&count));
    STATE.with_borrow_mut(|words| {
        words.resize(count * walk::STRIDE + walk::CELLS, 0);
        words.as_mut_ptr()
    })
}

#[no_mangle]
pub extern "C" fn working_bytes() -> usize {
    STATE.with_borrow(|words| words.capacity() * std::mem::size_of::<u32>())
}

#[no_mangle]
pub extern "C" fn advance(ticks: u32) {
    STATE.with_borrow_mut(|words| walk::advance(words, ticks));
}
