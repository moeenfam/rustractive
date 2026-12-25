// Write to_fahrenheit here
fn to_fahrenheit(celsius: f64) -> f64 {
    celsius * 1.8 + 32.0
}

fn main() {
    println!("{}", to_fahrenheit(100.0));
}
