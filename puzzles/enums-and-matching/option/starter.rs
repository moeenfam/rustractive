fn find_position(items: &[i32], target: i32) -> Option<usize> {
    for i in 0..items.len() {

    }
    None
}

fn describe(position: Option<usize>) -> String {
    String::new()
}

fn main() {
    let items = [5, 8, 13];
    println!("{}", describe(find_position(&items, 13)));
    println!("{}", describe(find_position(&items, 1)));
}
