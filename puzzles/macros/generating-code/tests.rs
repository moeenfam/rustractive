units!(Second => "s", Volt => "V", Gram => "g");
#[test] fn works_for_any_number_of_units() { assert_eq!(format!("{} {} {}", Second(1.0), Volt(2.0), Gram(0.5)), "1 s 2 V 0.5 g"); }
