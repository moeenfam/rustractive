#[test] fn adds_every_line() { assert_eq!(total("10\n20\n-5\n".as_bytes()), 25); }
#[test] fn skips_lines_that_are_not_numbers() { assert_eq!(total("a\n1\n\n1 2\n".as_bytes()), 1); }
#[test] fn ignores_spaces_around_numbers() { assert_eq!(total("  7  \n".as_bytes()), 7); }
#[test] fn no_input_gives_0() { assert_eq!(total("".as_bytes()), 0); }
