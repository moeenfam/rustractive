trait Animal {
    fn name(&self) -> String;
    fn sound(&self) -> String;
    // Add describe here

}

struct Dog { name: String }
struct Cat { name: String }

// Implement Animal for both


fn main() {
    let dog = Dog { name: String::from("Rex") };
    let cat = Cat { name: String::from("Tom") };
    println!("{}", dog.describe());
    println!("{}", cat.sound());
    println!("{}", cat.describe());
}
