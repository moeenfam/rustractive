use std::collections::{BTreeSet, HashMap};

fn switch_on(name: &str, features: &HashMap<&str, Vec<&str>>, on: &mut BTreeSet<String>) {

}

fn main() {
    let features = HashMap::from([
        ("web", vec!["images"]),
        ("images", vec!["png"]),
        ("png", vec!["zip"]),
        ("sound", vec!["mp3"]),
    ]);
    let mut on = BTreeSet::new();
    switch_on("web", &features, &mut on);
    println!("{on:?}");
}
