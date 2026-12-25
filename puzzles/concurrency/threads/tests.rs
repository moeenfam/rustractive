#[test] fn keeps_the_order() { assert_eq!(parallel_sums((0..5).map(|n| vec![n, n]).collect()), vec![0, 2, 4, 6, 8]); }
