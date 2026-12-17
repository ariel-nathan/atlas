//! Standalone synthetic day. Its `routine` signature also accepts the
//! dedicated life model at integration time by importing it as `schedule`.
use crate::mix;

#[repr(u8)]
#[derive(Clone, Copy)]
pub enum Activity {
    Sleep,
    Home,
    Work,
    Study,
    Shop,
    Social,
    Leisure,
    Eat,
    Errand,
    Volunteer,
}

#[repr(u8)]
#[derive(Clone, Copy)]
pub enum Destination {
    Home,
    Work,
    Market,
    Park,
    Community,
}

pub struct Routine {
    pub household: u32,
    pub activity: Activity,
    pub destination: Destination,
    pub started: u32,
    pub until: u32,
}

pub fn routine(seed: u32, resident: u32, seconds: u32) -> Routine {
    use Activity as A;
    use Destination as D;
    let day = seconds / 86_400 * 86_400;
    let profile = mix(seed ^ resident);
    let duty = match profile % 10 {
        0 | 1 => A::Study,
        2 => A::Volunteer,
        _ => A::Work,
    };
    let shift = (profile >> 8) % 7_200;
    let stop = if profile & 4 == 0 { A::Shop } else { A::Errand };
    let visit = if profile & 8 == 0 {
        (A::Social, D::Community)
    } else {
        (A::Leisure, D::Park)
    };
    // Local seconds. Variation in starts and stops avoids a synchronized shift.
    let mut started = day;
    let mut activity = A::Sleep;
    let mut destination = D::Home;
    for (time, next, place) in [
        (18_000 + shift, A::Home, D::Home),
        (22_500 + shift, duty, D::Work),
        (39_600 + shift, A::Eat, D::Market),
        (43_200 + shift, duty, D::Work),
        (53_100 + shift, stop, D::Market),
        (57_600 + shift, visit.0, visit.1),
        (63_000 + shift, A::Eat, D::Home),
        (67_500 + shift, A::Social, D::Community),
        (72_900 + shift, A::Home, D::Home),
        (76_500 + shift, A::Sleep, D::Home),
        (86_400, A::Sleep, D::Home),
    ] {
        if seconds < day + time {
            return Routine {
                household: resident / 3 * 3,
                activity,
                destination,
                started,
                until: day + time,
            };
        }
        (activity, destination, started) = (next, place, day + time);
    }
    unreachable!()
}
