#[test] fn step_moves_forward_by_1() { assert_eq!(legs::step(-1), 0); }
#[test] fn drain_takes_5_away() { assert_eq!(battery::drain(12), 7); }
#[test] fn drain_stops_at_zero() { assert_eq!(battery::drain(3), 0); assert_eq!(battery::drain(5), 0); }
