use std::slice;

fn split_in_two(items: &mut [i32], at: usize) -> (&mut [i32], &mut [i32]) {
    (&mut items[..at], &mut items[at..])
}

fn main() {
    let mut numbers = [1, 2, 3, 4, 5];
    let (left, right) = split_in_two(&mut numbers, 2);
    left[0] *= 10;
    right[0] *= 10;
    println!("{numbers:?}");
}
