#[test] fn counts_across_all_lists() { assert_eq!(count_even(&[vec![2, 4], vec![], vec![1, 6]]), 3); }
#[test] fn loses_nothing_under_pressure() { let lists: Vec<Vec<i32>> = (0..8).map(|_| (0..2000).collect()).collect(); assert_eq!(count_even(&lists), 8000); }
#[test] fn no_lists_give_0() { assert_eq!(count_even(&[]), 0); }
