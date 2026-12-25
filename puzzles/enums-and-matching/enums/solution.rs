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
        Direction::East => Direction::South,
        Direction::South => Direction::West,
        Direction::West => Direction::North,
    }
}

fn main() {
    println!("{:?}", turn_right(Direction::West));
}
