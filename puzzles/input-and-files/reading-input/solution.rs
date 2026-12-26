use std::io::BufRead;

fn total(input: impl BufRead) -> i32 {
    let mut sum = 0;
    for line in input.lines() {
        let line = line.unwrap();
        if let Ok(n) = line.trim().parse::<i32>() {
            sum += n;
        }
    }
    sum
}

fn main() {
    let typed = "3\n 4 \nhello\n5\n";
    println!("Total: {}", total(typed.as_bytes()));
}
