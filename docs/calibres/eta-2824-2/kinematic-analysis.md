# ETA 2824-2: kinematic analysis

**English** | [Italiano](../../it/calibres/eta-2824-2/kinematic-analysis.md)

Sources are listed in [specifications.md](specifications.md). Directions are seen from the dial.

## Tooth counts

ETA publishes no tooth table. The counts come from a fit of a periodic function to the vector outline of each wheel in S1, over its whole circumference. Small pinions were counted by eye on enlargements. The author of S4 counted the going train independently, on microscope photographs.

| Wheel | Drawing S1 | Photographs S4 | Model |
| --- | --- | --- | --- |
| Barrel | 101 | 101 | 101 |
| Intermediate wheel / pinion | 77 / partly hidden | 77 / 17 | 77 / 17 |
| Third wheel / pinion | 89-91 / hidden | 90 / 13 | 90 / 13 |
| Seconds wheel / pinion | 107-108 / hidden | 108 / 9 | 108 / 9 |
| Escape wheel / pinion | visible, not fitted | 20 / 9 | 20 / 9 |
| Cannon driving wheel / cannon pinion | 78 / partly hidden | 78 / 16 | 78 / 16 |
| Minute wheel / pinion | 36 / 12 | – | 36 / 12 |
| Hour wheel | 64 | – | 64 |
| Intermediate date wheel / pinion | 24 / 12 | – | 24 / 12 |
| Date driving wheel | 64 | – | 64 |
| Ratchet wheel | 63 | – | 63 |
| Crown wheel, winding pinion | 26, 14 | – | 26, 14 |
| Ratchet driving wheel / pinion | 61 / 9 | – | 61 / 9 |
| Reduction wheel / pinion | 47 / partly hidden | – | 47 / 9 |
| Reversing pinion | 11 | – | 11 |
| Upper rims of the reversing wheels | 38 or 39 | – | 39 |
| Free rims of the reversing wheels | 29 or 30 | – | 30 |
| Rotor gear | 37 or 38 | – | 38 |
| Date corrector, setting wheel | 19, 12 | – | 19, 12 |
| Crown teeth of the sliding pinion | hidden | – | 12, ESTIMATED |

## Going train and motion works

| Arbor | Computation | Turns per hour |
| --- | --- | --- |
| Escape wheel | 28,800 / (2 × 20) | 720 |
| Seconds wheel | 720 × 9 / 108 | 60 |
| Third wheel | 60 × 9 / 90 | 6 |
| Intermediate wheel | 6 × 13 / 77 | 1.013, one turn in 59 min 14 s |
| Barrel | 1.013 × 17 / 101 | 0.1705, one turn in 5 h 51 min 54 s |
| Cannon driving wheel | 6 × 13 / 78 | 1 |
| Hour wheel | 16 / 36 × 12 / 64 | 1/12 |
| Date driving wheel | 1/12 × 64 / 24 × 12 / 64 | 1/24 |

The third pinion has two jobs: the intermediate wheel drives it and it drives the friction wheel of the cannon pinion. The seconds hand moves 0.75° for each vibration, eight times a second.

## Winding

- **By hand.** 14 teeth of the winding pinion drive the 26 of the crown wheel. The distance between crown wheel and ratchet wheel, 6.68 mm, and their measured radii agree only if each crown-wheel tooth spans two pitches of the ratchet wheel. One turn of the crown therefore gives 28/63 = 0.444 turns of the ratchet.
- **By the rotor.** 38/30 × 11/47 × 9/61 × 9/63 = 1/160.04. ETA's 1,250 turns then make 7.81 turns of the ratchet: this is the full wind of the model.
- **Both directions.** The rotor drives the free rims of both reversing wheels. Anticlockwise the reversing wheel couples; clockwise its twin does and turns it through their upper rims, 39 to 39. The reduction wheel always turns the same way.
- **Reserve.** 42 h use 7.16 turns of the barrel; 0.65 turns stay in the spring when the movement stops.

## Keyless works

The setting wheel turns on a post of the corrector lever. Its axis is computed from the contacts, not prescribed: 2.15 mm from the date corrector in position 2, 3.33 mm from the minute wheel in position 3. The sliding pinion moves until the tip of the stop lever touches the rim of the balance.

| Position | Stem | Setting wheel | Crown clockwise from outside |
| --- | --- | --- | --- |
| 1, pushed in | 0 mm | free | winds |
| 2 | 0.30 mm | on the date corrector | advances the date, about 1.26 days a turn (ESTIMATED) |
| 3 | 0.80 mm | on the minute wheel; balance stopped | hands backwards, 45 minutes a turn (ESTIMATED) |

The direction of the date correction follows from the side on which the crown teeth meet the setting wheel, and agrees with S6.

## Hairspring and fine timing

The hairspring is held at the stud, passes between the two pins of the index and ends on the collet. Between pins and collet it is solved at every frame as a flat elastic line of constant length: the curvature changes by a linear function of the position, and the three unknowns follow from the place and direction of the inner end. The strip therefore stays between the pins by construction of the equilibrium, not by a correction, and its shape depends only on the angle of the balance and on the index.

The eccentric screw turns in the fork of the index. The index moves the pins along the arc, which is concentric with the balance, so the strip slides through them and only the active length changes. The frequency follows the square root of the stiffness, which is proportional to 1 / length, and the engine runs the escapement at that frequency: `rate = 86,400 × (f / 4 − 1)`.

| Screw, ° | Index, ° | Active length, mm | Frequency, Hz | Rate, s/day |
| --- | --- | --- | --- | --- |
| -90 | -0.906 | 111.205 | 3.999146 | -18.4 |
| -30 | -0.447 | 111.181 | 3.999579 | -9.1 |
| 0 | 0 | 111.158 | 4.000000 | 0 |
| +30 | +0.447 | 111.134 | 4.000421 | +9.1 |
| +90 | +0.906 | 111.110 | 4.000854 | +18.5 |

The range is a result of an estimated eccentricity, not a value stated by ETA. Beat and play of the pins are separate adjustments and are fixed.

## Escapement

Swiss lever with 20 club teeth. The axis distances read on the drawing (2.85 and 2.83 mm) and a wheel radius of 2.42 mm give stones that span 3.5 teeth. Lock, impulse and draw angles are ESTIMATED; the analytic state machine is the one used for the other calibres.
