fn first_over(numbers: &[u64], limit: u64, steps: &mut u32) -> Option<u64> {
    let squares: Vec<u64> = numbers
        .iter()
        .map(|n| {
            *steps += 1;
            n * n
        })
        .collect();
    squares.into_iter().find(|square| *square > limit)
}

fn main() {
    let mut steps = 0;
    let found = first_over(&[1, 2, 3, 4, 5, 6], 10, &mut steps);
    println!("{found:?} after {steps} steps");
}
