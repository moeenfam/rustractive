#[test] fn reads_every_symbol() { assert_eq!(tokenize("+-*/()"), Ok("+-*/()".chars().map(Token::Symbol).collect())); }
#[test] fn works_without_spaces() { assert_eq!(tokenize("7*8"), Ok(vec![Token::Number(7.0), Token::Symbol('*'), Token::Number(8.0)])); }
#[test] fn rejects_letters() { assert_eq!(tokenize("2 + x"), Err("unexpected character: x".to_string())); }
#[test] fn rejects_malformed_numbers() { assert!(tokenize("1.2.3").is_err()); }
