trait Item {
    fn price(&self) -> u32;
}

struct Book(u32); // its price
struct Apples(u32); // the weight in kilos

// Implement Item for both
impl Item for Book {
    fn price(&self) -> u32 {
        self.0
    }
}

impl Item for Apples {
    fn price(&self) -> u32 {
        self.0 * 3
    }
}

fn total_price(cart: &[Box<dyn Item>]) -> u32 {
    let mut total = 0;
    for item in cart {
        total += item.price();
    }
    total
}

fn main() {
    let cart: Vec<Box<dyn Item>> = vec![
        Box::new(Book(12)),
        Box::new(Apples(2)),
        Box::new(Book(20)),
    ];
    println!("{}", total_price(&cart));
}
