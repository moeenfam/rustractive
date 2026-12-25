//! Works out how much pizza you get.

let width = 30.0;

fn main() {
    println!("{:.0} square cm", pizza_area(width));
}

/// The area of a round pizza, from its width.
fn pizza_area(width: f64) -> f64 {
    let radius = width / 2.0;
    PI * radius * radius
}
