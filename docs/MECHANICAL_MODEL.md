# Mechanical model

**English** | [Italiano](it/MECHANICAL_MODEL.md)

## Reference frame

1 unit = 1 mm. The origin is on the axis of the hands, at the height of the winding stem axis. +Z points to the dial, −Z to the caseback, +X to the crown (3 o'clock) and +Y to 12 o'clock. The dial seat is at +1.92 and the caseback at −3.40.

## Going train

| Mesh | Teeth | Ratio |
| --- | --- | --- |
| barrel → centre pinion | 98:14 | 7 |
| centre → third pinion | 64:10 | 6.4 |
| third → fourth pinion | 75:8 | 9.375 |
| fourth → escape pinion | 84:7 | 12 |

- Centre → fourth: 6.4 × 9.375 = **60**, so the seconds hand turns once per minute.
- Escape wheel: 15 teeth, one turn in 5 s.
- Frequency: 60 × 12 × 15 × 2 = **21,600 vibrations per hour** = 6 per second = 3 Hz.
- Motion works: (45/15) × (48/12) = **12**.
- Date: 48:24 and 11:44, one turn every 24 hours.

Directions of rotation come from the gear graph. Seen from the dial, the hands turn clockwise.

## Escapement

An eight-phase state machine: unlocking, impulse, drop and locking for each of the two pallet stones. The wheel advances 12° per beat and rests for most of the time. The impulse is shared as in the Swiss lever: first the locking corner of the tooth slides along the oblique face of the stone (5.5° of fork motion), then the corner of the stone slides along the club of the tooth (2.5°). The amplitude is adjustable and starts at 270°. The step button stops at the start of the next phase.

## Time and speed

The simulation is independent of the frame rate: 30, 60 and 144 fps give the same state. Above 2× the balance and the pallet fork are drawn on a slower visual clock, because on screen the real oscillation would look still or reversed.

### System time

At 1× the movement follows the clock of the device. Whole minutes act on the cannon pinion and seconds on the train, so the seconds hand stays linked to the escapement and moves in six steps per second. The difference from the real time is under 0.2 s.

Pause and slow motion suspend the link, which resumes at 1×. A pause also holds the rotor, unless it is turned by hand. After the page has been suspended, the watch catches up as if it had kept running, and the time that has passed is taken from the power reserve. If the reserve ends first, the watch is found stopped at that moment, and takes the system time again once it is wound. In months with fewer than 31 days the disc moves from 30 to 31 at midnight, as in the real movement; the correct date returns at the next synchronization.

On a movement with a second time zone the hour of each hand can be chosen by itself. The choice is kept as a distance in whole hours from the clock of the device: system time corrects minutes, seconds and date and leaves the two hours as chosen, while resetting the simulation clears them. The minute hand is common to both times, so zones with half hours cannot be shown together. Choosing an hour sets the hands directly; the buttons and the crown show how the movement does it.

## Energy

- Full spring: 8 turns. The barrel turns once in 7 hours.
- 41 hours use 5.857 turns. About 2.14 turns remain when the movement stops.
- Manual winding: 55 crown turns fill a let-down spring, as stated by TMI. After that the bridle slips.
- Automatic winding: 55:55 rotor gearing, eccentric, Magic Lever and a wheel with 157 ratchet teeth. Both directions wind.
- The model needs about 1,620 rotor turns for a full wind. The TMI test (30 rpm for 60 min) uses 1,800.

## Crown

| Position | Clockwise | Anticlockwise |
| --- | --- | --- |
| 0 | winds | turns freely |
| 1 | turns freely | advances the date |
| 2 | hands forward, 64 min per turn | hands back |

Directions are seen from outside. In position 2 the lever touches the balance and stops the seconds. When the crown is pushed in, the minute hand is aligned with the seconds hand, with a correction of 30 seconds at most.

## Calendar

The finger starts to push at 22:30 and moves the disc by 0.55 of a step; the jumper completes the change at midnight. Turning the hands back before midnight does not move the date back. TMI forbids quick date setting between 21:00 and 04:00: the program warns but does not prevent it.
