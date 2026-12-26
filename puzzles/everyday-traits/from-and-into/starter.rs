struct Minutes(u32);

// Convert (hours, minutes) into Minutes

// Convert Minutes into a String

fn main() {
    let film = Minutes::from((1, 30));
    println!("{}", film.0);
    println!("{}", String::from(film));

    let walk: String = Minutes(125).into();
    println!("{walk}");
}
