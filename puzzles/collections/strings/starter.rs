fn initials(name: &str) -> String {
    let mut result = String::new();
    for word in name.split_whitespace() {
        // Add the first letter of the word to result, as a capital

    }
    result
}

fn main() {
    println!("{}", initials("ada king lovelace"));
}
