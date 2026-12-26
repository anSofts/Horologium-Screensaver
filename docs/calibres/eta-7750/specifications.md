# ETA/Valjoux 7750: specifications

**English** | [Italiano](../../it/calibres/eta-7750/specifications.md)

Not an official ETA or Swatch Group document. Source ids are explained in [sources.md](sources.md).

- **VERIFIED**: stated in an ETA document, or counted on a complete tooth outline with an exact result.
- **RECONSTRUCTED**: derived from drawings, from the patent or from a kinematic constraint.
- **ESTIMATED**: plausible assumption.
- **UNKNOWN**: no reliable source found; the model does not state it as a fact.

## Movement

| Item | Value | Class | Source |
| --- | --- | --- | --- |
| Size | 13 ¼ lignes, Ø 30.00 mm | VERIFIED | S1 p.1 |
| Height | 7.90 mm | VERIFIED | S1 p.1 |
| Jewels | 25 | VERIFIED | S1 p.1 |
| Frequency | 4 Hz, 28,800 vibrations per hour | VERIFIED | S1 p.1 |
| Lift angle | 49° typical | VERIFIED | S1 p.1 |
| Power reserve | 54 h typical, 48 h minimum | VERIFIED | S1 p.1 |
| Shock protection | Incabloc, both ends of the balance staff | VERIFIED | S1 p.3 (1-2, 27-6) |
| Regulator | Etachron | VERIFIED | S9 |
| Barrel speed | one turn in 5 h | RECONSTRUCTED | teeth 102/17, [kinematic analysis](kinematic-analysis.md) |
| Barrel turns for 54 h / 48 h | 10.8 / 9.6 | RECONSTRUCTED | from the speed above |
| Mainspring dimensions, barrel torque | not stated | UNKNOWN | no ETA value found |
| Amplitude | 285° in the model | ESTIMATED | not in S1-S5 |
| Escape wheel teeth | 20 | RECONSTRUCTED | S1 p.37 (closed outline, generic scheme), closed by the frequency |
| Pallet angles, stone dimensions | model values | ESTIMATED | no source |

## Functions

| Item | Value | Class | Source |
| --- | --- | --- | --- |
| Display | hours, minutes, small seconds at 9, day and date at 3 | VERIFIED | S1 p.34 |
| Chronograph | 60 s at the centre, 30 min at 12, 12 h at 6 | VERIFIED | S1 p.34 |
| Calendar change | slow-switching, day and date | VERIFIED | S1 p.34 |
| Crown position 1 | running, manual winding | VERIFIED | S1 p.34 |
| Crown position 2 | quick correction of date and day | VERIFIED | S1 p.34 |
| Crown position 3 | time setting with stop-seconds | VERIFIED | S1 p.34 |
| No quick correction | 20:00 to 02:00 | VERIFIED | S1 p.34 |
| Direction in position 2 | clockwise date, anticlockwise day | ESTIMATED | S8 only; no ETA text found |
| Upper pusher (A) | start and stop | VERIFIED | S1 p.34 |
| Lower pusher (B) | return to zero | VERIFIED | S1 p.34 |
| Reset while running | does nothing | VERIFIED | S6, description |

## Automatic winding

| Item | Value | Class | Source |
| --- | --- | --- | --- |
| Type | rotor on a ball bearing, winds in one direction | VERIFIED | S1 p.4 (48-2), S9 |
| Winding direction | clockwise from the caseback, anticlockwise from the dial | RECONSTRUCTED | S7 (ratchet) and the gear chain; agrees with S8, S10, S11 |
| Rotor turns for one ratchet turn | about 177 | ESTIMATED | five of the eight tooth numbers are estimates |
| Turns per day | 800 is a common setting for watch winders | ESTIMATED | S10; not an ETA value |
| Crown turns for a full winding | about 34 for 54 h | ESTIMATED | winding pinion estimated at 16; S8 suggests about 30 to restart the watch |

The chain gives about 850 rotor turns for the 4.8 ratchet turns used in one day. This is close to the 800 quoted by S10, so the estimated pinions are plausible. It does not prove them.

## Heights and fits

From ETA drawing Z0048782, version 05, in S2 p.23, hand-fitting height 1.

| Item | Length, mm | Above the dial seat, mm | Hand fit, mm |
| --- | --- | --- | --- |
| Cannon pinion | 4.05 | 1.95 | Ø 1.2 |
| Hour wheel | 3.00 | 1.40 | Ø 2 |
| Chronograph wheel arbor | 9.13 | 2.39 | Ø 0.25 |
| Centre tube | 4.10 | - | - |
| Seconds wheel arbor | 5.81 | 0.7 (see note) | Ø 0.18 |
| Minute-counter arbor | 7.51 | 0.7 (see note) | Ø 0.18 |
| Hour-counter arbor | 2.78 | 0.7 (see note) | Ø 0.18 |

Dial thickness: 0.40 mm. All these values are VERIFIED, with one reservation. The 0.7 mm of the three counters is drawn from the top face of the plate in section, and that face is not labelled "dial seat". The model treats the two as the same plane (ESTIMATED). S1 p.42 refers to this kind of drawing but does not include it, so version 05 may have been replaced since 2011.

## Adjustments quoted by ETA

| Item | Value | Class | Source |
| --- | --- | --- | --- |
| Depth of the driving pinion below the main plate | 0.05 mm, tolerance ± 20 µm | VERIFIED | S1 p.40 |
| Clearance between the finger and the minute-counter driving wheel, at zero | 0.02 mm | VERIFIED | S1 p.41 |
| Depth of the oscillating pinion | 2/3 of the tooth height | VERIFIED | S1 p.39 |

These values describe the mechanism. They are not a service procedure.

## Variants

S5 covers the 7751, 7753, 7754, 7760 and 7765 as well. Their parts are excluded. ETA marks many 7750 parts as "Var": the versions can be interchanged only as ETA states, and the model shows one generic version.
