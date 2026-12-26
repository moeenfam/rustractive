struct Player {
    name: String,
    score: u32,
}

struct Game {
    players: Vec<Player>,
    log: Vec<String>,
}

impl Game {
    fn add_line(&mut self, line: String) {
        self.log.push(line);
    }

    fn next_round(&mut self) {
        for player in &mut self.players {
            player.score += 1;
            self.add_line(format!("{}: {}", player.name, player.score));
        }
    }
}

fn main() {
    let mut game = Game {
        players: vec![
            Player { name: String::from("Ada"), score: 0 },
            Player { name: String::from("Bo"), score: 0 },
        ],
        log: Vec::new(),
    };
    game.next_round();
    game.next_round();
    println!("{:?}", game.log);
}
