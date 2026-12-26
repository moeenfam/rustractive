fn on(name: &str) -> Vec<String> { let f = HashMap::from([("a", vec!["b", "c"]), ("b", vec!["d"]), ("c", vec!["d"]), ("x", vec!["y"])]); let mut on = BTreeSet::new(); switch_on(name, &f, &mut on); on.into_iter().collect() }
#[test] fn switches_on_the_feature_itself() { assert_eq!(on("d"), ["d"]); }
#[test] fn follows_every_step() { assert_eq!(on("a"), ["a", "b", "c", "d"]); }
#[test] fn leaves_the_others_off() { assert_eq!(on("x"), ["x", "y"]); }
