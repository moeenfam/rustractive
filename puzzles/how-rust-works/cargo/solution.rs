fn cargo_command(goal: &str) -> &str {
    if goal == "find errors" {
        "cargo check"
    } else if goal == "build and run" {
        "cargo run"
    } else if goal == "run the tests" {
        "cargo test"
    } else if goal == "make it fast" {
        "cargo build --release"
    } else {
        "cargo help"
    }
}

fn main() {
    for goal in ["find errors", "build and run", "run the tests", "make it fast"] {
        println!("{goal}: {}", cargo_command(goal));
    }
}
