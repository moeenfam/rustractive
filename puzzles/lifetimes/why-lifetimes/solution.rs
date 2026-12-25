fn make_label(id: u32) -> String {
    let label = format!("item-{id}");
    label
}

fn main() {
    let text = make_label(7);
    let r = &text;
    println!("{r}");
}
