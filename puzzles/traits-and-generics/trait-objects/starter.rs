trait Item {
    fn price(&self) -> u32;
}

struct Book(u32); // its price
struct Apples(u32); // the weight in kilos

// Implement Item for both


fn total_price(cart: &[Box<dyn Item>]) -> u32 {
    0 // replace this
}

fn main() {
    let cart: Vec<Box<dyn Item>> = vec![
        Box::new(Book(12)),
        Box::new(Apples(2)),
        Box::new(Book(20)),
    ];
    println!("{}", total_price(&cart));
}
