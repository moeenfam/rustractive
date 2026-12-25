#[test] fn multiplies_the_sides() { assert_eq!(parse_size("10x10").ok(), Some(100)); }
#[test] fn rejects_bad_numbers() { assert!(parse_size("ax2").is_err()); }
