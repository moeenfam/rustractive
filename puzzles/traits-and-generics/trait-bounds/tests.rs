#[test] fn works_for_characters() { assert_eq!(in_order('z', 'a'), ('a', 'z')); }
#[test] fn works_for_text_that_owns_its_memory() { assert_eq!(in_order(String::from("b"), String::from("a")), (String::from("a"), String::from("b"))); }
#[test] fn equal_values_stay_as_they_are() { assert_eq!(in_order(4, 4), (4, 4)); }
