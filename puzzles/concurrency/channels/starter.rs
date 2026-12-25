use std::sync::mpsc;
use std::thread;

fn collect_results(workers: u32) -> Vec<u32> {
    let (tx, rx) = mpsc::channel();

    for id in 1..=workers {
        let tx = tx.clone();
        // Start a thread that sends id * 10

    }
    // Drop the original sender

    let mut results: Vec<u32> = rx.iter().collect();
    results.sort();
    results
}

fn main() {
    println!("{:?}", collect_results(4));
}
