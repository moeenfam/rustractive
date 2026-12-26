fn longest(list: &[String]) -> &String {
    let mut best = &list[0];
    for item in list {
        if item.len() > best.len() {
            best = item;
        }
    }
    best
}

fn add_length(list: &mut Vec<String>) {
    let length = longest(list).len();
    list.push(format!("{length} letters"));
}

fn main() {
    let mut fruit = vec![String::from("fig"), String::from("banana")];
    add_length(&mut fruit);
    println!("{fruit:?}");
}
