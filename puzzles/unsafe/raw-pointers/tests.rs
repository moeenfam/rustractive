#[test] fn reads_the_first_and_the_last() { assert_eq!(read_at(&[7, 8, 9], 0), Some(7)); assert_eq!(read_at(&[7, 8, 9], 2), Some(9)); }
#[test] fn stops_right_after_the_end() { assert_eq!(read_at(&[7, 8, 9][..2], 2), None); }
#[test] fn an_empty_list_has_nothing() { assert_eq!(read_at(&[], 0), None); }
