struct Cow;
impl Animal for Cow { fn name(&self) -> String { "Bess".to_string() } fn sound(&self) -> String { "moo".to_string() } }
#[test] fn describe_also_works_for_a_cow_named_Bess_that_says_moo() { assert_eq!(Cow.describe(), "Bess says moo"); }
