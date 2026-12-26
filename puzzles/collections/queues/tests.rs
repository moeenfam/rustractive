#[test] fn joins_at_the_back() { let mut line = VecDeque::new(); join(&mut line, "a", false); join(&mut line, "b", false); assert_eq!(line, ["a", "b"]); }
#[test] fn urgent_customers_go_first() { let mut line = VecDeque::new(); join(&mut line, "a", false); join(&mut line, "b", true); assert_eq!(line, ["b", "a"]); }
#[test] fn serves_the_front_and_removes_it() { let mut line = VecDeque::from(["a".to_string(), "b".to_string()]); assert_eq!(serve(&mut line), Some("a".to_string())); assert_eq!(line, ["b"]); }
#[test] fn an_empty_line_gives_none() { assert_eq!(serve(&mut VecDeque::new()), None); }
