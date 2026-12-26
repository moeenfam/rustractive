use std::mem;

struct Inbox {
    name: String,
    messages: Vec<String>,
    draft: Option<String>,
}

impl Inbox {
    fn empty(&mut self) -> Vec<String> {
        mem::take(&mut self.messages)
    }

    fn send(&mut self) -> Option<String> {
        self.draft.take()
    }

    fn rename(&mut self, name: &str) -> String {
        mem::replace(&mut self.name, String::from(name))
    }
}

fn main() {
    let mut inbox = Inbox {
        name: String::from("work"),
        messages: vec![String::from("Hi"), String::from("Lunch?")],
        draft: Some(String::from("On my way")),
    };
    println!("{:?}", inbox.empty());
    println!("{:?}", inbox.send());
    println!("{:?}", inbox.send());
    let old = inbox.rename("home");
    println!("{old} became {}", inbox.name);
}
