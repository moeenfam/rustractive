#[test] fn applies_the_discount() { assert_eq!(total_price(Some(20), Some(5)), 15); }
#[test] fn no_price_means_zero() { assert_eq!(total_price(None, None), 0); }
