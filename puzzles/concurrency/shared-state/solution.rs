use std::sync::{Arc, Mutex};
use std::thread;

fn count_up(threads: u32, times: u32) -> u32 {
    let counter = Arc::new(Mutex::new(0));
    let mut handles = Vec::new();

    for _ in 0..threads {
        let counter = Arc::clone(&counter);
        // Start a thread that adds 1, times times
        handles.push(thread::spawn(move || {
            for _ in 0..times {
                *counter.lock().unwrap() += 1;
            }
        }));
    }

    // Wait for all the threads
    for handle in handles {
        handle.join().unwrap();
    }
    let total = *counter.lock().unwrap();
    total
}

fn main() {
    println!("{}", count_up(8, 1000));
}
