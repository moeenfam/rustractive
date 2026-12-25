#[test] fn finds_the_first_match() { assert_eq!(find_position(&[4, 6, 6], 6), Some(1)); }
#[test] fn returns_none_when_missing() { assert_eq!(find_position(&[], 6), None); }
#[test] fn describes_both_cases() { assert_eq!(describe(Some(0)), "found at 0"); assert_eq!(describe(None), "not found"); }
