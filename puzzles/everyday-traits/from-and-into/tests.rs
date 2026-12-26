#[test] fn adds_hours_and_minutes() { assert_eq!(Minutes::from((2, 15)).0, 135); }
#[test] fn works_with_into() { let m: Minutes = (0, 45).into(); assert_eq!(m.0, 45); }
#[test] fn turns_minutes_into_text() { assert_eq!(String::from(Minutes(59)), "0h 59m"); }
