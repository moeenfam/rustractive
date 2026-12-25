#[test] fn add_bonus_changes_the_score() { let mut s = 1; add_bonus(&mut s, 2); assert_eq!(s, 3); }
#[test] fn sign_appends_the_name() { let mut l = String::from("Hi"); sign(&mut l); assert_eq!(l, "Hi - Ada"); }
