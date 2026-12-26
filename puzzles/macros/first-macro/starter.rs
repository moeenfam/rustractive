macro_rules! greet {
    () => {
        String::from("Hello!")
    };
}

fn main() {
    println!("{}", greet!());
    println!("{}", greet!("Ada"));
}
