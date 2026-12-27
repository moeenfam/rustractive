use std::io::BufRead;

fn total(input: impl BufRead) -> i32 {
    0 // replace this
}

fn main() {
    let typed = "3\n 4 \nhello\n5\n";
    println!("Total: {}", total(typed.as_bytes()));
}
