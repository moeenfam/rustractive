fn main() {
    let player = ("Ada", 7);
    let scores = [40, 55, 90];

    // Unpack player here
    let (name, level) = player;
    let last = scores[scores.len() - 1];

    println!("{name} is level {level}");
    println!("Last score: {last}");
}
