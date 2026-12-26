use std::slice;

fn split_in_two(items: &mut [i32], at: usize) -> (&mut [i32], &mut [i32]) {
    let length = items.len();
    let start = items.as_mut_ptr();
    assert!(at <= length);
    // SAFETY: `at` is inside the slice, so both halves are too, and they don't overlap
    unsafe {
        (
            slice::from_raw_parts_mut(start, at),
            slice::from_raw_parts_mut(start.add(at), length - at),
        )
    }
}

fn main() {
    let mut numbers = [1, 2, 3, 4, 5];
    let (left, right) = split_in_two(&mut numbers, 2);
    left[0] *= 10;
    right[0] *= 10;
    println!("{numbers:?}");
}
