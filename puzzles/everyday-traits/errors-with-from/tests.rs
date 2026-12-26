#[test] fn converts_the_error() { let e = "x".parse::<u32>().unwrap_err(); assert_eq!(OrderError::from(e.clone()), OrderError::NotANumber(e)); }
#[test] fn still_adds_up() { assert_eq!(total("1,2,3"), Ok(6)); }
#[test] fn still_reports_an_empty_order() { assert_eq!(total(""), Err(OrderError::Empty)); }
