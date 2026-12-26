fn is_shouting(text: String) -> bool {
    text == text.to_uppercase()
}

fn first_word(text: &str) -> String {
    text.split_whitespace().next().unwrap_or("").to_string()
}

fn size_name(size: u32) -> String {
    match size {
        0..=9 => String::from("small"),
        10..=99 => String::from("medium"),
        _ => String::from("large"),
    }
}

fn main() {
    let text = String::from("HELLO THERE");
    println!("{}", is_shouting(text));
    println!("{}", first_word(&text));
    println!("{}", size_name(200));
}
