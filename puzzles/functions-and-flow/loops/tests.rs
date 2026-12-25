#[test] fn sum_to_zero_is_zero() { assert_eq!(sum_to(0), 0); }
#[test] fn sum_to_100_is_5050() { assert_eq!(sum_to(100), 5050); }
#[test] fn halving_100_takes_7_steps() { assert_eq!(countdown_steps(100), 7); }
#[test] fn zero_takes_no_steps() { assert_eq!(countdown_steps(0), 0); }
