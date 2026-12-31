#[derive(Debug, PartialEq)]
struct Setting {
    key: &str,
    value: &str,
}

fn parse<'a>(line: &'a str) -> Option<Setting<'a>> {
    let (key, value) = line.split_once('=')?;

    None // replace this with a Setting in Some(...)
}

fn main() {
    let line = String::from("color = red");
    if let Some(setting) = parse(&line) {
        println!("{} is {}", setting.key, setting.value);
    }
}
