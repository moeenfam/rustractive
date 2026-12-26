macro_rules! greet {
    () => {
        String::from("Hello!")
    };
    ($name:expr) => {
        format!("Hello, {}!", $name)
    };
}

fn main() {
    println!("{}", greet!());
    println!("{}", greet!("Ada"));
}
