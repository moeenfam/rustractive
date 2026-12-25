#[derive(Debug, Clone, PartialEq)]
enum Token {
    Number(f64),
    Symbol(char),
}

fn tokenize(text: &str) -> Result<Vec<Token>, String> {
    let mut tokens = Vec::new();
    let mut chars = text.chars().peekable();

    while let Some(&c) = chars.peek() {
        match c {
            ' ' => {
                chars.next();
            }
            c if c.is_ascii_digit() => {
                let mut digits = String::new();
                while let Some(&d) = chars.peek() {
                    // Stop at the first character that isn't a digit or a dot

                    digits.push(d);
                    chars.next();
                }
                let number = digits.parse().map_err(|_| format!("bad number: {digits}"))?;
                tokens.push(Token::Number(number));
            }
            // Handle the symbols here

            _ => return Err(String::from("something went wrong")),
        }
    }
    Ok(tokens)
}

fn main() {
    println!("{:?}", tokenize("12 + 3.5"));
    println!("{:?}", tokenize("2 $ 2"));
}
