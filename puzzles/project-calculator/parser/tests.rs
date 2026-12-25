#[test] fn multiplies_before_adding() { assert_eq!(Parser { tokens: vec![Number(2.0), Symbol('+'), Number(3.0), Symbol('*'), Number(4.0)], position: 0 }.expression(), Ok(14.0)); }
#[test] fn divides_from_left_to_right() { assert_eq!(Parser { tokens: vec![Number(8.0), Symbol('/'), Number(4.0), Symbol('/'), Number(2.0)], position: 0 }.expression(), Ok(1.0)); }
#[test] fn parentheses_must_be_closed() { assert!(Parser { tokens: vec![Symbol('('), Number(1.0)], position: 0 }.expression().is_err()); }
#[test] fn a_missing_number_is_an_error() { assert_eq!(Parser { tokens: vec![Number(1.0), Symbol('+')], position: 0 }.expression(), Err("expected a number".to_string())); }
