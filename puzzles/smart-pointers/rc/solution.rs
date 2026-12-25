use std::rc::Rc;

struct Team {
    name: String,
}

struct Player {
    team: Rc<Team>,
}

fn main() {
    let team = Rc::new(Team { name: String::from("Crabs") });

    let first = Player { team: Rc::clone(&team) };
    let second = Player { team: Rc::clone(&team) };

    println!("{}", second.team.name);
    println!("{} owners", Rc::strong_count(&first.team));
}
