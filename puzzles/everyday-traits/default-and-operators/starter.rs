use std::ops::Add;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Basket {
    apples: u32,
    pears: u32,
}

// Implement Add here

fn total(baskets: &[Basket]) -> Basket {
    Basket { apples: 0, pears: 0 } // replace this
}

fn main() {
    let mine = Basket { apples: 2, pears: 3 };
    let yours = Basket { apples: 4, ..Default::default() };
    println!("{:?}", total(&[mine, yours]));
    println!("{:?}", total(&[]));
}
