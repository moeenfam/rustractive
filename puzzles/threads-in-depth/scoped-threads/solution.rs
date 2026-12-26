use std::thread;

fn count(words: &[String], word: &str) -> usize {
    words.iter().filter(|w| *w == word).count()
}

fn count_word(words: &[String], word: &str) -> usize {
    let (left, right) = words.split_at(words.len() / 2);
    thread::scope(|s| {
        let a = s.spawn(|| count(left, word));
        let b = s.spawn(|| count(right, word));
        a.join().unwrap() + b.join().unwrap()
    })
}

fn main() {
    let text = "the crab and the fish in the sea";
    let words: Vec<String> = text.split_whitespace().map(String::from).collect();
    println!("{}", count_word(&words, "the"));
}
