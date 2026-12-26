#[test] fn finds_the_loudest_of_one_kind() { assert_eq!(loudest_of_one_kind(&[Dog(1), Dog(8), Dog(2)]), 8); }
#[test] fn finds_the_loudest_of_a_mix() { assert_eq!(loudest_of_all(&[Box::new(Radio), Box::new(Dog(20)), Box::new(Dog(1))]), 20); }
#[test] fn nothing_makes_no_sound() { assert_eq!(loudest_of_one_kind::<Dog>(&[]), 0); assert_eq!(loudest_of_all(&[]), 0); }
