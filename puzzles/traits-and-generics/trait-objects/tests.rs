#[test] fn a_book_costs_its_price() { assert_eq!(Book(15).price(), 15); }
#[test] fn apples_cost_3_per_kilo() { assert_eq!(Apples(4).price(), 12); }
#[test] fn adds_up_a_mixed_cart() { let cart: Vec<Box<dyn Item>> = vec![Box::new(Apples(5)), Box::new(Book(7))]; assert_eq!(total_price(&cart), 22); }
#[test] fn an_empty_cart_costs_nothing() { assert_eq!(total_price(&[]), 0); }
