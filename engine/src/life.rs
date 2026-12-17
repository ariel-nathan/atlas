//! Civilian routines for the December 2026 Jerusalem scenario.
//!
//! Movement needs only `routine`, which is stateless and allocation free.
//! Inspecting a resident replays one small household to the requested second.
//! All numeric parameters are game choices, including ages and credits.

pub const DAY: u32 = 86_400;
pub const MONTH: u32 = 31 * DAY;
const HISTORY: usize = 10;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
#[repr(u8)]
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

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
#[repr(u8)]
pub enum Destination {
    Home,
    Work,
    Market,
    Park,
    Community,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
#[repr(u8)]
pub enum Job {
    Pupil,
    Student,
    Retired,
    Baker,
    Grocer,
    Barista,
    Librarian,
    Teacher,
    Gardener,
    Potter,
    Designer,
    Musician,
    Tailor,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
#[repr(u8)]
pub enum Interest {
    Reading,
    Cooking,
    Gardening,
    Music,
    Drawing,
}

/// Times are absolute local seconds from Dec 1 midnight, [started, until).
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct Routine {
    pub household: u32,
    pub activity: Activity,
    pub destination: Destination,
    pub started: u32,
    pub until: u32,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct Person {
    pub id: u32,
    pub household: u32,
    pub age: u32,
    pub job: Job,
    pub interest: Interest,
}

// A keyed integer mix avoids shared random state and floating point differences
// between native replay, Wasm and queries made in a different order.
fn draw(seed: u32, id: u32, stream: u32) -> u32 {
    let mut x = seed ^ id.wrapping_mul(0x9e37_79b9) ^ stream.wrapping_mul(0x85eb_ca6b);
    x = (x ^ (x >> 16)).wrapping_mul(0x7feb_352d);
    x = (x ^ (x >> 15)).wrapping_mul(0x846c_a68b);
    x ^ (x >> 16)
}

// Vary the partition of each quartet. The first member is always an adult.
// Looking up a household costs constant time even for a very large crowd.
fn home(seed: u32, id: u32) -> (u32, u32) {
    let base = id & !3;
    let sizes = match draw(seed, base, 1) % 6 {
        0 => [1, 3, 0],
        1 => [2, 2, 0],
        2 => [3, 1, 0],
        3 => [1, 1, 2],
        4 => [2, 1, 1],
        _ => [4, 0, 0],
    };
    let mut first = base;
    for n in sizes {
        if id - first < n {
            return (first, n);
        }
        first += n;
    }
    unreachable!()
}

fn person(seed: u32, id: u32) -> Person {
    use Job::*;
    let (household, capacity) = home(seed, id);
    let slot = id - household;
    let years = draw(seed, id, 2);
    let age = match (capacity, slot) {
        (1, _) => 20 + years % 61,
        (2, _) => 19 + years % 46,
        (_, 0 | 1) => 35 + years % 12,
        (_, 2) => 9 + years % 8,
        _ => 67 + years % 15,
    };
    let job = match age {
        0..=17 => Pupil,
        18..=24 if slot != 0 => Student,
        65.. => Retired,
        _ => [
            Baker, Grocer, Barista, Librarian, Teacher, Gardener, Potter, Designer, Musician,
            Tailor,
        ][(draw(seed, id, 3) % 10) as usize],
    };
    let interest = [
        Interest::Reading,
        Interest::Cooking,
        Interest::Gardening,
        Interest::Music,
        Interest::Drawing,
    ][(draw(seed, id, 4) % 5) as usize];
    Person {
        id,
        household,
        age,
        job,
        interest,
    }
}

#[derive(Clone, Copy)]
struct Slot {
    end: u32,
    activity: Activity,
    destination: Destination,
}

fn slot(minute: u32, activity: Activity, destination: Destination) -> Slot {
    Slot {
        end: minute * 60,
        activity,
        destination,
    }
}

const SLOTS: usize = 12;
const AFTERNOON: usize = 5;
const DINNER: usize = 8;
const EVENING: usize = 9;

// Calls use a shared stream for the two ends of each link. They never depend
// on finding another walker nearby or on a renderer deciding who is visible.
fn call(seed: u32, id: u32, day: u32) -> bool {
    draw(seed, id & !4, 100 + day).is_multiple_of(3)
}

fn plan(seed: u32, p: Person, day: u32) -> [Slot; SLOTS] {
    use Activity::*;
    use Destination as D;
    let weekday = (day + 2) % 7; // Sunday = 0, Dec 1 is a Tuesday.
    let friday = weekday == 5;
    let saturday = weekday == 6;
    let off = match p.job {
        Job::Retired => true,
        Job::Barista | Job::Musician => weekday == 1 || weekday == 2,
        Job::Baker | Job::Grocer => saturday || weekday == 3,
        _ => friday || saturday,
    };
    let early = !off && matches!(p.job, Job::Baker | Job::Grocer);
    let jitter = draw(seed, p.id, 200 + day);
    let wake = (if early {
        305
    } else if off {
        425
    } else {
        365
    }) + jitter % 51;
    let leave = wake + 75 + (jitter >> 6) % 46;
    let lunch = 690 + (jitter >> 12) % 61;
    let finish = 885 + (jitter >> 18) % 76;
    let dinner = 1_080 + draw(seed, p.household, 300 + day) % 85;
    let home_by = (1_035 + (jitter >> 25) % 105).min(dinner - 35);
    let bed = if p.age < 18 {
        1_320
    } else {
        1_325 + jitter % 60
    };

    let outing = match draw(seed, p.id, 400 + day) % 6 {
        0 => (Volunteer, D::Park),
        1 => (Errand, D::Community),
        2 => (Social, D::Community),
        3 => (Home, D::Home),
        _ => (Leisure, D::Park),
    };
    let duty = match p.job {
        _ if off => outing,
        Job::Pupil | Job::Student => (Study, D::Work),
        _ => (Work, D::Work),
    };
    // Friday buyers working a short shift shop after lunch, by 14:00.
    // A market visit can end without a purchase if the pantry is full.
    let buyer = p.id == p.household;
    let shop = buyer && !saturday && (friday || weekday % 2 == draw(seed, p.household, 5) % 2);
    let morning = if shop && friday && off {
        (Shop, D::Market)
    } else {
        duty
    };
    let noon = if matches!(morning.0, Work | Study) {
        D::Work
    } else {
        D::Home
    };
    let afternoon = if shop && friday && !off {
        (Shop, D::Market)
    } else if friday || off {
        (Home, D::Home)
    } else {
        duty
    };
    let finish = if afternoon.0 == Shop { 840 } else { finish };
    let late = if shop && !friday {
        (Shop, D::Market)
    } else if (friday || saturday) && jitter.is_multiple_of(2) {
        (Leisure, D::Park)
    } else if jitter.is_multiple_of(3) {
        (Social, D::Community)
    } else {
        (Home, D::Home)
    };
    // Vary evening departures by household, and returns by resident. Earlier
    // walks finish before the later cafe visits. Calls stay at home.
    let night = draw(seed, p.id, 600 + day);
    let evening = if call(seed, p.id, day) {
        slot(1_290, Social, D::Home)
    } else if day == 23 && p.interest == Interest::Music && p.age >= 18 {
        slot(1_320, Leisure, D::Community)
    } else if p.age >= 18 && night % 6 < 2 {
        slot(1_245 + (night >> 8) % 136, Social, D::Community)
    } else if p.age >= 18 && night % 6 == 2 {
        slot(1_245 + (night >> 8) % 31, Leisure, D::Park)
    } else {
        slot(1_290, Leisure, D::Home)
    };
    let bed = bed.max(evening.end / 60 + 30);
    [
        slot(wake, Sleep, D::Home),
        slot(wake + 35, Eat, D::Home),
        slot(leave, Home, D::Home),
        slot(lunch, morning.0, morning.1),
        slot(lunch + 45, Eat, noon),
        slot(finish, afternoon.0, afternoon.1),
        slot(home_by, late.0, late.1),
        slot(dinner, Home, D::Home),
        slot(dinner + 45, Eat, D::Home),
        evening,
        slot(bed, Home, D::Home),
        slot(1_440, Sleep, D::Home),
    ]
}

/// Destination is the intent for this whole interval, including the journey.
/// The routing engine owns position, walking time and arrival. Out-of-range
/// seconds saturate at the final scenario second. Life::seek rejects them.
pub fn routine(seed: u32, resident: u32, seconds: u32) -> Routine {
    let t = seconds.min(MONTH - 1);
    let p = person(seed, resident);
    let day = t / DAY;
    let mut start = day * DAY;
    let slots = plan(seed, p, day);
    for (i, s) in slots.iter().enumerate() {
        if slots
            .get(i + 1)
            .is_some_and(|n| n.activity == s.activity && n.destination == s.destination)
        {
            continue;
        }
        let until = day * DAY + s.end;
        if t < until {
            return Routine {
                household: p.household,
                activity: s.activity,
                destination: s.destination,
                started: start,
                until,
            };
        }
        start = until;
    }
    unreachable!()
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
#[repr(u8)]
pub enum Relation {
    Housemate,
    Partner,
    Parent,
    Child,
    Grandparent,
    Grandchild,
    Friend,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct Tie {
    pub id: u32,
    pub relation: Relation,
    pub contacts: u32,
}

fn kinship(seed: u32, p: Person, other: u32) -> Relation {
    use Relation::*;
    let first = p.household;
    match (p.id - first, other - first) {
        (0, 1) | (1, 0) => {
            if home(seed, first).1 == 2 && draw(seed, first, 6).is_multiple_of(2) {
                Housemate
            } else {
                Partner
            }
        }
        (2, 0 | 1) | (0, 3) => Parent,
        (0 | 1, 2) | (3, 0) => Child,
        (2, 3) => Grandparent,
        (3, 2) => Grandchild,
        _ => Housemate,
    }
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
#[repr(u8)]
pub enum Moment {
    Earnings,
    Study,
    Provisions,
    Garden,
    Dinner,
    Call,
    Project,
    Pastries,
    Concert,
    PantryEmpty,
    Reserve,
    ReadingGroup,
    Rest,
    Cafe,
    Walk,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct Memory {
    pub at: u32,
    pub moment: Moment,
    pub amount: u32,
    pub other: Option<u32>,
}

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub struct Household {
    pub id: u32,
    pub size: u32,
    pub credits: u32,
    pub servings: u32,
    pub opening_credits: u32,
    pub opening_servings: u32,
    pub income: u32,
    pub spending: u32,
    pub bought: u32,
    pub served: u32,
}

impl Household {
    fn new(seed: u32, id: u32, count: u32) -> Self {
        let size = home(seed, id).1.min(count - id);
        let credits = (40 + draw(seed, id, 7) % 36) * size;
        let servings = 9 * size;
        Self {
            id,
            size,
            credits,
            servings,
            opening_credits: credits,
            opening_servings: servings,
            ..Self::default()
        }
    }

    fn earn(&mut self, amount: u32) {
        self.credits += amount;
        self.income += amount;
    }

    fn shop(&mut self, seed: u32, day: u32) -> u32 {
        let price = 2 + draw(seed, self.id, 500 + day) % 2;
        let demand = (11 * self.size).saturating_sub(self.servings);
        let amount = demand.min(self.credits / price);
        self.spending += amount * price;
        self.credits -= amount * price;
        self.bought += amount;
        self.servings += amount;
        amount
    }

    fn eat(&mut self) -> bool {
        if self.servings == 0 {
            return false;
        }
        self.servings -= 1;
        self.served += 1;
        true
    }
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct Needs {
    pub energy: u32,
    pub satiety: u32,
    pub connection: u32,
}

#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Profile {
    pub person: Person,
    pub current: Routine,
    pub next: Option<Routine>,
    pub household: Household,
    pub needs: Needs,
    pub progress: u32,
    pub relationships: Vec<Tie>,
    pub history: Vec<Memory>,
}

// Fixed point throughout a replay. One displayed point is 3,600 internal
// units, so integer rates per hour remain independent of display cadence.
const POINT: u32 = 3_600;
struct Journal {
    energy: u32,
    satiety: u32,
    connection: u32,
    progress: u32,
    history: Vec<Memory>,
    dinners: u32,
    calls: u32,
    friend: Option<u32>,
}

impl Journal {
    fn new(seed: u32, p: Person, count: u32) -> Self {
        let other = p.id ^ 4;
        let friend =
            (other < count && (p.age < 18) == (person(seed, other).age < 18)).then_some(other);
        Self {
            energy: 38 * POINT,
            satiety: 78 * POINT,
            connection: 64 * POINT,
            progress: 0,
            history: Vec::with_capacity(HISTORY),
            dinners: 0,
            calls: 0,
            friend,
        }
    }

    fn needs(&self) -> Needs {
        Needs {
            energy: self.energy / POINT,
            satiety: self.satiety / POINT,
            connection: self.connection / POINT,
        }
    }

    fn elapse(&mut self, activity: Activity, seconds: u32) {
        use Activity::*;
        self.energy = match activity {
            Sleep => (self.energy + 11 * seconds).min(100 * POINT),
            Work | Volunteer | Study => self.energy.saturating_sub(5 * seconds),
            _ => self.energy.saturating_sub(3 * seconds),
        };
        self.satiety = self
            .satiety
            .saturating_sub(if activity == Sleep { 2 } else { 5 } * seconds);
        self.connection = match activity {
            Social | Volunteer => (self.connection + 7 * seconds).min(100 * POINT),
            Sleep => self.connection,
            _ => self.connection.saturating_sub(seconds),
        };
    }

    fn remember(&mut self, at: u32, moment: Moment, amount: u32, other: Option<u32>) {
        if self.history.len() == HISTORY {
            self.history.remove(0);
        }
        self.history.push(Memory {
            at,
            moment,
            amount,
            other,
        });
    }

    fn practice(&mut self, at: u32) {
        self.progress += 1;
        if self.progress.is_multiple_of(5) {
            self.remember(at, Moment::Project, self.progress, None);
        }
    }

    // A free evening can turn into a rest or an online get-together. These
    // choices respond to prior days without changing the planned home stop.
    fn free_evening(&mut self, at: u32) {
        if self.energy < 34 * POINT || self.satiety < 25 * POINT {
            self.energy = (self.energy + 10 * POINT).min(100 * POINT);
            self.remember(at, Moment::Rest, 0, None);
        } else if self.connection < 25 * POINT {
            self.connection += 20 * POINT;
            self.remember(at, Moment::ReadingGroup, 0, None);
        } else {
            self.practice(at);
        }
    }

    fn meal(&mut self, at: u32, served: bool, size: u32, dinner: bool) {
        if served {
            self.satiety = (self.satiety + 35 * POINT).min(100 * POINT);
        } else {
            self.remember(at, Moment::PantryEmpty, 0, None);
        }
        if dinner && size > 1 {
            self.dinners += 1;
            self.connection = (self.connection + 9 * POINT).min(100 * POINT);
            self.remember(at, Moment::Dinner, size, None);
        }
    }
}

fn wage(job: Job) -> u32 {
    use Job::*;
    match job {
        Pupil | Student | Retired => 0,
        Baker | Grocer | Barista => 18,
        Librarian | Teacher | Designer => 21,
        Gardener | Potter | Musician | Tailor => 19,
    }
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct Life {
    seed: u32,
    count: u32,
    seconds: u32,
}

impl Life {
    pub fn new(seed: u32, count: u32) -> Self {
        Self {
            seed,
            count,
            seconds: 0,
        }
    }

    /// Invalid times leave the current selection unchanged.
    pub fn seek(&mut self, seconds: u32) -> bool {
        if seconds >= MONTH {
            return false;
        }
        self.seconds = seconds;
        true
    }

    /// Reconstruct only the people sharing this budget. Contact times are
    /// symmetric by construction, so no global table of callbacks is needed.
    pub fn profile(&self, id: u32) -> Option<Profile> {
        if id >= self.count {
            return None;
        }
        let seed = self.seed;
        let p = person(seed, id);
        let mut h = Household::new(seed, p.household, self.count);
        let mut j = Journal::new(seed, p, self.count);
        let members: Vec<_> = (0..h.size).map(|n| person(seed, h.id + n)).collect();
        for day in 0..=self.seconds / DAY {
            self.replay_day(day, &members, id, &mut h, &mut j);
        }
        let mut relationships: Vec<_> = members
            .iter()
            .filter(|m| m.id != id)
            .map(|m| Tie {
                id: m.id,
                relation: kinship(seed, p, m.id),
                contacts: j.dinners,
            })
            .collect();
        if let Some(friend) = j.friend {
            relationships.push(Tie {
                id: friend,
                relation: Relation::Friend,
                contacts: j.calls,
            });
        }
        let current = routine(seed, id, self.seconds);
        let next = (current.until < MONTH).then(|| routine(seed, id, current.until));
        Some(Profile {
            person: p,
            current,
            next,
            household: h,
            needs: j.needs(),
            progress: j.progress,
            relationships,
            history: j.history,
        })
    }

    fn replay_day(
        &self,
        day: u32,
        members: &[Person],
        inspected: u32,
        h: &mut Household,
        j: &mut Journal,
    ) {
        let start = day * DAY;
        let elapsed = (self.seconds - start).min(DAY);
        let mut plans = [[slot(0, Activity::Home, Destination::Home); SLOTS]; 4];
        for (i, &p) in members.iter().enumerate() {
            plans[i] = plan(self.seed, p, day);
            // Retired residents draw from a fictional weekly reserve.
            if p.job == Job::Retired && day.is_multiple_of(7) {
                h.earn(60);
                if inspected == p.id {
                    j.remember(start, Moment::Reserve, 60, None);
                }
            }
        }
        // Merge at most four agendas in event time. Simultaneous events settle
        // in ascending ID order. Finish effects never leak across a seek.
        let mut cursor = [0; 4];
        while let Some(i) = (0..members.len())
            .filter(|&i| cursor[i] < SLOTS)
            .min_by_key(|&i| plans[i][cursor[i]].end)
        {
            let index = cursor[i];
            let s = plans[i][index];
            let from = if index == 0 {
                0
            } else {
                plans[i][index - 1].end
            };
            let p = members[i];
            let watching = inspected == p.id;
            if watching {
                j.elapse(s.activity, s.end.min(elapsed).saturating_sub(from));
            }
            if s.end > elapsed {
                cursor[i] = SLOTS;
                continue;
            }
            cursor[i] += 1;
            let at = start + s.end;
            let friday = (day + 2) % 7 == 5;
            match s.activity {
                Activity::Eat => {
                    let served = h.eat();
                    if watching {
                        j.meal(at, served, h.size, index == DINNER);
                    }
                }
                Activity::Shop => {
                    let bought = h.shop(self.seed, day);
                    if bought > 0 {
                        j.remember(at, Moment::Provisions, bought, Some(p.id));
                    }
                }
                Activity::Work if friday || index == AFTERNOON => {
                    let pay = if friday { wage(p.job) / 2 } else { wage(p.job) };
                    h.earn(pay);
                    if watching {
                        j.remember(at, Moment::Earnings, pay, None);
                        if p.job == Job::Baker && (3..=11).contains(&day) {
                            j.remember(at, Moment::Pastries, 0, None);
                        }
                    }
                }
                Activity::Study if watching && index == AFTERNOON => {
                    j.remember(at, Moment::Study, 0, None);
                }
                Activity::Volunteer if watching => {
                    j.remember(at, Moment::Garden, 0, None);
                    if p.interest == Interest::Gardening {
                        j.practice(at);
                    }
                }
                Activity::Social if watching && s.destination == Destination::Home => {
                    if let Some(friend) = j.friend {
                        j.calls += 1;
                        j.remember(at, Moment::Call, 0, Some(friend));
                    } else {
                        j.remember(at, Moment::ReadingGroup, 0, None);
                    }
                }
                Activity::Social if watching && index == EVENING => {
                    j.remember(at, Moment::Cafe, 0, None);
                }
                Activity::Leisure if watching && index == EVENING => match s.destination {
                    Destination::Community => {
                        j.remember(at, Moment::Concert, 0, None);
                        j.practice(at);
                    }
                    Destination::Park => j.remember(at, Moment::Walk, 0, None),
                    _ => j.free_evening(at),
                },
                _ => {}
            }
        }
    }
}

// Stable, versioned, little-endian word protocol. No Rust struct layout crosses
// the boundary. The scratch record is borrowed until the next life_* call.
#[cfg(any(target_arch = "wasm32", test))]
mod wire {
    use super::*;
    use std::cell::RefCell;

    const NONE: u32 = u32::MAX;
    const HEADER: usize = 32;
    const EVENTS: usize = HEADER + 4 * 3;
    const WORDS: usize = EVENTS + HISTORY * 4;
    const VERSION: u32 = 0x4c49_4601;

    thread_local! {
        static STATE: RefCell<(Life, [u32; WORDS])> = const {
            RefCell::new((Life { seed: 0, count: 0, seconds: 0 }, [0; WORDS]))
        };
    }

    #[unsafe(no_mangle)]
    pub extern "C" fn life_init(seed: u32, count: u32) -> u32 {
        STATE.with_borrow_mut(|(world, _)| *world = Life::new(seed, count));
        WORDS as u32
    }

    #[unsafe(no_mangle)]
    pub extern "C" fn life_seek(seconds: u32) -> u32 {
        STATE.with_borrow_mut(|(world, _)| world.seek(seconds) as u32)
    }

    #[unsafe(no_mangle)]
    pub extern "C" fn life_profile(id: u32) -> *const u32 {
        STATE.with_borrow_mut(|(world, out)| {
            let Some(p) = world.profile(id) else {
                return std::ptr::null();
            };
            let h = p.household;
            out[HEADER..].fill(0);
            out[..HEADER].copy_from_slice(&[
                VERSION,
                world.seed,
                world.seconds,
                id,
                p.person.age,
                p.person.job as u32,
                p.person.interest as u32,
                p.progress,
                p.needs.energy,
                p.needs.satiety,
                p.needs.connection,
                p.current.activity as u32,
                p.current.destination as u32,
                p.current.started,
                p.current.until,
                p.next.map_or(NONE, |r| r.activity as u32),
                p.next.map_or(NONE, |r| r.destination as u32),
                h.id,
                h.size,
                h.credits,
                h.servings,
                h.opening_credits,
                h.opening_servings,
                h.income,
                h.spending,
                h.bought,
                h.served,
                p.relationships.len() as u32,
                p.history.len() as u32,
                world.count,
                0,
                0,
            ]);
            let ties = out[HEADER..EVENTS].as_chunks_mut::<3>().0;
            for (chunk, tie) in ties.iter_mut().zip(&p.relationships) {
                *chunk = [tie.id, tie.relation as u32, tie.contacts];
            }
            let events = out[EVENTS..].as_chunks_mut::<4>().0;
            for (chunk, m) in events.iter_mut().zip(&p.history) {
                *chunk = [m.at, m.moment as u32, m.amount, m.other.unwrap_or(NONE)];
            }
            out.as_ptr()
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    const SEED: u32 = 0x4154_4c53;

    fn snapshot(id: u32, seconds: u32) -> Profile {
        let mut life = Life::new(SEED, 8192);
        assert!(life.seek(seconds));
        life.profile(id).unwrap()
    }

    #[test]
    fn every_interval_is_contiguous_and_allows_for_travel() {
        let mut seen = [false; 10];
        for id in (0..96).chain([u32::MAX - 1, u32::MAX]) {
            let p = person(SEED, id);
            for day in 0..31 {
                let mut at = day * DAY;
                let end = at + DAY;
                let mut meals = 0;
                while at < end {
                    let r = routine(SEED, id, at);
                    seen[r.activity as usize] = true;
                    assert_eq!(r.started, at);
                    assert_eq!(r.household, p.household);
                    assert_eq!(r, routine(SEED, id, r.until - 1));
                    assert!(r.until - at >= 1800 && r.until <= end);
                    if at.is_multiple_of(DAY) || r.until == end {
                        assert_eq!(
                            (r.activity, r.destination),
                            (Activity::Sleep, Destination::Home)
                        );
                    }
                    if r.activity == Activity::Shop {
                        assert_ne!((day + 2) % 7, 6);
                        if (day + 2) % 7 == 5 {
                            assert!(r.until - day * DAY <= 14 * 3600);
                        }
                    }
                    if r.activity == Activity::Eat {
                        meals += 1;
                    }
                    if p.age < 18 {
                        assert!(!matches!(r.activity, Activity::Work | Activity::Shop));
                    }
                    at = r.until;
                }
                assert_eq!(meals, 3);
            }
        }
        assert_eq!(seen, [true; 10]);
    }

    #[test]
    fn rewinding_and_query_order_preserve_the_complete_profile() {
        let mut w = Life::new(SEED, 8192);
        for at in [0, MONTH - 1, DAY, DAY - 1, 888_888, 0, MONTH - 1] {
            assert!(w.seek(at));
            for id in [17, 3, 5, 23, 0, 8191] {
                let p = w.profile(id).unwrap();
                assert_eq!(p, snapshot(id, at));
                assert_eq!(p.current, routine(SEED, id, at));
                assert_eq!(p.next.is_some(), p.current.until != MONTH);
                assert!(p.history.len() <= HISTORY);
                assert!(p.history.windows(2).all(|pair| pair[0].at <= pair[1].at));
                assert!(p.history.iter().all(|m| m.at <= at));
                assert!(
                    p.needs.energy <= 100 && p.needs.satiety <= 100 && p.needs.connection <= 100
                );
            }
        }
        assert!(!w.seek(MONTH));
        assert!(!w.seek(u32::MAX));
        assert_eq!(w.profile(2).unwrap(), snapshot(2, MONTH - 1));
        assert!(w.profile(8192).is_none());
        assert!(Life::new(SEED, 0).profile(0).is_none());
        assert_ne!(Life::new(SEED, 10).profile(1), Life::new(0, 10).profile(1));
    }

    #[test]
    fn partial_households_balance_and_ties_are_reciprocal() {
        use Relation::*;
        let mut seen = [false; 7];
        for count in [1, 2, 3, 7, 151] {
            let mut w = Life::new(SEED, count);
            w.seek(MONTH - 1);
            for id in 0..count {
                let p = w.profile(id).unwrap();
                let h = p.household;
                assert!((h.id..h.id + h.size).contains(&id));
                assert!(h.id + h.size <= count && h.size <= 4);
                assert!(person(SEED, h.id).age >= 18);
                assert_eq!(h.credits + h.spending, h.opening_credits + h.income);
                assert_eq!(h.servings + h.served, h.opening_servings + h.bought);
                assert!(h.income > 0 && h.spending > 0 && h.served > 0);
                assert!(h.served <= 3 * 31 * h.size);
                assert_eq!(
                    p.relationships
                        .iter()
                        .filter(|t| t.relation != Friend)
                        .count() as u32,
                    h.size - 1
                );
                for t in p.relationships {
                    seen[t.relation as usize] = true;
                    let q = w.profile(t.id).unwrap();
                    let other = q.relationships.iter().find(|r| r.id == id).unwrap();
                    let reverse = match t.relation {
                        Parent => Child,
                        Child => Parent,
                        Grandparent => Grandchild,
                        Grandchild => Grandparent,
                        same => same,
                    };
                    assert_eq!(other.relation, reverse);
                    assert_eq!(other.contacts, t.contacts);
                    if t.relation == Friend {
                        assert_ne!(h.id, q.household.id);
                        assert_eq!(p.person.age < 18, q.person.age < 18);
                    } else {
                        assert_eq!(h, q.household);
                        assert_eq!(t.contacts, 31);
                    }
                }
            }
        }
        assert_eq!(seen, [true; 7]);
    }

    #[test]
    fn completed_meals_shifts_and_purchases_have_exact_boundaries() {
        let day = plan(SEED, person(SEED, 0), 0);
        let breakfast = day[1].end;
        let before = snapshot(0, breakfast - 1);
        let after = snapshot(0, breakfast);
        assert!(after.needs.satiety > before.needs.satiety);
        assert!(after.household.served > before.household.served);
        assert!(snapshot(0, 6 * 3600).needs.energy > snapshot(0, 0).needs.energy);

        let shift = day[AFTERNOON].end;
        let after = snapshot(0, shift);
        assert!(after.household.income > snapshot(0, shift - 1).household.income);
        assert!(
            after
                .history
                .iter()
                .any(|m| m.at == shift && m.moment == Moment::Earnings)
        );

        let buyer = (0..128)
            .find(|&id| routine(SEED, id, 16 * 3600).activity == Activity::Shop)
            .unwrap();
        let end = routine(SEED, buyer, 16 * 3600).until;
        let a = snapshot(buyer, end - 1).household;
        let b = snapshot(buyer, end).household;
        assert!(b.credits < a.credits && b.servings > a.servings);
    }

    #[test]
    fn insufficient_credits_never_create_food_or_debt() {
        let mut h = Household {
            size: 3,
            credits: 1,
            ..Household::default()
        };
        assert_eq!(h.shop(SEED, 0), 0);
        assert!(!h.eat());
        assert_eq!(h.credits, 1);
        h.earn(10);
        let bought = h.shop(SEED, 1);
        assert!((3..=5).contains(&bought));
        for _ in 0..bought {
            assert!(h.eat());
        }
        assert!(!h.eat());
        assert_eq!(h.servings, 0);
        assert_eq!(h.credits + h.spending, 11);
    }

    #[test]
    fn both_friends_record_the_same_call_at_the_same_second() {
        let a = snapshot(0, 0);
        let b = a
            .relationships
            .iter()
            .find(|t| t.relation == Relation::Friend)
            .unwrap()
            .id;
        let day = (0..31).find(|&d| call(SEED, 0, d)).unwrap();
        let end = day * DAY + 21 * 3600 + 1800;
        for (id, other) in [(0, b), (b, 0)] {
            assert!(
                !snapshot(id, end - 1)
                    .history
                    .iter()
                    .any(|m| m.moment == Moment::Call)
            );
            let p = snapshot(id, end);
            assert!(
                p.history
                    .iter()
                    .any(|m| m.moment == Moment::Call && m.at == end && m.other == Some(other))
            );
        }
    }

    #[test]
    fn seasonal_details_are_date_and_activity_specific() {
        let baker = (0..1024)
            .find(|&id| person(SEED, id).job == Job::Baker)
            .unwrap();
        for day in [2, 3, 4, 5, 10, 11, 12] {
            let p = snapshot(baker, (day + 1) * DAY - 1);
            let current = p.history.iter().filter(|m| m.at / DAY == day);
            let paid = current.clone().any(|m| m.moment == Moment::Earnings);
            let baked = current.clone().any(|m| m.moment == Moment::Pastries);
            assert_eq!(baked, paid && (3..=11).contains(&day));
        }
        let concert = (0..128)
            .find(|&id| {
                let r = routine(SEED, id, 23 * DAY + 20 * 3600);
                (r.activity, r.destination) == (Activity::Leisure, Destination::Community)
            })
            .unwrap();
        let memory = |day| {
            snapshot(concert, (day + 1) * DAY - 1)
                .history
                .iter()
                .any(|m| m.at / DAY == day && m.moment == Moment::Concert)
        };
        assert!(!memory(22));
        assert!(memory(23));
        assert!(!memory(24));
    }

    #[test]
    fn evening_departures_are_staggered_and_calls_stay_at_home() {
        for hour in 18..=22 {
            let mut out = 0;
            for id in 0..512 {
                let r = routine(SEED, id, hour * 3600);
                if r.destination != Destination::Home {
                    out += 1;
                    if hour >= 19 {
                        assert!(person(SEED, id).age >= 18);
                        assert!(!call(SEED, id, 0));
                    }
                }
            }
            assert!((1..512).contains(&out));
        }
    }

    #[test]
    fn free_evenings_respond_to_recent_needs() {
        let mut j = Journal::new(SEED, person(SEED, 0), 128);
        j.energy = 30 * POINT;
        j.connection = 20 * POINT;
        j.free_evening(1);
        assert_eq!(j.history.last().unwrap().moment, Moment::Rest);
        assert_eq!(j.needs().energy, 40);
        j.free_evening(2);
        assert_eq!(j.history.last().unwrap().moment, Moment::ReadingGroup);
        assert_eq!(j.needs().connection, 40);
        assert_eq!(j.progress, 0);
        j.free_evening(3);
        assert_eq!(j.progress, 1);
    }

    #[test]
    fn exported_world_validates_times_and_ids() {
        assert_eq!(wire::life_init(SEED, 32), 84);
        assert_eq!(wire::life_seek(MONTH - 1), 1);
        assert!(!wire::life_profile(31).is_null());
        assert!(wire::life_profile(32).is_null());
        assert_eq!(wire::life_seek(MONTH), 0);
    }
}
