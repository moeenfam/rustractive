trait Animal {
    fn name(&self) -> String;
    fn sound(&self) -> String;
    // Add describe here
    fn describe(&self) -> String {
        format!("{} says {}", self.name(), self.sound())
    }
}

struct Dog { name: String }
struct Cat { name: String }

// Implement Animal for both
impl Animal for Dog {
    fn name(&self) -> String {
        self.name.clone()
    }
    fn sound(&self) -> String {
        String::from("woof")
    }
}

impl Animal for Cat {
    fn name(&self) -> String {
        self.name.clone()
    }
    fn sound(&self) -> String {
        String::from("meow")
    }
    fn describe(&self) -> String {
        format!("{} ignores you", self.name)
    }
}

fn main() {
    let dog = Dog { name: String::from("Rex") };
    let cat = Cat { name: String::from("Tom") };
    println!("{}", dog.describe());
    println!("{}", cat.sound());
    println!("{}", cat.describe());
}
