#[test] fn starts_empty_with_room() { let v = MyVec::<u8>::with_capacity(3); assert_eq!((v.length, v.capacity), (0, 3)); assert!(!v.start.is_null()); }
#[test] fn keeps_values_in_order() { let mut v = MyVec::with_capacity(3); for n in [7_u64, 8, 9] { v.push(n); } assert_eq!([v.get(0), v.get(1), v.get(2), v.get(3)], [Some(&7), Some(&8), Some(&9), None]); }
#[test] fn stops_when_it_is_full() { let r = std::panic::catch_unwind(|| { let mut v = MyVec::with_capacity(1); v.push(1); v.push(2); }); let full = r.unwrap_err(); assert_eq!(full.downcast_ref::<&str>(), Some(&"the list is full")); }
