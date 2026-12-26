fn join(words: &[&str]) -> String {
    let mut size = words.len().saturating_sub(1) * 2;
    for word in words {
        size += word.len();
    }
    let mut line = String::with_capacity(size);
    for (i, word) in words.iter().enumerate() {
        if i > 0 {
            line.push_str(", ");
        }
        line.push_str(word);
    }
    line
}

fn main() {
    let line = join(&["tea", "milk", "sugar"]);
    println!("{line}");
    println!("{} bytes, room for {}", line.len(), line.capacity());
}
