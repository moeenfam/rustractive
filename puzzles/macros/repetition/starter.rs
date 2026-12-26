macro_rules! sum {
    () => {
        0
    };
}

macro_rules! words {
    () => {
        Vec::<String>::new()
    };
}

fn main() {
    println!("{}", sum!(1, 2, 3, 4));
    println!("{:?}", words!("tea", "milk"));
    println!("{}", sum!());
}
