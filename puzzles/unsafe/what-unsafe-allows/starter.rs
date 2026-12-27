use std::str;

fn ascii_text(bytes: &[u8]) -> Option<&str> {
    None // replace this
}

fn main() {
    println!("{:?}", ascii_text(&[82, 117, 115, 116]));
    println!("{:?}", ascii_text(&[82, 255]));
}
