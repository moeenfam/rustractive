#[test] fn a_tie_returns_the_first() { assert_eq!(more_urgent("one!", "two!"), "one!"); }
#[test] fn can_return_either_one() { assert_eq!(more_urgent("now!!", "later"), "now!!"); }
