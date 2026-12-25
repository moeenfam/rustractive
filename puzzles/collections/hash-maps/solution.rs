use std::collections::HashMap;

fn count_words(text: &str) -> HashMap<String, u32> {
    let mut counts = HashMap::new();
    for word in text.split_whitespace() {
        *counts.entry(word.to_string()).or_insert(0) += 1;
    }
    counts
}

fn main() {
    let counts = count_words("the cat and the hat");
    println!("the: {}", counts["the"]);
    println!("cat: {}", counts["cat"]);
}
