type Version = (u32, u32, u32);

fn allows(wanted: Version, found: Version) -> bool {
    let same = if wanted.0 > 0 {
        found.0 == wanted.0
    } else if wanted.1 > 0 {
        (found.0, found.1) == (0, wanted.1)
    } else {
        found == wanted
    };
    found >= wanted && same
}

fn newest_for_all(available: &[Version], wanted: &[Version]) -> Option<Version> {
    let mut best = None;
    for v in available {
        if wanted.iter().all(|w| allows(*w, *v)) && Some(*v) > best {
            best = Some(*v);
        }
    }
    best
}

fn main() {
    let available = [(1, 2, 0), (1, 4, 2), (1, 3, 7), (2, 0, 0)];
    println!("{:?}", newest_for_all(&available, &[(1, 2, 0), (1, 3, 0)]));
    println!("{:?}", newest_for_all(&available, &[(1, 2, 0), (2, 0, 0)]));
}
