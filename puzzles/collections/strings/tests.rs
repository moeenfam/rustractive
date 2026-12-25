#[test] fn handles_extra_spaces() { assert_eq!(initials("  grace   hopper "), "GH"); }
#[test] fn handles_empty_text() { assert_eq!(initials(""), ""); }
