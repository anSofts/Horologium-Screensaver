# Miyota 9075: kinematic analysis

**English** | [Italiano](../../it/calibres/miyota-9075/kinematic-analysis.md)

Sources are listed in [specifications.md](specifications.md), the evidence for every count in [geometry-reconstruction.md](geometry-reconstruction.md). Directions are seen from the dial.

## One train, two times

| Arbor | Computation | Turns per hour |
| --- | --- | --- |
| Centre wheel | drives the third pinion | 1 |
| Third wheel | 1 × 60 / 10 | 6 |
| Seconds wheel | 6 × 90 / 9 | 60 |
| Escape wheel | 60 × 84 / 7 | 720 |
| Balance | 720 × 2 × 20 | 28,800 vibrations |
| Barrel | 1 × 15 / 96 | 0.156, one turn in 6 h 24 min |
| Driving wheel of the cannon pinion | 6 × 10 / 60 | 1 |
| Hour wheel, **home time** | 1 × 14 / 35 × 10 / 48 | 1/12 |
| 24-hour hand, home time | 1/12 × 48 / 24 × 15 / 60 | 1/24 |
| Index wheel, **local time** | held on the hour wheel by star and jumper | 1/12 |
| Date wheel, local time | 1/12 × 36 / 18 × 12 / 48 | 1/24 |

Hour wheel and index wheel turn as one until the crown turns the second. Minutes, seconds and 24-hour hand hang on the first, hour hand and date on the second. No hand is corrected by the program: the hour hand moves because the star has moved.

## The jump of an hour

- The star has 12 points, so one notch is 30° of the hour hand: one hour.
- In position B the crown reaches the index wheel through the setting wheel and three correctors that never leave their mesh. One turn is 12/36 of a turn of the hand, **four hours**.
- The angle of the jumper is not a formula. It is solved on the outlines of nose and star: the spring closes the jumper as far as the star allows. Past the point, half a notch, the spring takes over and drags hand, correctors and stem with it.
- With the crown in B the running movement turns the stem as well, one turn every four hours.

## The date

The date wheel turns anticlockwise inside the ring and pushes it the same way. Two independent facts agree on this: the number of meshes, and the steep flanks of the ring teeth on the chart, which look clockwise.

- **Forward.** The place of the ring is solved from the contact between finger and tooth. The finger meets the tooth at about 21:55 local time and brings it to the crest of the jumper just before midnight; the jumper throws the ring over.
- **Backward.** The finger is stiff and takes the ring back. Miyota says that the date then returns between 21:00 and midnight; the model lets it return at 21:00 with an even motion until there (approximation: only the forward contact is solved).

## Winding

- **Crown.** 18 → 18 → 13 → 24, 15 → 50: one turn gives 18/24 × 15/50 = 0.225 turns of the ratchet wheel. Miyota's 40 turns for a full wind are 9 turns of the arbor; 42 hours use 6.56 of them, 29.2 turns of the crown.
- **Rotor.** 51 → 46, 18 → 37 | 10 → 26, 8 → 37 → 35, 8 → 50: about 132 turns of the rotor for one of the ratchet wheel. It winds clockwise seen from the caseback; the other way the upper reversing wheel turns freely.
- **The two do not disturb each other.** When the rotor winds, the first ratchet sliding wheel is pushed out of mesh, and crown and stem stay still. The way it slides is ESTIMATED (0.7 mm).
- **Full wind.** The outer end of the spring slips (RECONSTRUCTED).

## Crown

| Position | Stem | Clockwise from outside | Anticlockwise | Seconds |
| --- | --- | --- | --- | --- |
| A | pushed in | winds | turns freely | run |
| B | 0.43 mm out | hour hand back, 4 h a turn | hour hand forward | run |
| C | 0.87 mm out | all hands back | all hands forward | stopped by the brake lever |

In C one turn is 12/14 of an hour, 51 minutes. Hour hand and 24-hour hand keep their difference.

## What the tests protect

`tests/miyota9075/` measures the turns of every arbor on the running engine; follows nose and star through whole jumps, and finger and tooth through the change of the date, on the shapes that are drawn; compares the solids of all 126 parts in the three positions of the crown and while the rotor winds. Of 24 faults put into the code on purpose on 28 December 2026 (teeth, axes, directions, contacts, pockets) the tests caught 24.

## Not simulated

Forces, torque, friction, impacts and gravity on the balance; the elastic force of the jumpers; the play of the hands.
