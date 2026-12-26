#[test] fn picks_the_newest() { assert_eq!(newest_for_all(&[(1, 0, 0), (1, 10, 0), (1, 9, 0)], &[(1, 0, 0)]), Some((1, 10, 0))); }
#[test] fn suits_everyone() { assert_eq!(newest_for_all(&[(0, 3, 1), (0, 3, 5), (0, 4, 0)], &[(0, 3, 0), (0, 3, 4)]), Some((0, 3, 5))); }
#[test] fn may_find_nothing() { assert_eq!(newest_for_all(&[(1, 0, 0)], &[(1, 1, 0)]), None); }
