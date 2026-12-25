fn main() {
    let width = "80";
    // Shadow width twice
    let width: i32 = width.parse().unwrap();
    let width = width * 2;
    println!("Width: {width}");
}
