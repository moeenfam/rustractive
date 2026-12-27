use std::error::Error;

// Box<dyn Error> means "any kind of error"
fn parse_size(text: &str) -> Result<u32, Box<dyn Error>> {
    let (width, height) = text.split_once('x').ok_or("missing x")?;
    // Parse width and height, then return the area

    Ok(0) // replace this
}

fn main() {
    for text in ["3x4", "3by4", "3xfour"] {
        match parse_size(text) {
            Ok(area) => println!("{area}"),
            Err(e) => println!("Error: {e}"),
        }
    }
}
