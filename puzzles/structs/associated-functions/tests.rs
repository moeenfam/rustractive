#[test] fn new_accounts_are_empty() { assert_eq!(Account::new("A").balance, 0); }
#[test] fn deposits_add_up() { let mut a = Account::new("A"); a.deposit(5); a.deposit(7); assert_eq!(a.balance, 12); }
#[test] fn summary_shows_owner_and_balance() { assert_eq!(Account::new("Bo").summary(), "Bo: 0"); }
