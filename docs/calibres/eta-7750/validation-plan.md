# ETA/Valjoux 7750: validation plan

**English** | [Italiano](../../it/calibres/eta-7750/validation-plan.md)

Not an official ETA or Swatch Group document. This page gives the plan and its present status. Passing tests show that the model agrees with its own data and with the sources. They do not show that it is identical to a real movement. **The final mechanical validation belongs to the project owner.**

**The project owner approved the mechanics of the model on 26 December 2026**, for release 2.0.0. The approval was given as a whole; the checklist below stays available for later checks.

Status on 26 December 2026: on a clean copy of the branch, `npm test` ran **187 tests in 18 files, all passed**, and `npm run build`, which includes type checking, succeeded.

| Group | Files | Tests |
| --- | --- | --- |
| 7750 (`tests/eta7750`) | 8 | 96 |
| Shared multi-calibre parts | 1 | 12 |
| NH35A and shared simulation, from version 1.0.0 | 8 | 61 |

## Automatic checks

Run with `npm run typecheck`, `npm test` and `npm run build`. "Contacts" is `qa-chronograph-contacts.test.ts`.

| Area | Check | Status | Test file |
| --- | --- | --- | --- |
| Train | speeds of all wheels from teeth only: 60/h, 1.2/h, 1/5 h, 1/h, 1/12 h, 1/24 h | passed | layout, qa-mechanics |
| Train | tooth numbers read again on the drawings by QA | passed | qa-mechanics |
| Train | each mesh fits the measured centre distance within 2 %; the modules of its two wheels agree within 5 %; meshing wheels lie at the same height | passed | layout, geometry |
| Escapement | 8 vibrations per second, 9° per vibration, lift of 49°, no overlap between tooth and stone | passed | engine, qa-mechanics |
| Hands | hands agree with the simulated time and turn clockwise from the dial | passed | engine, qa-mechanics |
| Independence | the chronograph does not change the going train; same result at any frame rate | passed | engine |
| Chronograph | start, stop, resume and reset through the cam; no stop in the middle from reset to running | passed | chronograph |
| Chronograph | reset while running has no effect; the lever keeps more than 0.1 mm from the cam | passed | chronograph, contacts |
| Chronograph | brake off before mesh, on after the pinion is out; it never touches the wheel when START passes the middle | passed | chronograph, contacts |
| Counters | seconds through the gear ratios; stepped minutes; hours close at 12 h | passed | chronograph |
| Hearts | one resting position, shorter way, return from ten different times | passed | chronograph |
| Stop-seconds, empty mainspring | the chronograph stops with the train and keeps its state | passed | engine |
| Winding | one rotor direction winds; the crown winds clockwise only; directions follow from the contacts | passed | engine, qa-mechanics |
| Calendar | cycles of 31 and 7, warning 20:00-02:00, next date and day arrive at 3 o'clock | passed | engine, qa-mechanics |
| Geometry | no unwanted overlap in the three cam positions, turning parts swept over a full turn, rotor included | passed | geometry |
| Geometry | no overlap of all parts during the lever strokes | partly covered | contacts: solved pairs only |
| Geometry | pinion, brake, hour lock and hammers touch their parts only in the correct states | passed | contacts |
| Geometry | beaks, reset arm, detent, hearts and minute finger push without entering | passed | contacts |
| Geometry | radius below 15.05 mm and height between dial seat and caseback, hands, crown group and arbor ends excluded | passed | geometry |
| Heights | lengths and heights of the arbors equal those of Z0048782 | passed | geometry |
| Exploded view | same poses at every degree of explosion, no jumps, movement only along the axes | passed | qa-exploded |
| Data | 25 jewels, 28 screws, one built part for each of the 152 entries | passed | geometry, definition |
| Data | texts and lessons in both languages, known sources for the lessons | passed | definition |
| Data | all 70 positions of S1 have a part or a declared exclusion | checked by script for this page, no test | - |
| NH35A | the 61 tests of version 1.0.0 still pass | passed | 8 files outside eta7750 |

The overlap test uses a grid of 0.08 mm, so smaller overlaps can escape it. Functional contacts, such as teeth, springs and jumpers, are excluded from it.

## Independent QA

A separate check on 26 December 2026 measured the drawn meshes and used the application. It found seven defects, D1 to D7, in the contacts of the chronograph. They have been corrected, and `qa-chronograph-contacts.test.ts` now covers these contacts:

- beaks of the reverser against the cam;
- arm of the reset lever against the cam;
- detent in its slot;
- double hammer and hour hammer on the hearts;
- finger of the minute counter;
- brake while START passes the middle position.

| Pair | Deepest penetration before | Now |
| --- | --- | --- |
| reverser and cam | 0.49 mm | none measured |
| detent and cam | 0.32 mm | none measured |
| hammers and hearts | not recorded separately | below 0.01 mm |

The "before" values come from the QA log. The "now" values were measured again for this page, every 5 ms, in all five kinds of push. Small overlaps of pairs that are not solved are listed in the [state machine page](chronograph-state-machine.md).

QA also pressed the 3-D pushers with touch input in a 375 px wide window. This was done in the complete, chronograph and exploded views. Start, stop, reset and inhibited reset gave the expected states, and the log shows no page errors. These were emulated touches, not a real phone.

## Performance

Measured headless in Chrome (ANGLE Metal) on an Apple M4 Pro, at 1440 × 900, without a frame-rate limit. Three runs for each case; mean time per frame in milliseconds.

| Model | DPR 1 | DPR 2 | Draw calls | Triangles, shadow pass included |
| --- | --- | --- | --- | --- |
| NH35A, version 1.0.0 | 2.93-3.01 | 5.16-5.45 | 301 | 648,154 |
| NH35A, now | 2.88-2.98 | 5.32-5.45 | 301 | 648,154 |
| 7750 | 3.70-3.87 | 6.88-8.25 | 445 | 1,015,490 |

**These are not the values of a user's screen.** A headless browser has no display to synchronise with, and other computers and phones are slower. The numbers only compare the versions with each other. The NH35A did not become measurably slower.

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

Status: QA captured the views of the caseback, the dial side, the chronograph states and the hour counter for this comparison. Its folder holds the images but no written verdict, so these rows stay open for the owner.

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

### Parts that most need the owner's eye

- [ ] **Reset lever and cam.** The arm pushes the cam credibly from stopped, and passes clear of it while running (0.24 mm in the model).
- [ ] **Hour-counter levers.** Hammer, lock, operating lever and spring. The end of the hammer stroke is simplified, the spring does not bend, and while running the operating lever passes the hammer with only about 0.02 mm.
- [ ] **Hammer spring.** Its height and shape differ from ETA's order of assembly.
- [ ] **Great wheel level.** It runs between main plate and barrel, with the third pinion on the dial side of its wheel.
- [ ] **Calendar change.** From 22:30 to midnight in the model; the double corrector does not reach the day star.
- [ ] **Winding ratio.** About 177 rotor turns for one ratchet turn, with five estimated tooth numbers.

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
