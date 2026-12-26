fn first_chars(text: &str, count: usize) -> &str {
    match text.char_indices().nth(count) {
        Some((position, _)) => &text[..position],
        None => text,
    }
}

fn main() {
    println!("{}", first_chars("né rouge", 2));
    println!("{}", first_chars("🦀🦀🦀", 2));
    println!("{}", first_chars("hi", 10));
}
