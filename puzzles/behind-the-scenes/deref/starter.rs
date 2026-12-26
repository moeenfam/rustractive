use std::ops::Deref;

struct Title(String);

// Implement Deref here

fn shout(text: &str) -> String {
    format!("{}!", text.to_uppercase())
}

fn main() {
    let title = Title(String::from("Rust in depth"));
    println!("{}", shout(&title));
    println!("{}", title.len());
    println!("{}", title.starts_with("Rust"));
}
