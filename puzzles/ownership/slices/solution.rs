fn hottest(temperatures: &[i32]) -> i32 {
    let mut best = temperatures[0];
    // Look at every temperature
    for &t in temperatures {
        if t > best {
            best = t;
        }
    }
    best
}

fn username(email: &str) -> &str {
    // Where the @ is, or the end of the text if there is no @
    let end = email.find('@').unwrap_or(email.len());

    &email[..end]
}

fn main() {
    let week = [18, 21, 25, 24, 19, 17, 20];
    println!("{}", hottest(&week));
    println!("{}", hottest(&week[4..]));
    println!("{}", username("ferris@example.com"));
}
