#[test] fn joins_words() { assert_eq!(join(&["a", "b", "c"]), "a, b, c"); }
#[test] fn one_word_has_no_separator() { assert_eq!(join(&["a"]), "a"); }
#[test] fn no_words_give_an_empty_text() { assert_eq!(join(&[]), ""); }
#[test] fn makes_exactly_enough_room() { let line = join(&["one", "two", "three", "four", "five"]); assert_eq!(line.capacity(), line.len()); }
