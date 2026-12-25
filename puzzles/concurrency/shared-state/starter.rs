use std::sync::{Arc, Mutex};
use std::thread;

fn count_up(threads: u32, times: u32) -> u32 {
    let counter = Arc::new(Mutex::new(0));
    let mut handles = Vec::new();

    for _ in 0..threads {
        let counter = Arc::clone(&counter);
        // Start a thread that adds 1, times times

    }

    // Wait for all the threads

    let total = *counter.lock().unwrap();
    total
}

fn main() {
    println!("{}", count_up(8, 1000));
}
