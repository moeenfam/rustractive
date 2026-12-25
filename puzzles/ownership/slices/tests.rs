#[test] fn hottest_handles_freezing_weather() { assert_eq!(hottest(&[-8, -2, -5]), -2); }
#[test] fn hottest_handles_one_day() { assert_eq!(hottest(&[7]), 7); }
#[test] fn username_stops_at_the_at_sign() { assert_eq!(username("ada@example.org"), "ada"); }
#[test] fn username_handles_text_without_an_at_sign() { assert_eq!(username("ada"), "ada"); }
