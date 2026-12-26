#[derive(Debug, PartialEq)]
struct Options {
    name: String,
    loud: bool,
}

fn parse_args(args: &[String]) -> Result<Options, String> {
    Err(String::from("not written yet"))
}

fn run(words: &str) {
    let args: Vec<String> = words.split_whitespace().map(String::from).collect();
    match parse_args(&args) {
        Ok(options) => {
            if options.loud {
                println!("HELLO, {}", options.name.to_uppercase());
            } else {
                println!("Hello, {}", options.name);
            }
        }
        Err(e) => println!("Error: {e}"),
    }
}

fn main() {
    // On your own computer: env::args().skip(1).collect()
    run("Ada");
    run("--loud Alan");
    run("Ada --quiet");
    run("--loud");
}
