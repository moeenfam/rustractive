#[derive(Debug, Clone, Copy, PartialEq)]
enum Token {
    Number(f64),
    Symbol(char),
}
use Token::{Number, Symbol};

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
        // Like expression, but for * and /, built from factors
        let mut value = self.factor()?;
        while let Some(Symbol(op @ ('*' | '/'))) = self.peek() {
            self.next();
            let right = self.factor()?;
            if op == '*' { value *= right } else { value /= right }
        }
        Ok(value)
    }

    fn factor(&mut self) -> Result<f64, String> {
        match self.next() {
            Some(Number(n)) => Ok(n),
            // Handle parentheses here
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

fn main() {
    // 2 + 3 * (4 - 1)
    let tokens = vec![
        Number(2.0), Symbol('+'), Number(3.0), Symbol('*'),
        Symbol('('), Number(4.0), Symbol('-'), Number(1.0), Symbol(')'),
    ];
    let mut parser = Parser { tokens, position: 0 };
    println!("{:?}", parser.expression());
}
