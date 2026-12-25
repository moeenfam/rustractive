fn in_order<T: PartialOrd>(a: T, b: T) -> (T, T) {
    if b < a { (b, a) } else { (a, b) }
}

fn main() {
    println!("{:?}", in_order(8, 3));
    println!("{:?}", in_order(0.2, 1.5));
    println!("{:?}", in_order("tea", "coffee"));
}
