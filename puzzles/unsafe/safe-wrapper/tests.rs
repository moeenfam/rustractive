#[test] fn gives_both_halves() { let mut n = [1, 2, 3]; let (a, b) = split_in_two(&mut n, 1); assert_eq!((a.to_vec(), b.to_vec()), (vec![1], vec![2, 3])); }
#[test] fn may_split_at_the_ends() { let mut n = [1, 2]; assert_eq!(split_in_two(&mut n, 0).0.len(), 0); assert_eq!(split_in_two(&mut n, 2).1.len(), 0); }
#[test] fn stops_when_at_is_too_large() { let r = std::panic::catch_unwind(|| { let mut n = [1, 2]; split_in_two(&mut n, 3).0.len() }); let why = r.unwrap_err(); assert_ne!(why.downcast_ref::<&str>(), Some(&"attempt to subtract with overflow"), "check `at` before you subtract"); }
