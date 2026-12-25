fn evens(numbers: &[i32]) -> Vec<i32> {
    let mut result = Vec::new();

    result
}

fn double_all(numbers: &mut Vec<i32>) {

}

fn main() {
    let mut picked = evens(&[1, 2, 3, 4, 6]);
    println!("{picked:?}");
    double_all(&mut picked);
    println!("{picked:?}");
}
