use std::collections::HashMap;

fn count_words(text: &str) -> HashMap<String, u32> {
    let mut counts = HashMap::new();
    // Go through the words and count each one

    counts
}

fn main() {
    let counts = count_words("the cat and the hat");
    println!("the: {}", counts["the"]);
    println!("cat: {}", counts["cat"]);
}
