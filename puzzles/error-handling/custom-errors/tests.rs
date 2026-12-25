#[test] fn ten_characters_are_allowed() { assert_eq!(check_username("abcdefghij"), Ok(())); }
#[test] fn eleven_characters_are_too_long() { assert_eq!(check_username("abcdefghijk"), Err(NameError::TooLong(11))); }
#[test] fn empty_names_are_rejected() { assert_eq!(check_username(""), Err(NameError::Empty)); }
#[test] fn counts_characters_not_bytes() { assert_eq!(check_username("éééééééééé"), Ok(())); }
