fn words(text: &str) -> Vec<String> { text.split_whitespace().map(String::from).collect() }
#[test] fn counts_in_both_halves() { assert_eq!(count_word(&words("a b a c a"), "a"), 3); }
#[test] fn works_with_one_word() { assert_eq!(count_word(&words("a"), "a"), 1); }
#[test] fn works_with_no_words() { assert_eq!(count_word(&[], "a"), 0); }
