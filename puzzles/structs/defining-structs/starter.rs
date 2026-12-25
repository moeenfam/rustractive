// Define Track here


fn new_track(title: String, seconds: u32) -> Track {

}

fn main() {
    let mut track = new_track(String::from("Blue"), 185);
    track.liked = true;
    println!("{} / {}s / {}", track.title, track.seconds, track.liked);
}
