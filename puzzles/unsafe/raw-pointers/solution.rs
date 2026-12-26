fn read_at(numbers: &[i32], index: usize) -> Option<i32> {
    if index < numbers.len() {
        // SAFETY: the index is inside the slice
        Some(unsafe { *numbers.as_ptr().add(index) })
    } else {
        None
    }
}

fn main() {
    let numbers = [10, 20, 30, 40];
    println!("{:?}", read_at(&numbers, 2));
    println!("{:?}", read_at(&numbers, 4));
}
