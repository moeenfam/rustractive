#[test] fn percent_takes_a_share() { assert_eq!(Percent(25).apply(80), 60); }
#[test] fn fixed_never_goes_below_zero() { assert_eq!(Fixed(10).apply(4), 0); }
#[test] fn order_matters() { let d: Vec<Box<dyn Discount>> = vec![Box::new(Fixed(5)), Box::new(Percent(10))]; assert_eq!(checkout(105, &d), 90); }
