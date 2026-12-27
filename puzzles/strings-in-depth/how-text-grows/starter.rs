fn join(words: &[&str]) -> String {
    // Count the bytes you need first

    let mut line = String::new(); // replace this: make it with that capacity
    // Add the words to line

    line
}

fn main() {
    let line = join(&["tea", "milk", "sugar"]);
    println!("{line}");
    println!("{} bytes, room for {}", line.len(), line.capacity());
}
