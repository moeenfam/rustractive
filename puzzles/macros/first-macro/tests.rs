#[test] fn greets_without_a_name() { assert_eq!(greet!(), "Hello!"); }
#[test] fn greets_by_name() { let name = String::from("Bo"); assert_eq!(greet!(name), "Hello, Bo!"); }
#[test] fn accepts_any_expression() { assert_eq!(greet!(1 + 2), "Hello, 3!"); }
