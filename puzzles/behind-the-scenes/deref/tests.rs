#[test] fn has_the_methods_of_text() { let t = Title("a b c".to_string()); assert_eq!(t.split_whitespace().count(), 3); }
#[test] fn fits_where_text_is_expected() { let t = Title("hey".to_string()); assert_eq!(shout(&t), "HEY!"); }
