# ETA/Valjoux 7750: kinematic analysis

**English** | [Italiano](../../it/calibres/eta-7750/kinematic-analysis.md)

Not an official ETA or Swatch Group document. ETA publishes no table of tooth numbers. The numbers below were counted on the outlines of ETA's own drawings or derived from closure. Classes are defined in [specifications.md](specifications.md).

## How the teeth were counted

S1 shows the parts as projected CAD drawings made of vector lines. A flat wheel appears as an ellipse whose height is about 0.707 of its width.

1. Read the closed outline of the toothed face from the vector data.
2. Stretch it along the short axis until the ellipse becomes a circle (affine rectification).
3. Compute the distance of every point from the centre.
4. Count how many times the outline crosses a circle at mid-height of the teeth, going outwards. One crossing is one tooth.
5. Repeat at 35 % and 65 % of the tooth height. Three equal counts are a good sign.

All counts were repeated for this document from the PDF of S1. When the outline is broken by hidden lines, two weaker methods were used: fitting the positions of the visible tips, and harmonic analysis of the silhouette. On the great and third wheels the tip fit gave about twice the real number, so it was not used there.

## Gear table

| Wheel or pinion | Teeth | Evidence | Class |
| --- | --- | --- | --- |
| Barrel | 102 | S1 p.11: 101.5 from the tips, 102.2 from the harmonic analysis; closed by 102/17 = 6 | RECONSTRUCTED |
| Barrel pinion (hour counter) | 20 | S1 p.10 detail B, partly hidden; closed by the 12 h | RECONSTRUCTED |
| Great pinion | 17 | S1 p.10 and p.11, three equal counts | VERIFIED |
| Great wheel | 72 | S1 p.11, three equal counts; p.10 gives 72 at two heights | VERIFIED |
| Third pinion | 12 | S1 p.10 and p.11, three equal counts | VERIFIED |
| Third wheel | 75 | S1 p.11, three equal counts; p.10 gives 75-76 | VERIFIED |
| Seconds pinion | 9 | 9 in the scheme S1 p.37, which is generic; closed by the motion work | RECONSTRUCTED |
| Seconds wheel | 120 | S1 p.11: 115-120 from the outline, 120.1 from the tips; closed | VERIFIED |
| Escape pinion | 10 | hidden; the scheme of S1 p.37 draws 8; 10 comes only from closure | RECONSTRUCTED |
| Escape wheel | 20 | S1 p.37, complete outline, generic scheme; about 20 on p.11; closed | RECONSTRUCTED |
| Driving pinion | 25 | S1 p.27, p.37, p.38 | VERIFIED |
| Minute wheel | 45 | S1 p.27, p.37, p.38 | VERIFIED |
| Minute pinion | 10 | S1 p.27 | VERIFIED |
| Cannon pinion | 30 | partly hidden by the tube; closed by one turn per hour | RECONSTRUCTED |
| Hour wheel | 80 | S1 p.27, p.38 | VERIFIED |
| Intermediate date wheel | 32 | S1 p.27, p.38 | VERIFIED |
| Intermediate date pinion | 12 | S1 p.27, read on the enlarged drawing; closed by 24 h | VERIFIED |
| Date wheel, day wheel | 60 each | S1 p.27, p.38 | VERIFIED |
| Oscillating pinion, lower | 15 | partly visible in S1 p.21; closed by one turn per minute | RECONSTRUCTED |
| Oscillating pinion, upper | 25 | S1 p.39, complete outline. The scheme of p.37 draws 24. | VERIFIED |
| Chronograph wheel | 200 | S1 p.37 and p.39. Other drawings show 72 or 180, see [sources.md](sources.md). | VERIFIED |
| Minute-counter driving wheel | 20 | S1 p.37 and p.41 | VERIFIED |
| Minute-counter wheel | 30 | S1 p.37 and p.41; it must make 30 steps per turn | VERIFIED |
| Hour-counter friction wheel | 48 | S1 p.28 detail A, about 48 from the pitch of the front teeth; closed by 12 h | RECONSTRUCTED |
| Ratchet | 50 | S1 p.12 and p.13 | VERIFIED |
| Crown wheel | 45 | S1 p.12 and p.13 | VERIFIED |
| Ratchet driving wheel | 65 | S1 p.17 | VERIFIED |
| Reduction wheel | 54 | S1 p.21 | VERIFIED |
| Setting wheel | 24 | S1 p.9 | VERIFIED |
| Intermediate setting wheel | 30 | S1 p.9, 30-32 | RECONSTRUCTED |
| Date ring | 31 inner teeth | S2 p.7 no. 62, complete outline | VERIFIED |
| Day disc | 14 names, two weeks | S2 p.7 no. 69, S1 p.32 | VERIFIED |
| Winding pinion 16, ratchet driving pinion 7, reduction pinion 10, reversing wheel 28 and 11, rotor gear 36 | - | hidden or partial; from centre distances | ESTIMATED |

## Closure

Speeds follow from the frequency and from the teeth only.

```text
Escape wheel   28 800 / (2 x 20)                = 720 turns/h
Seconds wheel  720 x 10/120                     = 60 turns/h      one per minute
Third wheel    60 x 9/75                        = 7.2 turns/h
Great wheel    7.2 x 12/72                      = 1.2 turns/h     one in 50 min
Barrel         1.2 x 17/102                     = 0.2 turns/h     one in 5 h
Minute wheel   1.2 x 25/45                      = 0.6667 turns/h
Cannon pinion  0.6667 x 45/30                   = 1 turn/h
Hour wheel     0.6667 x 10/80                   = 1/12 turn/h
Interm. date   1/12 x 80/32                     = 0.20833 turns/h
Date, day      0.20833 x 12/60                  = 1/24 turn/h     one in 24 h
Osc. pinion    60 x 120/15                      = 480 turns/h
Chrono wheel   480 x 25/200                     = 60 turns/h      one per minute
Hour counter   0.2 x 20/48                      = 1/12 turn/h     one in 12 h
```

The great wheel does **not** turn once an hour. It turns in 50 minutes and sits off centre. The driving pinion, held by friction on its arbor, and the minute wheel bring the speed to one turn per hour on the cannon pinion.

Minute counter: once per turn, a finger on the chronograph arbor moves the driving wheel by one tooth. The counter moves by 1/30 of a turn. In the model the step is solved on the drawn outlines: the finger pushes from 58.08 s and the jumper finishes at 59.97 s. The motion of cam, levers and hearts is described in [chronograph-state-machine.md](chronograph-state-machine.md).

Automatic winding: 36/28 x 11/54 x 10/65 x 7/50 = 0.00564. One ratchet turn needs about 177 rotor turns. Five of these eight numbers are estimates.

## Directions

Seen from the dial. From the caseback every direction is reversed.

| Part | Direction from the dial |
| --- | --- |
| Barrel | anticlockwise |
| Great wheel, driving pinion | clockwise |
| Third wheel | anticlockwise |
| Seconds wheel and small seconds hand | clockwise |
| Escape wheel | anticlockwise |
| Minute wheel | anticlockwise |
| Cannon pinion, hour wheel and hands | clockwise |
| Intermediate date wheel | anticlockwise |
| Date wheel, day wheel | clockwise |
| Date ring (inner teeth) | clockwise |
| Day disc | anticlockwise |
| Oscillating pinion | anticlockwise |
| Chronograph wheel and hand | clockwise |
| Minute-counter driving wheel | anticlockwise, in steps |
| Minute-counter wheel and hand | clockwise, in steps |
| Hour-counter wheel and hand | clockwise |
| Ratchet while winding | anticlockwise |
| Rotor in the winding direction | anticlockwise |

Two independent checks:

- On the date ring drawn in S2 p.7 the numbers increase anticlockwise, so a clockwise ring brings the next number to the window. On the day disc the names follow clockwise, so an anticlockwise disc brings the next day.
- S7 shows that the ratchet winds clockwise seen from the caseback. The gear chain gives the same direction to the rotor. S8, S10 and S11 report the same direction.

## Fine timing

The index lever turns by an angle a, up to 21° on either side. Its pin, at e = 0.26 mm from the axis, moves the slotted arm of the regulator, whose axis is D = 5.32 mm away: the regulator turns by atan(e sin a / (D + e cos a)), less than one degree. The pins slide along the last arc of the hairspring and change its active length L, about 110 mm; the frequency goes with 1/√L.

| Lever | Regulator | Active length | Rate |
| --- | --- | --- | --- |
| -21° | -0.96° | 109.94 mm | -18.6 s/d |
| one division, +3.5° | +0.17° | 109.88 mm | +3.2 s/d |
| +21° | +0.96° | 109.84 mm | +18.6 s/d |

Train, hands, calendar, reserve and chronograph all take this rate from the balance.

## What cannot be determined

- The teeth of the hidden pinions of the automatic winding, and the action of the one-way device inside the reversing wheel.
- The angles of lock, drop and impulse of the escapement. Only the 49° lift angle is documented.
- The exact moment of the day and date change. The model moves both discs from 22:30 to midnight; ETA only gives the 20:00-02:00 window.
- The slip torque of the friction parts, the torque of the mainspring and the change of amplitude.
- The number of dates per crown turn in position 2. The model uses 4.
