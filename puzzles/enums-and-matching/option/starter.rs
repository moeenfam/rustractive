fn find_position(items: &[i32], target: i32) -> Option<usize> {
    for i in 0..items.len() {
        // If items[i] is the target, return its position

    }
    None // keep this: the loop ended without finding it
}

fn describe(position: Option<usize>) -> String {
    String::new() // replace this with a match
}

fn main() {
    let items = [5, 8, 13];
    println!("{}", describe(find_position(&items, 13)));
    println!("{}", describe(find_position(&items, 1)));
}
