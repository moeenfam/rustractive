#[test] fn no_threads_means_zero() { assert_eq!(count_up(0, 10), 0); }
#[test] fn no_updates_are_lost() { assert_eq!(count_up(4, 500), 2000); }
