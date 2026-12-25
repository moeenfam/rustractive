#[test] fn multiplies_by_negative_numbers() { assert_eq!(calculate("2 * -3"), Ok(-6.0)); }
#[test] fn negates_parentheses() { assert_eq!(calculate("-(1 + 2) * 3"), Ok(-9.0)); }
#[test] fn multiplying_by_zero_is_fine() { assert_eq!(calculate("5 * 0"), Ok(0.0)); }
#[test] fn rejects_a_stray_parenthesis() { assert_eq!(calculate("1 + 2)"), Err("unexpected input".to_string())); }
#[test] fn rejects_empty_text() { assert!(calculate("").is_err()); }
