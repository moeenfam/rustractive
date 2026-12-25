fn count_letters(text: String) -> usize {
    text.chars().count()
}

fn main() {
    let word = String::from("borrow");
    let letters = count_letters(word);
    println!("{word} has {letters} letters");
}
