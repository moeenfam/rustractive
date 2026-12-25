#[test] fn counts_repeats() { assert_eq!(count_words("a b a a").get("a"), Some(&3)); }
#[test] fn has_one_entry_per_word() { assert_eq!(count_words("a b a a").len(), 2); }
#[test] fn empty_text_has_no_words() { assert_eq!(count_words("").len(), 0); }
