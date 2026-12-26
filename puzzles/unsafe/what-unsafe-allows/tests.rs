#[test] fn turns_ascii_into_text() { assert_eq!(ascii_text(b"ok go"), Some("ok go")); }
#[test] fn refuses_everything_else() { assert_eq!(ascii_text("é".as_bytes()), None); assert_eq!(ascii_text(&[128]), None); }
