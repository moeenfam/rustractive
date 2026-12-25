fn withdraw(balance: u32, amount: u32) -> Result<u32, String> {
    if amount > balance {
        return Err(format!("short by {}", amount - balance));
    }
    Ok(balance - amount)
}

fn main() {
    for amount in [30, 120] {
        match withdraw(100, amount) {
            Ok(left) => println!("{left} left"),
            Err(reason) => println!("Refused: {reason}"),
        }
    }
}
