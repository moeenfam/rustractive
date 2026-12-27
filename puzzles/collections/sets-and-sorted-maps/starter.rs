use std::collections::{BTreeMap, HashSet};

fn seen_again(tickets: &[u32]) -> Vec<u32> {
    let mut seen: HashSet<u32> = HashSet::new();
    let mut again = Vec::new();
    // Add a ticket to again if it was seen before

    again
}

fn between(board: &BTreeMap<u32, String>, low: u32, high: u32) -> Vec<String> {
    let mut names = Vec::new();
    // Add the names with a score from low to high

    names
}

fn main() {
    println!("Seen again: {:?}", seen_again(&[4, 9, 4, 7, 9]));

    let mut board = BTreeMap::new();
    board.insert(72, String::from("Ada"));
    board.insert(91, String::from("Grace"));
    board.insert(55, String::from("Alan"));
    println!("50 to 80: {:?}", between(&board, 50, 80));
}
