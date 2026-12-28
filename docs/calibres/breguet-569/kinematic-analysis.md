# Breguet 569: kinematic analysis

**English** | [Italiano](../../it/calibres/breguet-569/kinematic-analysis.md)

Sources are listed in [specifications.md](specifications.md), the evidence for every count in [geometry-reconstruction.md](geometry-reconstruction.md). Directions are seen from the dial.

## From the balance back to the fusee

The escapement decides, everything else follows. At each vibration the escape wheel moves by half a tooth, its pinion rolls on the fixed wheel, and the cage goes on by 1.2°. The cage is the last wheel of the train: when it stops, the train stops.

| Arbor | Computation | Turns per hour |
| --- | --- | --- |
| Escape wheel, seen from the cage | 18,000 / (2 × 20) | 450 clockwise |
| Cage | 450 × 16 / 120 | **60 clockwise, one turn a minute in 300 vibrations** |
| Escape wheel, seen from the plate | 450 + 60 | 510 clockwise |
| Second wheel | 60 × 14 / 120 | 7 |
| Large wheel | 7 × 20 / 140 | 1 clockwise |
| Great wheel of the fusee | 1 × 18 / 144 | 1/8 anticlockwise |
| Arbor of the minute hand | 1/8 × 144 / 18 | 1 clockwise |
| Hour wheel | 1 × 24 / 72 × 12 / 48 | 1/12 |

The period of the cage is not written anywhere in the program: it comes out of 120, 16, 20 and the frequency.

## Fusee

- **Differential.** The great wheel carries a planet of 50 and 14 teeth between the pinion of the winding arbor (20) and the gear of the cone (36). With `s = 20 × 14 / (50 × 36) = 0.156`, cone = great wheel × (1 − s) + arbor × s.
- **Running.** The arbor is held by its click: the cone turns 0.844 times as fast as the great wheel, one turn in 9.47 hours.
- **Winding.** The arbor turns the cone back and the planet leans on the great wheel in the direction of running. The great wheel never goes back, so the watch keeps its drive while it is wound.
- **Chain.** It neither stretches nor slips. The place of each of its links follows from the angle of the cone and from the length of the chain. It is crossed: cone and drum turn opposite ways.
- **Two ways to the same angle.** The angle of the cone follows from the gears and, independently, from the reserve and the chain. The tests hold the two together while the movement runs and while it is wound.
- **Lever arm.** The chain pulls at 7.2 mm when the springs are weak and at 5.2 when they are strong. The model shows this arm; it computes no torque.

## Reserve and stop star

- 50 hours are 5.28 turns of the cone; the star allows 6. Breguet's product page prints 55 hours, the Swatch Group release and reviews 50: the model uses 50.
- The star has seven places. The notch of the flange moves it by one place at each turn. With the cone empty the long finger points at 84° into the notch, as on the photograph; after six turns it stands at 32° against the edge of the flange, and the cone cannot go on. How the flange engages the short teeth is not visible (ESTIMATED).
- The arrow moves by the drum's turn × (1 − 54 / 80 × 3/2), about 24° from full to empty. The factor 3/2 is RECONSTRUCTED from the length of the scale.
- A full wind takes about 112 turns of the crown. This number depends on a pinion whose teeth are ESTIMATED.

## Crown

| Position | Clockwise from outside | Anticlockwise | Tourbillon |
| --- | --- | --- | --- |
| 0, pushed in | winds | turns freely | runs |
| 1, pulled out | hands back | hands forward | runs |

One turn moves the hands by 0.73 of an hour, 44 minutes: 14 / 44 through the setting wheels, 55 / 72 at the pillar and 72 / 24 at the cannon pinion. The direction in position 1 is deduced from the number of wheels and from the side on which the sliding pinion meets the first one (RECONSTRUCTED). There are no stop seconds.

## What the tests protect

`tests/breguet569/` counts the vibrations of a turn of the cage on the running engine; follows the escape wheel round the cage, the links of the chain end to end and the hook of the cone on the solids; counts 20 and 120 teeth on the drawn wheels; compares the solids of all 177 parts, with the cage swept through a whole turn, with the crown in and out and the fusee full, half full and empty. Of 24 faults put into the code on purpose on 28 December 2026 the tests caught 24.

## Not simulated

Gravity, and so the reason for a tourbillon: no rate depends on the position of the watch. Forces, torque, friction and impacts. The four gold screws do not move, so the rate cannot be changed. The overcoil is drawn from its measured shape and follows the coils by a drawing rule; the elastic model is planar.
