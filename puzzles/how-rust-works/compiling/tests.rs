#[test] fn one_minute_is_1440_frames() { assert_eq!(frames_in(1), 1440); }
#[test] fn no_minutes_is_no_frames() { assert_eq!(frames_in(0), 0); }
