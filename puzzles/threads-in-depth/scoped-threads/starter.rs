use std::thread;

fn count(words: &[String], word: &str) -> usize {
    words.iter().filter(|w| *w == word).count()
}

fn count_word(words: &[String], word: &str) -> usize {
    0 // replace this
}

fn main() {
    let text = "the crab and the fish in the sea";
    let words: Vec<String> = text.split_whitespace().map(String::from).collect();
    println!("{}", count_word(&words, "the"));
}
