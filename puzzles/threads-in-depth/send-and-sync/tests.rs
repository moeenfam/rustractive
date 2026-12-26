#[test] fn runs_in_another_thread() { let here = thread::current().id(); assert_ne!(in_background(move || thread::current().id()), here); }
#[test] fn gives_back_the_result() { assert_eq!(in_background(|| vec![1, 2]), [1, 2]); }
