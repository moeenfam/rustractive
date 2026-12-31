#[derive(Debug, PartialEq)]
struct Setting<'a> {
    key: &'a str,
    value: &'a str,
}

fn parse<'a>(line: &'a str) -> Option<Setting<'a>> {
    let (key, value) = line.split_once('=')?;
    Some(Setting { key: key.trim(), value: value.trim() })
}

fn main() {
    let line = String::from("color = red");
    if let Some(setting) = parse(&line) {
        println!("{} is {}", setting.key, setting.value);
    }
}
