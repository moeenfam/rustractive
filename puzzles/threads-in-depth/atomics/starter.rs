use std::sync::atomic::{AtomicU32, Ordering};
use std::thread;

fn count_even(lists: &[Vec<i32>]) -> u32 {
    let total = AtomicU32::new(0);
    // Count the even numbers of each list in its own thread

    total.load(Ordering::Relaxed)
}

fn main() {
    let lists = [vec![1, 2, 3, 4], vec![6, 8], vec![5, 10]];
    println!("{}", count_even(&lists));
}
