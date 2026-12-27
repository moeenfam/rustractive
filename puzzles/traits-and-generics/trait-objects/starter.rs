trait Discount {
    fn apply(&self, price: u32) -> u32;
}

struct Percent(u32);
struct Fixed(u32);

// Implement Discount for both


fn checkout(price: u32, discounts: &[Box<dyn Discount>]) -> u32 {
    price // replace this
}

fn main() {
    let discounts: Vec<Box<dyn Discount>> = vec![
        Box::new(Percent(10)),
        Box::new(Fixed(5)),
    ];
    println!("{}", checkout(200, &discounts));
}
