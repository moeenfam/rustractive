// Define Track here
struct Track {
    title: String,
    seconds: u32,
    liked: bool,
}

fn new_track(title: String, seconds: u32) -> Track {
    Track { title, seconds, liked: false }
}

fn main() {
    let mut track = new_track(String::from("Blue"), 185);
    track.liked = true;
    println!("{} / {}s / {}", track.title, track.seconds, track.liked);
}
