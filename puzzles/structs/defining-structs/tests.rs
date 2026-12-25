#[test] fn new_tracks_keep_their_details() { let t = new_track(String::from("A"), 9); assert_eq!(t.title, "A"); assert_eq!(t.seconds, 9); }
#[test] fn new_tracks_are_not_liked() { assert!(!new_track(String::from("A"), 9).liked); }
