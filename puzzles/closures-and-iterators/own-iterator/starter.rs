struct Fibonacci {
    current: u64,
    next: u64,
}

impl Fibonacci {
    fn new() -> Self {
        Self { current: 0, next: 1 }
    }
}

// Implement Iterator for Fibonacci


fn main() {
    let first: Vec<u64> = Fibonacci::new().take(8).collect();
    println!("{first:?}");

    let even_sum: u64 = Fibonacci::new()
        .take_while(|&n| n < 100)
        .filter(|n| n % 2 == 0)
        .sum();
    println!("{even_sum}");
}
