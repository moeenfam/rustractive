#[test] fn finds_the_first_square_over_the_limit() { assert_eq!(first_over(&[5, 9, 2], 30, &mut 0), Some(81)); }
#[test] fn stops_at_the_answer() { let mut steps = 0; first_over(&[9, 1, 1, 1], 10, &mut steps); assert_eq!(steps, 1); }
#[test] fn may_find_nothing() { let mut steps = 0; assert_eq!(first_over(&[1, 2], 100, &mut steps), None); assert_eq!(steps, 2); }
