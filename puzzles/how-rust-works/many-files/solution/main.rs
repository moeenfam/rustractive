mod battery;
mod legs;

fn main() {
    let position = legs::step(4);
    let charge = battery::drain(100);
    println!("At {position}, with {charge}% left");
}
