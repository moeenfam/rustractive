use std::ops::Add;

#[derive(Debug, Clone, Copy, PartialEq, Default)]
struct Basket {
    apples: u32,
    pears: u32,
}

impl Add for Basket {
    type Output = Basket;
    fn add(self, other: Basket) -> Basket {
        Basket { apples: self.apples + other.apples, pears: self.pears + other.pears }
    }
}

fn total(baskets: &[Basket]) -> Basket {
    let mut sum = Basket::default();
    for basket in baskets {
        sum = sum + *basket;
    }
    sum
}

fn main() {
    let mine = Basket { apples: 2, pears: 3 };
    let yours = Basket { apples: 4, ..Default::default() };
    println!("{:?}", total(&[mine, yours]));
    println!("{:?}", total(&[]));
}
