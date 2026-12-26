#[test] fn doubles_its_room() { let mut v = MyVec::with_capacity(1); let mut seen = Vec::new(); for n in 0..5 { v.push(n); seen.push(v.capacity); } assert_eq!(seen, [1, 2, 4, 4, 8]); }
#[test] fn keeps_everything_when_it_grows() { let mut v = MyVec::with_capacity(1); for n in 0..1000 { v.push(n.to_string()); } assert!(v.as_slice().iter().enumerate().all(|(i, text)| *text == i.to_string())); assert_eq!(v.length, 1000); }
#[test] fn does_not_grow_too_early() { let mut v = MyVec::with_capacity(2); v.push('a'); v.push('b'); assert_eq!(v.capacity, 2); }
