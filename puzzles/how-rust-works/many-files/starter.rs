// Imagine this part is the file src/legs.rs
mod legs {
    fn step(position: i32) -> i32 {
        position + 1
    }
}

// Imagine this part is src/battery.rs. Write the module here


// And this part is src/main.rs
fn main() {
    let position = legs::step(4);
    let charge = battery::drain(100);
    println!("At {position}, with {charge}% left");
}
