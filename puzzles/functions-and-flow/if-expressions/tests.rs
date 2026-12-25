#[test] fn toddlers_are_free() { assert_eq!(ticket_price(3), 0); }
#[test] fn children_pay_8() { assert_eq!(ticket_price(4), 8); assert_eq!(ticket_price(17), 8); }
#[test] fn adults_pay_15() { assert_eq!(ticket_price(18), 15); assert_eq!(ticket_price(64), 15); }
#[test] fn seniors_pay_10() { assert_eq!(ticket_price(65), 10); }
