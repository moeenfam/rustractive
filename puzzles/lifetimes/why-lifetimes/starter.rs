fn make_label(id: u32) -> &str {
    let label = format!("item-{id}");
    &label
}

fn main() {
    let r;
    {
        let text = make_label(7);
        r = &text;
    }
    println!("{r}");
}
