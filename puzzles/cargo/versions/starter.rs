type Version = (u32, u32, u32);

fn allows(wanted: Version, found: Version) -> bool {
    found >= wanted
}

fn main() {
    println!("1.2.3 -> 1.9.0: {}", allows((1, 2, 3), (1, 9, 0)));
    println!("1.2.3 -> 2.0.0: {}", allows((1, 2, 3), (2, 0, 0)));
    println!("0.2.3 -> 0.3.0: {}", allows((0, 2, 3), (0, 3, 0)));
}
