fn total_price(price: Option<u32>, discount: Option<u32>) -> u32 {
    // Unpack price, or return 0
    let Some(price) = price else {
        return 0;
    };
    let mut total = price;
    // Subtract the discount if there is one
    if let Some(discount) = discount {
        total -= discount;
    }
    total
}

fn main() {
    println!("{}", total_price(Some(50), Some(8)));
    println!("{}", total_price(Some(50), None));
    println!("{}", total_price(None, Some(8)));
}
