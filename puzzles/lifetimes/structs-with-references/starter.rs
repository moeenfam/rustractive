#[derive(Debug, PartialEq)]
struct Setting {
    key: &str,
    value: &str,
}

fn parse(line: &str) -> Option<Setting> {
    let (key, value) = line.split_once('=')?;

    None // replace this
}

fn main() {
    let line = String::from("color = red");
    if let Some(setting) = parse(&line) {
        println!("{} is {}", setting.key, setting.value);
    }
}
