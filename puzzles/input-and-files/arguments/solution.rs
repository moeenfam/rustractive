#[derive(Debug, PartialEq)]
struct Options {
    name: String,
    loud: bool,
}

fn parse_args(args: &[String]) -> Result<Options, String> {
    let mut name = None;
    let mut loud = false;
    for arg in args {
        if arg == "--loud" {
            loud = true;
        } else if arg.starts_with("--") {
            return Err(format!("unknown option {arg}"));
        } else {
            name = Some(arg.clone());
        }
    }
    let name = name.ok_or(String::from("missing name"))?;
    Ok(Options { name, loud })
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
