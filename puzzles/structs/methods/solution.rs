struct Tank {
    capacity: u32,
    level: u32,
}

impl Tank {
    // Add free, fill and fits_into
    fn free(&self) -> u32 {
        self.capacity - self.level
    }

    fn fill(&mut self, liters: u32) {
        self.level += liters;
        if self.level > self.capacity {
            self.level = self.capacity;
        }
    }

    fn fits_into(&self, other: &Tank) -> bool {
        self.level <= other.free()
    }
}

fn main() {
    let mut barrel = Tank { capacity: 50, level: 20 };
    let bucket = Tank { capacity: 12, level: 12 };

    println!("{}", barrel.free());
    println!("{}", bucket.fits_into(&barrel));
    barrel.fill(25);
    println!("{}", bucket.fits_into(&barrel));
}
