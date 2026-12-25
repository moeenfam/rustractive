use climate::Thermostat;
#[test] fn cold_values_are_raised_to_5() { assert_eq!(Thermostat::new(-3.0).celsius(), 5.0); }
#[test] fn normal_values_are_kept() { assert_eq!(Thermostat::new(21.0).celsius(), 21.0); }
