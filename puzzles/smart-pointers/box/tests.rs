#[test] fn a_leaf_is_its_own_sum() { assert_eq!(sum(&Leaf(9)), 9); }
#[test] fn adds_both_sides() { assert_eq!(sum(&Node(Box::new(Leaf(-4)), Box::new(Leaf(10)))), 6); }
