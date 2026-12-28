# ETA/Unitas 6497-1: kinematic analysis

**English** | [Italiano](../../it/calibres/eta-6497-1/kinematic-analysis.md)

Sources are listed in [specifications.md](specifications.md), the evidence for every count in [geometry-reconstruction.md](geometry-reconstruction.md). Directions are seen from the dial.

## Going train and motion works

| Arbor | Computation | Turns per hour |
| --- | --- | --- |
| Centre wheel | one turn an hour, it carries the cannon pinion | 1 |
| Third wheel | 1 × 80 / 10 | 8 |
| Seconds wheel | 8 × 60 / 8 | 60 |
| Escape wheel | 60 × 70 / 7 | 600 |
| Balance | 600 × 2 × 15 | 18,000 vibrations |
| Barrel | 1 × 12 / 88 | 0.1364, one turn in 7 h 20 min |
| Minute wheel | 1 × 12 / 36 | 1/3 |
| Hour wheel | 1/3 × 10 / 40 | 1/12 |

The small seconds hand moves 1.2° for each vibration, five times a second. ETA publishes no tooth table: the counts are read on its drawings. The escape wheel is the exception, with 15 teeth against the 18 of the part drawing: [why](geometry-reconstruction.md#escape-wheel-15-teeth-against-the-drawing).

`tests/eta6497/seconds-and-escapement.test.ts` protects this chain. It counts the teeth on the solids that are drawn (escape wheel 15, its pinion 7, seconds wheel 70), derives 18,000 vibrations from them, and then measures on the model that the seconds wheel makes one turn in 60 seconds with 300 vibrations.

## Winding

- **By hand only.** The winding pinion, 13 teeth, drives the crown wheel, 35, and this one the ratchet wheel, 56: one turn of the crown gives 13/56 = 0.232 turns of the barrel arbor.
- **Reserve.** 52 h, ETA's typical value, use 7.09 turns of the barrel, or 30.5 turns of the crown. The model takes 35 for a full wind (ESTIMATED), which leaves one turn in the spring when the movement stops. ETA's 21 turns are a minimum.
- **Full wind.** The outer end of the spring is hooked (RECONSTRUCTED), so nothing slips: the crown stops. The simulation refuses the turn exactly where the spring is full; the crown can still be turned back.

## Setting the hands

| Simulation | ETA | Stem | Clockwise from outside | Anticlockwise |
| --- | --- | --- | --- | --- |
| 0 | 1 | pushed in | winds | turns freely |
| 1 | 2 | 0.90 mm out | hands forward | hands back |

- The sliding pinion, 10 teeth, meets the setting wheel, 16; its twin, 16, passes the motion to the minute wheel, 36, and this one to the cannon pinion, 12, which slips on the centre arbor. One turn of the crown moves the hands by 10/12 of an hour, 50 minutes.
- **There are no stop seconds.** Train, balance and small seconds go on while the hands are set. The two setting wheels are always geared to the hands; with the crown pulled out the stem is too, and the hands turn it slowly.
- When the crown is pushed in, the minute hand stays where it was left. It does not settle on the second, as in the calibres that stop the balance.

## Regulator

The pointer turns the index directly. The pins shorten or lengthen the working part of the hairspring, and the frequency follows the square root of the stiffness of the strip. The travel of ±4° belongs to the model (ESTIMATED): ETA gives none.

## Not simulated

Forces, torque, friction, impacts and gravity; the loss of amplitude in vertical positions; the small resistance of the spring that a hand feels near the full wind.
