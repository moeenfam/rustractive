#[test] fn sees_the_same_place() { let a = String::from("x"); assert!(same_place(a.as_ptr(), &a)); }
#[test] fn sees_a_different_place() { let a = String::from("x"); let b = a.clone(); assert!(!same_place(a.as_ptr(), &b)); }
