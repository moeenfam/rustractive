struct Tank {
    capacity: u32,
    level: u32,
}

impl Tank {
    // Add free, fill and fits_into

}

fn main() {
    let mut barrel = Tank { capacity: 50, level: 20 };
    let bucket = Tank { capacity: 12, level: 12 };

    println!("{}", barrel.free());
    println!("{}", bucket.fits_into(&barrel));
    barrel.fill(25);
    println!("{}", bucket.fits_into(&barrel));
}
