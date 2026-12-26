#[test] fn finds_every_repeat() { assert_eq!(seen_again(&[1, 2, 1, 1]), [1, 1]); }
#[test] fn finds_nothing_when_all_are_different() { assert_eq!(seen_again(&[3, 1, 2]), []); }
#[test] fn gives_names_from_low_to_high_score() { assert_eq!(between(&BTreeMap::from([(30, "c".to_string()), (10, "a".to_string()), (20, "b".to_string())]), 0, 100), ["a", "b", "c"]); }
#[test] fn includes_both_ends_of_the_range() { assert_eq!(between(&BTreeMap::from([(1, "a".to_string()), (2, "b".to_string()), (3, "c".to_string()), (4, "d".to_string())]), 2, 3), ["b", "c"]); }
