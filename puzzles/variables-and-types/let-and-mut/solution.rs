fn main() {
    let mut lives = 5;
    println!("Lives: {lives}");

    lives = 3;
    // Lose one more life here
    lives -= 1;
    println!("Lives left: {lives}");
}
