use std::rc::Rc;

struct Team {
    name: String,
}

struct Player {
    team: Rc<Team>,
}

fn main() {
    let team = Rc::new(Team { name: String::from("Crabs") });

    let first = Player { team: team };
    let second = Player { team: team };

    println!("{}", second.team.name);
    println!("{} owners", Rc::strong_count(&first.team));
}
