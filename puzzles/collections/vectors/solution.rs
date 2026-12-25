fn evens(numbers: &[i32]) -> Vec<i32> {
    let mut result = Vec::new();
    for &n in numbers {
        if n % 2 == 0 {
            result.push(n);
        }
    }
    result
}

fn double_all(numbers: &mut Vec<i32>) {
    for n in numbers {
        *n *= 2;
    }
}

fn main() {
    let mut picked = evens(&[1, 2, 3, 4, 6]);
    println!("{picked:?}");
    double_all(&mut picked);
    println!("{picked:?}");
}
