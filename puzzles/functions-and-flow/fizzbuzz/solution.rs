fn fizzbuzz(n: u32) -> String {
    if n % 15 == 0 {
        String::from("FizzBuzz")
    } else if n % 3 == 0 {
        String::from("Fizz")
    } else if n % 5 == 0 {
        String::from("Buzz")
    } else {
        n.to_string()
    }
}

fn main() {
    // Print fizzbuzz for 1 to 15
    for n in 1..=15 {
        println!("{}", fizzbuzz(n));
    }
}
