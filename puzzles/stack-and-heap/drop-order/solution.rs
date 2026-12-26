struct Guest(&'static str);

impl Drop for Guest {
    fn drop(&mut self) {
        println!("{} leaves", self.0);
    }
}

fn main() {
    let ada = Guest("Ada");
    let _alan = Guest("Alan");
    let _grace = Guest("Grace");

    println!("The party starts");
    drop(ada);
    println!("The music stops");
}
