use std::collections::{BTreeMap, HashSet};

fn seen_again(tickets: &[u32]) -> Vec<u32> {
    let mut seen: HashSet<u32> = HashSet::new();
    let mut again = Vec::new();
    for ticket in tickets {
        if !seen.insert(*ticket) {
            again.push(*ticket);
        }
    }
    again
}

fn between(board: &BTreeMap<u32, String>, low: u32, high: u32) -> Vec<String> {
    let mut names = Vec::new();
    for (_, name) in board.range(low..=high) {
        names.push(name.clone());
    }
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
