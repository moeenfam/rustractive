fn cargo_command(goal: &str) -> &str {
    if goal == "find errors" {
        "cargo check"
    } else {
        "cargo ???"
    }
}

fn main() {
    for goal in ["find errors", "build and run", "run the tests", "make it fast"] {
        println!("{goal}: {}", cargo_command(goal));
    }
}
