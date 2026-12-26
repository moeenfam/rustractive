#[test] fn adds_two_baskets() { assert_eq!(Basket { apples: 1, pears: 2 } + Basket { apples: 10, pears: 20 }, Basket { apples: 11, pears: 22 }); }
#[test] fn starts_empty() { assert_eq!(Basket::default(), Basket { apples: 0, pears: 0 }); }
#[test] fn adds_up_many() { assert_eq!(total(&[Basket { apples: 1, pears: 1 }; 5]), Basket { apples: 5, pears: 5 }); }
