struct Stack {
    items: Vec<i32>,
}

impl Stack {

}

fn main() {
    let mut plates = Stack::new();
    plates.push("blue");
    plates.push("white");
    println!("{:?}", plates.pop());
    println!("{}", plates.len());
}
