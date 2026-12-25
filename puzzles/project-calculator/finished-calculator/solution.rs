#[derive(Debug, Clone, Copy, PartialEq)]
enum Token {
    Number(f64),
    Symbol(char),
}
use Token::{Number, Symbol};

fn tokenize(text: &str) -> Result<Vec<Token>, String> {
    let mut tokens = Vec::new();
    let mut chars = text.chars().peekable();
    while let Some(&c) = chars.peek() {
        if c.is_ascii_digit() {
            let mut digits = String::new();
            while let Some(d) = chars.next_if(|d| d.is_ascii_digit() || *d == '.') {
                digits.push(d);
            }
            tokens.push(Number(digits.parse().map_err(|_| format!("bad number: {digits}"))?));
            continue;
        }
        match c {
            ' ' => {}
            '+' | '-' | '*' | '/' | '(' | ')' => tokens.push(Symbol(c)),
            _ => return Err(format!("unexpected character: {c}")),
        }
        chars.next();
    }
    Ok(tokens)
}

struct Parser {
    tokens: Vec<Token>,
    position: usize,
}

impl Parser {
    fn peek(&self) -> Option<Token> {
        self.tokens.get(self.position).copied()
    }

    fn next(&mut self) -> Option<Token> {
        let token = self.peek();
        self.position += 1;
        token
    }

    fn expression(&mut self) -> Result<f64, String> {
        let mut value = self.term()?;
        while let Some(Symbol(op @ ('+' | '-'))) = self.peek() {
            self.next();
            let right = self.term()?;
            if op == '+' { value += right } else { value -= right }
        }
        Ok(value)
    }

    fn term(&mut self) -> Result<f64, String> {
        let mut value = self.factor()?;
        while let Some(Symbol(op @ ('*' | '/'))) = self.peek() {
            self.next();
            let right = self.factor()?;
            // Refuse to divide by zero
            if op == '/' && right == 0.0 {
                return Err(String::from("division by zero"));
            }
            if op == '*' { value *= right } else { value /= right }
        }
        Ok(value)
    }

    fn factor(&mut self) -> Result<f64, String> {
        match self.next() {
            Some(Number(n)) => Ok(n),
            // Handle a leading minus here
            Some(Symbol('-')) => Ok(-self.factor()?),
            Some(Symbol('(')) => {
                let value = self.expression()?;
                match self.next() {
                    Some(Symbol(')')) => Ok(value),
                    _ => Err(String::from("expected )")),
                }
            }
            _ => Err(String::from("expected a number")),
        }
    }
}

fn calculate(text: &str) -> Result<f64, String> {
    let mut parser = Parser { tokens: tokenize(text)?, position: 0 };
    let value = parser.expression()?;
    // Make sure nothing is left over
    if parser.peek().is_some() {
        return Err(String::from("unexpected input"));
    }
    Ok(value)
}

fn main() {
    for text in ["2 + 3 * (4 - 1)", "-5 + 2", "1 / 0", "2 3", "2 + cat"] {
        match calculate(text) {
            Ok(value) => println!("{text} = {value}"),
            Err(e) => println!("{text}: {e}"),
        }
    }
}
