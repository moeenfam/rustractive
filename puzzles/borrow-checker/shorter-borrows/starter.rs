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
    let longest = longest(list);
    list.push(String::new());
    let last = list.len() - 1;
    list[last] = format!("{} letters", longest.len());
}

fn main() {
    let mut fruit = vec![String::from("fig"), String::from("banana")];
    add_length(&mut fruit);
    println!("{fruit:?}");
}
