use std::str;

fn ascii_text(bytes: &[u8]) -> Option<&str> {
    if bytes.is_ascii() {
        // SAFETY: ASCII is always valid UTF-8
        Some(unsafe { str::from_utf8_unchecked(bytes) })
    } else {
        None
    }
}

fn main() {
    println!("{:?}", ascii_text(&[82, 117, 115, 116]));
    println!("{:?}", ascii_text(&[82, 255]));
}
