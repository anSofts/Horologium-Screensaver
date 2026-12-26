# ETA/Valjoux 7750: validation plan

**English** | [Italiano](../../it/calibres/eta-7750/validation-plan.md)

Not an official ETA or Swatch Group document. This is a plan, not a report. Passing tests show that the model agrees with its own data and with the sources. They do not show that it is identical to a real movement. **The final mechanical validation belongs to the project owner.**

Status on 26 December 2026: the 52 tests in `tests/eta7750` passed (layout, chronograph, engine). The 3-D geometry was not finished, so its checks are still to be written and run.

## Automatic checks

Run with `npm run typecheck`, `npm test` and `npm run build`.

| Area | Check | Status |
| --- | --- | --- |
| Train | speeds of all wheels from teeth only: 60/h, 1.2/h, 1/5 h, 1/h, 1/12 h, 1/24 h | present |
| Train | each mesh fits the measured centre distance within 2 %; the modules of its two wheels agree within 5 % | present |
| Escapement | 8 vibrations per second, 9° of the escape wheel per vibration | present |
| Hands | hours, minutes and small seconds agree with the simulated time | present |
| Independence | the chronograph does not change the going train; same result at any frame rate | present |
| Chronograph | start, stop, resume and reset through the cam; reset to running without a stop in the middle | present |
| Chronograph | reset while running has no effect on time, cam or hammer | present |
| Chronograph | brake off before mesh, brake on after the pinion is out | present |
| Counters | seconds through the gear ratios; stepped minutes; hours close at 12 h | present |
| Hearts | one resting position; return by the shorter way | present |
| Stop-seconds, empty mainspring | the chronograph stops with the train and keeps its state | present |
| Winding | one rotor direction winds, the other is free; the crown winds clockwise only | present |
| Calendar | day and date advance, cycles of 31 and 7, warning 20:00-02:00 | present |
| Geometry | no unwanted overlap between parts in the three cam positions and during the strokes | to do |
| Geometry | rotor clears bridges and hammer over a full turn | to do |
| Geometry | oscillating pinion touches the chronograph wheel only when running | to do |
| Geometry | brake, lock and hammers touch their parts in the correct states | to do |
| Geometry | total size within Ø 30.00 mm and 7.90 mm, dial and hands excluded | to do |
| Heights | hand heights equal those of Z0048782 | to do |
| Data | all 70 positions of S1 have a part or a declared exclusion; every part has a confidence level | to do |
| Data | sources, texts and lessons exist in both languages | to do |
| NH35 | existing NH35 tests still pass | at each change |

## Visual checks

| View | Compare with |
| --- | --- |
| Caseback without rotor | S1 p.20-22, S2 p.6 |
| Barrel bridge and train | S1 p.10, S2 p.6 no. 18 |
| Dial side without calendar | S1 p.26-28 |
| Calendar | S1 p.30-32, S2 p.7 |
| Chronograph in the three states | S6 fig. 1, 2, 3 |
| Hour counter: stopped, running, reset held | S6 fig. 5, 6 |
| Section through the centre | drawing Z0048782 in S2 p.23, S6 fig. 4 |
| Exploded view | order of assembly in S1 |

Comparison is by eye, with the sources open outside the repository. No source image is to be added to the project or to its screenshots.

## Checklist for the owner

Tick only what was seen directly. Note date, device, browser and, when a real movement is used, its version.

### Behaviour

- [ ] The upper pusher starts, stops and starts again from the time shown.
- [ ] The lower pusher resets only when the chronograph is stopped.
- [ ] While running, the lower pusher moves its lever but the cam and the hands do not react.
- [ ] After reset, the hammer stays on the two hearts and the hour hammer withdraws.
- [ ] The minute counter stands still and then steps; the hour counter moves slowly.
- [ ] With the crown in position 3, small seconds and chronograph stop together.
- [ ] All hands turn clockwise seen from the dial.
- [ ] The rotor winds clockwise seen from the caseback and turns freely the other way.

### Mechanics

- [ ] The order of the levers in each push is credible.
- [ ] The cam rests exactly in its three notches.
- [ ] The oscillating pinion tilts from its lower pivot; it does not slide.
- [ ] The double hammer rests on both hearts at the same time.
- [ ] The order of disc, heart and friction wheel in the hour counter agrees with S1 p.28.
- [ ] No part passes through another during the slow-motion sequences.

### Points that need a real movement or an ETA document

- [ ] Direction of the crown for day and date in position 2.
- [ ] Teeth of the winding pinion and of the hidden pinions of the automatic winding.
- [ ] Moment at which the finger begins to push the minute counter.
- [ ] Time at which day and date begin and end their change.
- [ ] Current shape of the levers compared with those of the patent.
- [ ] Current version of the hand-fitting drawing.

### Result

- [ ] Accepted for teaching use.
- [ ] Accepted with the notes written below.
- [ ] Not accepted.

Name, date and notes:
