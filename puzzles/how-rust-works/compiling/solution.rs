const FRAMES_PER_SECOND: u32 = 24;
const FRAMES_PER_MINUTE: u32 = FRAMES_PER_SECOND * 60;

// The compiler checks this before there is a program at all
const _: () = assert!(FRAMES_PER_MINUTE == 1440);

fn frames_in(minutes: u32) -> u32 {
    minutes * FRAMES_PER_MINUTE
}

fn main() {
    println!("{}", frames_in(90));
}
