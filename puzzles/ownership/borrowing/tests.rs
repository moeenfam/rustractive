#[test] fn accepts_borrowed_text() { assert_eq!(count_letters("hello"), 5); }
#[test] fn counts_empty_text() { assert_eq!(count_letters(""), 0); }
#[test] fn counts_letters_not_bytes() { assert_eq!(count_letters("café"), 4); }
