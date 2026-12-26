struct Guest(&'static str);

// Implement Drop here

fn main() {
    let ada = Guest("Ada");
    let _alan = Guest("Alan");
    let _grace = Guest("Grace");

    println!("The party starts");

    println!("The music stops");
}
