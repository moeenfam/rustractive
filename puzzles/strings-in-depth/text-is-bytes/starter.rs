fn first_chars(text: &str, count: usize) -> &str {
    text // replace this
}

fn main() {
    println!("{}", first_chars("né rouge", 2));
    println!("{}", first_chars("🦀🦀🦀", 2));
    println!("{}", first_chars("hi", 10));
}
