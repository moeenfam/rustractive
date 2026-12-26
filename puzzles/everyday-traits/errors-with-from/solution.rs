use std::num::ParseIntError;

#[derive(Debug, PartialEq)]
enum OrderError {
    Empty,
    NotANumber(ParseIntError),
}

impl From<ParseIntError> for OrderError {
    fn from(e: ParseIntError) -> OrderError {
        OrderError::NotANumber(e)
    }
}

fn total(order: &str) -> Result<u32, OrderError> {
    if order.is_empty() {
        return Err(OrderError::Empty);
    }
    let mut sum = 0;
    for amount in order.split(',') {
        sum += amount.parse::<u32>()?;
    }
    Ok(sum)
}

fn show(order: &str) {
    match total(order) {
        Ok(sum) => println!("Total: {sum}"),
        Err(OrderError::Empty) => println!("Nothing ordered"),
        Err(OrderError::NotANumber(e)) => println!("Not a number: {e}"),
    }
}

fn main() {
    show("2,5");
    show("");
    show("2,x");
}
