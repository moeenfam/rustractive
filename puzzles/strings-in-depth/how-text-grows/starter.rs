fn join(words: &[&str]) -> String {
    let mut line = String::new();

    line
}

fn main() {
    let line = join(&["tea", "milk", "sugar"]);
    println!("{line}");
    println!("{} bytes, room for {}", line.len(), line.capacity());
}
