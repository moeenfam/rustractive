#[test] fn north_turns_to_east() { assert_eq!(turn_right(Direction::North), Direction::East); }
#[test] fn east_turns_to_south() { assert_eq!(turn_right(Direction::East), Direction::South); }
#[test] fn south_turns_to_west() { assert_eq!(turn_right(Direction::South), Direction::West); }
