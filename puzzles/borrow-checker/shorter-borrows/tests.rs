#[test] fn adds_the_length_of_the_longest() { let mut l = vec!["a".to_string(), "abcd".to_string(), "abc".to_string()]; add_length(&mut l); assert_eq!(l, ["a", "abcd", "abc", "4 letters"]); }
