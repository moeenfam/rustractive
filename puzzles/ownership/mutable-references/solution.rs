fn add_bonus(score: &mut i32, bonus: i32) {
    *score += bonus;
}

fn sign(letter: &mut String) {
    letter.push_str(" - Ada");
}

fn main() {
    let mut score = 50;
    let mut letter = String::from("See you soon");

    // Call add_bonus with 25, then sign
    add_bonus(&mut score, 25);
    sign(&mut letter);

    println!("{score}");
    println!("{letter}");
}
