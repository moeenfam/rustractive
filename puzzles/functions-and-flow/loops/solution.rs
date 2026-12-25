fn sum_to(n: u32) -> u32 {
    let mut total = 0;
    // Add 1, 2, ... n
    for i in 1..=n {
        total += i;
    }
    total
}

fn countdown_steps(mut n: u32) -> u32 {
    let mut steps = 0;
    // Halve n until it is 0, counting the steps
    while n > 0 {
        n /= 2;
        steps += 1;
    }
    steps
}

fn main() {
    println!("{}", sum_to(10));
    println!("{}", countdown_steps(8));
}
