#[derive(Clone, Copy)]
struct Position {
    x: i32,
    y: i32,
}

#[derive(Clone)]
struct Player {
    name: String,
    position: Position,
}

fn main() {
    let start = Position { x: 0, y: 3 };
    let player = Player { name: String::from("Ada"), position: start };

    let mut twin = player.clone();
    twin.name = String::from("Twin");
    twin.position.x = 5;

    println!("{} is at {}, {}", player.name, player.position.x, player.position.y);
    println!("{} is at {}, {}", twin.name, twin.position.x, twin.position.y);
    println!("Start is at {}, {}", start.x, start.y);
}
