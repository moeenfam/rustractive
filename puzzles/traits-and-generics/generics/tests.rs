#[test] fn works_with_numbers() { let mut s = Stack::new(); s.push(1); s.push(2); let first = s.pop(); let second = s.pop(); assert_eq!((first, second), (Some(2), Some(1))); }
#[test] fn popping_an_empty_stack_gives_none() { let mut s: Stack<String> = Stack::new(); assert_eq!(s.pop(), None); assert_eq!(s.len(), 0); }
