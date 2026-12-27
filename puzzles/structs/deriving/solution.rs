#[derive(Debug, PartialEq)]
struct Color {
    red: u8,
    green: u8,
    blue: u8,
}

fn main() {
    let coral = Color { red: 255, green: 127, blue: 80 };
    let same = Color { red: 255, green: 127, blue: 80 };

    println!("{:?}", coral);
    println!("{}", coral == same);
}
