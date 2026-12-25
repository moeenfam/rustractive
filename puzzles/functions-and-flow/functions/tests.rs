#[test] fn freezing_point_is_32() { assert_eq!(to_fahrenheit(0.0), 32.0); }
#[test] fn minus_40_is_the_same_in_both() { assert_eq!(to_fahrenheit(-40.0).round(), -40.0); }
