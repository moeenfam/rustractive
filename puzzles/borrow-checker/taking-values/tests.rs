fn inbox() -> Inbox { Inbox { name: "a".to_string(), messages: vec!["m".to_string()], draft: Some("d".to_string()) } }
#[test] fn empties_the_inbox() { let mut i = inbox(); assert_eq!(i.empty(), ["m"]); assert!(i.messages.is_empty()); }
#[test] fn moves_messages_without_copying() { let mut i = inbox(); let place = i.messages.as_ptr(); assert_eq!(i.empty().as_ptr(), place); }
#[test] fn sends_a_draft_once() { let mut i = inbox(); assert_eq!(i.send(), Some("d".to_string())); assert_eq!(i.send(), None); }
#[test] fn renames() { let mut i = inbox(); assert_eq!(i.rename("b"), "a"); assert_eq!(i.name, "b"); }
