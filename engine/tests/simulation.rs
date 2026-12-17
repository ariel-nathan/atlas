use atlas::{Engine, Error, MAX_RESIDENTS, PERIOD, SEED, Segment, Surface};

fn path(a: [f32; 2], b: [f32; 2]) -> Segment {
    Segment {
        a,
        b,
        width: 2.0,
        surface: Surface::Foot,
    }
}

fn streets() -> [Segment; 6] {
    [
        path([-340., 0.], [0., 0.]),
        path([0., 0.], [0., 230.]),
        path([0., 230.], [160., 250.]),
        path([0., 0.], [145., 5.]),
        path([145., 5.], [160., 250.]),
        path([470., 0.], [470., 240.]),
    ]
}

#[test]
fn signed_steps_pause_seek_and_december_wrap_share_a_single_clock() {
    let mut model = Engine::new(streets(), 512, SEED).unwrap();
    let t = 30.0 * 86_400.0 + 60_000.125;
    model.seek(t);
    let expected = model.agents().to_vec();
    let ptr = model.agents().as_ptr();
    model.step(0.0);
    model.step(f64::INFINITY);
    model.seek(f64::NAN);
    assert_eq!(expected, model.agents());
    model.seek(0.0);
    assert_ne!(expected, model.agents());
    model.seek(t - 10.0);
    for _ in 0..600 {
        model.step(1.0 / 60.0);
    }
    assert_eq!(expected, model.agents());
    model.step(28_720.0);
    model.step(-28_720.0);
    assert_eq!(expected, model.agents());
    model.seek(t - PERIOD);
    assert_eq!(expected, model.agents());
    assert_eq!(ptr, model.agents().as_ptr());
}

#[test]
fn stable_ids_are_reproducible_and_independent_of_population_size() {
    let mut a = Engine::new(streets(), 30, SEED).unwrap();
    let mut b = Engine::new(streets(), 128, SEED).unwrap();
    let mut c = Engine::new(streets(), 30, SEED + 1).unwrap();
    for second in [0., 60002.5, 1000., 74000., PERIOD - 1., 56_000.25] {
        a.seek(second);
        b.seek(second);
        c.seek(second);
        assert_eq!(a.agents(), &b.agents()[..30]);
        assert_ne!(a.agents(), c.agents());
    }
}

#[test]
fn malformed_streets_empty_population_and_capacity_limits() {
    let bad = [path([1., 0.], [1., 0.]), path([0., f32::NAN], [1., 0.])];
    assert!(matches!(Engine::new(bad, 1, SEED), Err(Error::NoStreets)));
    assert!(Engine::new([], 0, SEED).unwrap().agents().is_empty());
    assert!(matches!(
        Engine::new([], MAX_RESIDENTS + 1, SEED),
        Err(Error::PopulationLimit)
    ));
    assert!(Segment::unpack([0., 0., 1., 1., 4., 99.]).is_none());
    let mut model = Engine::new([path([0., 0.], [0.1, 0.])], MAX_RESIDENTS, SEED).unwrap();
    model.seek(55_000.0);
    assert_eq!(model.agents().len(), MAX_RESIDENTS);
    assert!(model.agents().iter().flatten().all(|x| x.is_finite()));
}

#[test]
fn appointments_never_teleport_across_disconnected_components() {
    let mut model = Engine::new(streets(), 96, SEED).unwrap();
    let mut last = model.agents().to_vec();
    let mut moved = vec![false; last.len()];
    for _ in 0..8_640 {
        model.step(10.0);
        for (id, pose) in model.agents().iter().enumerate() {
            let [x, z, yaw, speed, activity] = *pose;
            assert!(pose.iter().all(|x| x.is_finite()));
            assert!(yaw.abs() <= std::f32::consts::PI);
            assert!((0.0..=2.2).contains(&speed));
            assert!((0.0..=9.0).contains(&activity));
            assert_eq!(x > 300.0, last[id][0] > 300.0);
            let travel = (x - last[id][0]).hypot(z - last[id][1]);
            assert!(travel < 22.0);
            moved[id] |= travel > 2.0;
        }
        last.copy_from_slice(model.agents());
    }
    assert!(moved.into_iter().filter(|yes| *yes).count() > 72);
}
