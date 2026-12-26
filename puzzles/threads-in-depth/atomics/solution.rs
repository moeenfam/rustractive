use std::sync::atomic::{AtomicU32, Ordering};
use std::thread;

fn count_even(lists: &[Vec<i32>]) -> u32 {
    let total = AtomicU32::new(0);
    thread::scope(|s| {
        for list in lists {
            let total = &total;
            s.spawn(move || {
                for n in list {
                    if n % 2 == 0 {
                        total.fetch_add(1, Ordering::Relaxed);
                    }
                }
            });
        }
    });
    total.into_inner()
}

fn main() {
    let lists = [vec![1, 2, 3, 4], vec![6, 8], vec![5, 10]];
    println!("{}", count_even(&lists));
}
