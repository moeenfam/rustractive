fn ticket_price(age: u32) -> u32 {
    if age < 4 {
        0
    } else if age < 18 {
        8
    } else if age >= 65 {
        10
    } else {
        15
    }
}

fn main() {
    println!("{}", ticket_price(12));
}
