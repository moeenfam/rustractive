#[test] fn trims_both_parts() { assert_eq!(parse("  size=  12 "), Some(Setting { key: "size", value: "12" })); }
#[test] fn needs_an_equals_sign() { assert_eq!(parse("size 12"), None); }
