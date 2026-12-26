#[test] fn counts_characters_not_bytes() { assert_eq!(first_chars("ééé", 1), "é"); }
#[test] fn may_take_none() { assert_eq!(first_chars("abc", 0), ""); }
#[test] fn may_take_all() { assert_eq!(first_chars("abc", 3), "abc"); }
