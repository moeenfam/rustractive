#[derive(Debug, PartialEq)]
enum Direction {
    North,
    East,
    South,
    West,
}

fn turn_right(direction: Direction) -> Direction {
    match direction {
        Direction::North => Direction::East,
    }
}

fn main() {
    println!("{:?}", turn_right(Direction::West));
}
