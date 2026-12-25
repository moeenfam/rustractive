fn initials(name: &str) -> String {
    let mut result = String::new();
    for word in name.split_whitespace() {
        if let Some(c) = word.chars().next() {
            result.push(c.to_ascii_uppercase());
        }
    }
    result
}

fn main() {
    println!("{}", initials("ada king lovelace"));
}
