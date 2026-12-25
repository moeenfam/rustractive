use std::collections::HashMap;

fn count_words(text: &str) -> HashMap<String, u32> {
    let mut counts = HashMap::new();

    counts
}

fn main() {
    let counts = count_words("the cat and the hat");
    println!("the: {}", counts["the"]);
    println!("cat: {}", counts["cat"]);
}
