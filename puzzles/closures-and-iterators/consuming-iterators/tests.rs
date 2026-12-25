#[test] fn total_cost_of_nothing_is_zero() { assert_eq!(total_cost(&[], &[]), 0); }
#[test] fn total_cost_uses_every_pair() { assert_eq!(total_cost(&[1, 2, 3], &[4, 5, 6]), 32); }
#[test] fn longest_word_of_empty_text_is_zero() { assert_eq!(longest_word(""), 0); }
#[test] fn longest_word_counts_characters() { assert_eq!(longest_word("café crème"), 5); }
