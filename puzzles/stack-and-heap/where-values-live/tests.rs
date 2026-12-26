#[test] fn measures_any_type() { assert_eq!(on_stack(&1_u64), 8); assert_eq!(on_stack(&[0_u8; 100]), 100); }
#[test] fn counts_the_room_not_the_length() { let text = String::with_capacity(50); assert_eq!(on_heap(&text), text.capacity()); }
#[test] fn an_empty_text_has_no_heap_part() { assert_eq!(on_heap(&String::new()), 0); }
