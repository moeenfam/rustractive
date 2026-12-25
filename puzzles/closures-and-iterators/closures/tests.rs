#[test] fn adders_remember_their_amount() { let a = make_adder(5); let b = make_adder(-1); assert_eq!((a(1), b(1)), (6, 0)); }
#[test] fn apply_all_accepts_closures_that_capture() { let k = 3; assert_eq!(apply_all(&[1, 2], |n| n * k), vec![3, 6]); }
