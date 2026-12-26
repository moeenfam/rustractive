#[test] fn adds_any_number_of_values() { assert_eq!(sum!(), 0); assert_eq!(sum!(5), 5); assert_eq!(sum!(1, 2 * 3, 4), 11); }
#[test] fn makes_a_list_of_strings() { let w: Vec<String> = words!("a", "b", "c"); assert_eq!(w, ["a", "b", "c"]); }
