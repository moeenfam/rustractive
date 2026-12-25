use std::fmt;

#[derive(Debug, PartialEq)]
enum NameError {
    Empty,
    TooLong(usize),
}

impl fmt::Display for NameError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            NameError::Empty => write!(f, "name is empty"),
            NameError::TooLong(length) => {
                write!(f, "name has {length} characters, the limit is 10")
            }
        }
    }
}

// () is the empty value: success with nothing to report
fn check_username(name: &str) -> Result<(), NameError> {
    let length = name.chars().count();
    if length == 0 {
        Err(NameError::Empty)
    } else if length > 10 {
        Err(NameError::TooLong(length))
    } else {
        Ok(())
    }
}

fn main() {
    for name in ["ferris", "", "a_very_long_name"] {
        match check_username(name) {
            Ok(()) => println!("ok"),
            Err(e) => println!("{e}"),
        }
    }
}
