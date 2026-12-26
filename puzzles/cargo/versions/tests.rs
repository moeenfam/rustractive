#[test] fn allows_the_same_version() { assert!(allows((1, 2, 3), (1, 2, 3))); }
#[test] fn refuses_older_versions() { assert!(!allows((1, 2, 3), (1, 2, 2))); }
#[test] fn is_stricter_below_1_0() { assert!(allows((0, 2, 3), (0, 2, 9))); assert!(!allows((0, 2, 3), (1, 2, 3))); }
#[test] fn is_strictest_below_0_1() { assert!(allows((0, 0, 3), (0, 0, 3))); assert!(!allows((0, 0, 3), (0, 0, 4))); }
