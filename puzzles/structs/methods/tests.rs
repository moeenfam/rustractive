#[test] fn free_is_the_space_left() { assert_eq!(Tank { capacity: 9, level: 4 }.free(), 5); }
#[test] fn fill_raises_the_level() { let mut t = Tank { capacity: 10, level: 1 }; t.fill(5); assert_eq!(t.level, 6); }
#[test] fn fill_stops_at_the_capacity() { let mut t = Tank { capacity: 10, level: 8 }; t.fill(5); assert_eq!(t.level, 10); }
#[test] fn an_exact_fit_counts() { let full = Tank { capacity: 3, level: 3 }; let empty = Tank { capacity: 3, level: 0 }; assert!(full.fits_into(&empty)); }
