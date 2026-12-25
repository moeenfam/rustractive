use std::error::Error;

// Box<dyn Error> means "any kind of error"
fn parse_size(text: &str) -> Result<u32, Box<dyn Error>> {
    let (width, height) = text.split_once('x').ok_or("missing x")?;
    // Parse width and height, then return the area
    let width: u32 = width.parse()?;
    let height: u32 = height.parse()?;
    Ok(width * height)
}

fn main() {
    for text in ["3x4", "3by4", "3xfour"] {
        match parse_size(text) {
            Ok(area) => println!("{area}"),
            Err(e) => println!("Error: {e}"),
        }
    }
}
