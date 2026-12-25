fn total_cost(prices: &[u32], quantities: &[u32]) -> u32 {
    prices.iter().zip(quantities).map(|(p, q)| p * q).sum()
}

fn longest_word(text: &str) -> usize {
    text.split_whitespace().map(|w| w.chars().count()).max().unwrap_or(0)
}

fn main() {
    println!("{}", total_cost(&[5, 10], &[3, 2]));
    println!("{}", longest_word("iterators are lazy"));
}
