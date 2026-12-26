fn parse(words: &str) -> Result<Options, String> { parse_args(&words.split_whitespace().map(String::from).collect::<Vec<_>>()) }
#[test] fn reads_a_name() { assert_eq!(parse("Bo"), Ok(Options { name: "Bo".to_string(), loud: false })); }
#[test] fn takes_the_option_after_the_name() { assert_eq!(parse("Bo --loud"), Ok(Options { name: "Bo".to_string(), loud: true })); }
#[test] fn takes_the_option_before_the_name() { assert_eq!(parse("--loud Bo"), Ok(Options { name: "Bo".to_string(), loud: true })); }
#[test] fn refuses_unknown_options() { assert_eq!(parse("Bo --fast"), Err("unknown option --fast".to_string())); }
#[test] fn needs_a_name() { assert_eq!(parse(""), Err("missing name".to_string())); }
