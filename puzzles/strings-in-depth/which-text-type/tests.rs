#[test] fn only_reads_the_text() { let read: fn(&str) -> bool = is_shouting; assert!(read("HEY")); assert!(!read("Hey")); }
#[test] fn returns_a_part_of_the_text() { let text = String::from("one two"); let word: &str = first_word(&text); assert_eq!(word.as_ptr(), text.as_ptr()); assert_eq!(word, "one"); }
#[test] fn names_every_size() { assert_eq!([size_name(9), size_name(10), size_name(100)], ["small", "medium", "large"]); }
