fn find_position(items: &[i32], target: i32) -> Option<usize> {
    for i in 0..items.len() {
        if items[i] == target {
            return Some(i);
        }
    }
    None
}

fn describe(position: Option<usize>) -> String {
    match position {
        Some(i) => format!("found at {i}"),
        None => String::from("not found"),
    }
}

fn main() {
    let items = [5, 8, 13];
    println!("{}", describe(find_position(&items, 13)));
    println!("{}", describe(find_position(&items, 1)));
}
