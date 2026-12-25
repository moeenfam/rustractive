#[test] fn ordinary_years_are_correct() { assert!(is_leap_year(2024)); assert!(!is_leap_year(2023)); }
#[test] fn centuries_are_correct() { assert!(!is_leap_year(2100)); assert!(is_leap_year(2400)); }
