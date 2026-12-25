#[test] fn can_empty_the_account() { assert_eq!(withdraw(10, 10), Ok(0)); }
#[test] fn reports_the_missing_amount() { assert_eq!(withdraw(10, 11), Err(String::from("short by 1"))); }
