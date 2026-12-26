use std::rc::Rc;
#[test] fn pops_from_the_end() { let mut v = MyVec::new(); v.push(1); v.push(2); assert_eq!([v.pop(), v.pop(), v.pop()], [Some(2), Some(1), None]); }
#[test] fn can_be_used_again_after_pop() { let mut v = MyVec::new(); v.push("a".to_string()); v.pop(); v.push("b".to_string()); assert_eq!(v[0], "b"); }
#[test] fn drops_every_value_once() { let shared = Rc::new(()); let mut v = MyVec::new(); for _ in 0..10 { v.push(Rc::clone(&shared)); } let one = v.pop(); assert_eq!(Rc::strong_count(&shared), 11); drop(v); assert_eq!(Rc::strong_count(&shared), 2); drop(one); assert_eq!(Rc::strong_count(&shared), 1); }
