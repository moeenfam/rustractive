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
impl Iterator for Fibonacci {
    type Item = u64;

    fn next(&mut self) -> Option<u64> {
        let result = self.current;
        self.current = self.next;
        self.next += result;
        Some(result)
    }
}

fn main() {
    let first: Vec<u64> = Fibonacci::new().take(8).collect();
    println!("{first:?}");

    let even_sum: u64 = Fibonacci::new()
        .take_while(|&n| n < 100)
        .filter(|n| n % 2 == 0)
        .sum();
    println!("{even_sum}");
}
