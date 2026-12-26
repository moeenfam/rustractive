use std::collections::VecDeque;

fn join(line: &mut VecDeque<String>, name: &str, urgent: bool) {
    if urgent {
        line.push_front(name.to_string());
    } else {
        line.push_back(name.to_string());
    }
}

fn serve(line: &mut VecDeque<String>) -> Option<String> {
    line.pop_front()
}

fn main() {
    let mut line = VecDeque::new();
    join(&mut line, "Ada", false);
    join(&mut line, "Alan", false);
    join(&mut line, "Grace", true);

    while let Some(name) = serve(&mut line) {
        println!("Serving {name}");
    }
}
