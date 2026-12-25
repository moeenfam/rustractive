fn more_urgent(a: &str, b: &str) -> &str {
    let marks_a = a.matches('!').count();
    let marks_b = b.matches('!').count();
    if marks_b > marks_a { b } else { a }
}

fn main() {
    let first = String::from("Lunch?");
    let second = String::from("The cake is burning!!");
    println!("{}", more_urgent(&first, &second));
}
