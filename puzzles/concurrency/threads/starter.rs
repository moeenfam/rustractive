use std::thread;

fn parallel_sums(lists: Vec<Vec<i32>>) -> Vec<i32> {
    let mut handles = Vec::new();
    for list in lists {
        // Start a thread and keep its handle

    }

    let mut sums = Vec::new();
    for handle in handles {
        // Wait for each result

    }
    sums
}

fn main() {
    println!("{:?}", parallel_sums(vec![vec![1, 2, 3], vec![10, 20], vec![]]));
}
