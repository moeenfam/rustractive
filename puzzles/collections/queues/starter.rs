use std::collections::VecDeque;

fn join(line: &mut VecDeque<String>, name: &str, urgent: bool) {

}

fn serve(line: &mut VecDeque<String>) -> Option<String> {
    None // replace this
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
