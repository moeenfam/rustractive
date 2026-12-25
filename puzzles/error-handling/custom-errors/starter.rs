use std::fmt;

#[derive(Debug, PartialEq)]
enum NameError {
    Empty,
    TooLong(usize),
}

impl fmt::Display for NameError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            NameError::Empty => write!(f, ""),
            NameError::TooLong(length) => write!(f, "{length}"),
        }
    }
}

// () is the empty value: success with nothing to report
fn check_username(name: &str) -> Result<(), NameError> {
    Ok(())
}

fn main() {
    for name in ["ferris", "", "a_very_long_name"] {
        match check_username(name) {
            Ok(()) => println!("ok"),
            Err(e) => println!("{e}"),
        }
    }
}
