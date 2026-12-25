fn apply_all(numbers: &[i32], f: impl Fn(i32) -> i32) -> Vec<i32> {
    let mut result = Vec::new();
    for &n in numbers {
        result.push(f(n));
    }
    result
}

fn make_adder(amount: i32) -> impl Fn(i32) -> i32 {
    move |n| n + amount
}

fn main() {
    let add_ten = make_adder(10);
    println!("{:?}", apply_all(&[1, 2, 3], add_ten));
    println!("{:?}", apply_all(&[1, 2, 3], |n| n * n));
}
