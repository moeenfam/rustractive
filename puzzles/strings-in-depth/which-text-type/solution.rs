fn is_shouting(text: &str) -> bool {
    text == text.to_uppercase()
}

fn first_word(text: &str) -> &str {
    text.split_whitespace().next().unwrap_or("")
}

fn size_name(size: u32) -> &'static str {
    match size {
        0..=9 => "small",
        10..=99 => "medium",
        _ => "large",
    }
}

fn main() {
    let text = String::from("HELLO THERE");
    println!("{}", is_shouting(&text));
    println!("{}", first_word(&text));
    println!("{}", size_name(200));
}
