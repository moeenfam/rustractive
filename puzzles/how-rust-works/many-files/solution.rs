// Imagine this part is the file src/legs.rs
mod legs {
    pub fn step(position: i32) -> i32 {
        position + 1
    }
}

// Imagine this part is src/battery.rs. Write the module here
mod battery {
    pub fn drain(charge: u32) -> u32 {
        if charge < 5 { 0 } else { charge - 5 }
    }
}

// And this part is src/main.rs
fn main() {
    let position = legs::step(4);
    let charge = battery::drain(100);
    println!("At {position}, with {charge}% left");
}
