fn at(name: &str) -> std::path::PathBuf { let p = std::env::temp_dir().join(format!("check-{name}-{}.txt", std::process::id())); let _ = std::fs::remove_file(&p); p }
#[test] fn creates_the_file() { let p = at("new"); add_note(&p, "a").unwrap(); let text = std::fs::read_to_string(&p).unwrap_or_default(); let _ = std::fs::remove_file(&p); assert_eq!(text, "a\n"); }
#[test] fn keeps_earlier_notes() { let p = at("old"); std::fs::write(&p, "a\n").unwrap(); add_note(&p, "b").unwrap(); let text = std::fs::read_to_string(&p).unwrap(); let _ = std::fs::remove_file(&p); assert_eq!(text, "a\nb\n"); }
#[test] fn reads_every_line() { let p = at("read"); std::fs::write(&p, "x\ny\n").unwrap(); let notes = read_notes(&p).unwrap(); let _ = std::fs::remove_file(&p); assert_eq!(notes, ["x", "y"]); }
#[test] fn a_missing_file_is_an_error() { assert!(read_notes(&at("none")).is_err()); }
