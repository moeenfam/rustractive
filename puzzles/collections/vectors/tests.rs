#[test] fn evens_keeps_the_order() { assert_eq!(evens(&[8, 1, 2]), vec![8, 2]); }
#[test] fn evens_of_nothing_is_empty() { assert_eq!(evens(&[]), Vec::<i32>::new()); }
#[test] fn double_all_changes_the_vector() { let mut v = vec![-1, 5]; double_all(&mut v); assert_eq!(v, vec![-2, 10]); }
