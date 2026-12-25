trait Discount {
    fn apply(&self, price: u32) -> u32;
}

struct Percent(u32);
struct Fixed(u32);

// Implement Discount for both
impl Discount for Percent {
    fn apply(&self, price: u32) -> u32 {
        price - price * self.0 / 100
    }
}

impl Discount for Fixed {
    fn apply(&self, price: u32) -> u32 {
        price.saturating_sub(self.0)
    }
}

fn checkout(price: u32, discounts: &[Box<dyn Discount>]) -> u32 {
    let mut total = price;
    for discount in discounts {
        total = discount.apply(total);
    }
    total
}

fn main() {
    let discounts: Vec<Box<dyn Discount>> = vec![
        Box::new(Percent(10)),
        Box::new(Fixed(5)),
    ];
    println!("{}", checkout(200, &discounts));
}
