struct Minutes(u32);

impl From<(u32, u32)> for Minutes {
    fn from((hours, minutes): (u32, u32)) -> Minutes {
        Minutes(hours * 60 + minutes)
    }
}

impl From<Minutes> for String {
    fn from(m: Minutes) -> String {
        format!("{}h {}m", m.0 / 60, m.0 % 60)
    }
}

fn main() {
    let film = Minutes::from((1, 30));
    println!("{}", film.0);
    println!("{}", String::from(film));

    let walk: String = Minutes(125).into();
    println!("{walk}");
}
