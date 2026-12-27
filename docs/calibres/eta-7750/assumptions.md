# ETA/Valjoux 7750: assumptions and feasibility

**English** | [Italiano](../../it/calibres/eta-7750/assumptions.md)

Not an official ETA or Swatch Group document. This page lists what the model assumes because no source gives it. Values refer to the code on 26 December 2026.

## Estimates

### Teeth

| Estimate | Value | Reason |
| --- | --- | --- |
| Winding pinion | 16 | partly visible in S1 p.6. It gives about 34 crown turns for 54 h |
| Ratchet driving pinion | 7 | hidden; the 5.43 mm distance and the ratchet module give 7.2 |
| Reduction pinion | 10 | mostly hidden; compatible with the centre distance |
| Reversing wheel | gear 28, pinion 11 | partial count in S1 p.21; centre distance |
| Rotor gear | 36 | S2 p.6 no. 48-2, a drawing with generic teeth; partial count in S1 p.25 |
| Sliding pinion, setting teeth | 16 | not counted |

### Shapes and heights

| Estimate | Value | Reason |
| --- | --- | --- |
| Internal levels not listed in the geometry page | see `layout.ts` | order from S6 fig. 4; thickness chosen to leave clearance |
| Counter hands, 0.7 mm above the dial seat | 0.7 mm | printed in Z0048782, but from a plane that is not named |
| Lever outlines | from S6 | the current outlines are not dimensioned. Shapes of 1973-1975 are used |
| Finger of the minute counter | shape | S1 p.41 shows it as a scheme only |
| Working edges of lower cam and reverser | computed envelope | patent outlines completed so that the contacts close |
| Stop lever, rocking bar, calendar jumpers | pivots | not visible or not measurable |
| Screws, bearing | lengths; 7 balls | not stated |
| Balance | Ø 9.6 mm, 3 arms | visual proportion; no value from ETA |
| Balance spring | 12 coils, strip 0.035 mm, play of the pins | direction, stud, pins and last arc come from ETA's drawings; these values do not |
| Index lever | pin 0.26 mm off the axis, tip 0.13 mm longer than drawn | the offset is read on the perspective of S1 p.14, the length on photographs. The range of about 19 s a day on either side follows from them; ETA states none |
| Mainspring | number of coils and shape | illustration only |
| Hearts | radii between 0.5 and 2.2 mm, linear growth | S6 fig. 1 and fig. 5; true profile unknown |
| Dial, hands, crown, pushers | free | they are not part of the supplied movement |

### Motion

| Estimate | Value | Reason |
| --- | --- | --- |
| Pusher stroke | 0.11 s press, 0.05 s hold, 0.13 s release | plausible duration of a quick push |
| Fall of the hammer | 0.028 s | plausible; no source |
| Fall of the brake | 0.04 s | long enough not to touch the wheel when START passes the middle position; no source |
| Cam step | 13.5° | measured on S6 fig. 1-3 |
| Order of the movements within one push | brake off before mesh, brake on after the pinion is out | needed to avoid conflict; S6 gives the end positions, not the timing |
| Minute step | contact 58.08 s, jumper from 59.90 s, end 59.97 s | solved from the drawn finger and wheel; the shape of the finger is the estimate |
| Stroke of the hour hammer | starts at 44 % of the pusher travel, then a table | the first part follows the contact with its lever; the end is simplified |
| Escapement angles | unlock 1.75°, impulse 8°, drop 1.5° and others | usual Swiss lever values; only the 49° lift is documented |
| Amplitude | 285° | plausible for a wound movement |
| Stem travel per step | 0.4 mm | not stated |
| Corrections per crown turn, position 2 | 4 | not stated |
| Direction in position 2 | clockwise date, anticlockwise day | S8 only |
| Day and date change | from 22:30 to midnight, with a final jump | S1 says slow-switching and excludes 20:00-02:00; no exact time |
| Barrel turns kept in reserve | 2 | technical choice of the energy model |

## Simplifications

- No force, friction, torque or amplitude is calculated. The chronograph does not reduce the amplitude or the power reserve.
- At the start, the oscillating pinion always meshes cleanly.
- Most springs are rigid. The hour spring does not bend, and small overlaps remain between levers that are not solved by contact. The values are in the [state machine page](chronograph-state-machine.md).
- The double corrector does not reach the day star. The day is corrected by the program, not by the drawn part.
- Eccentrics are drawn at their nominal position and cannot be adjusted.
- Jewels are 25 in the specification. S1 does not list their positions, so their distribution is reconstructed.

## Documentary coverage

Strong: more than one ETA drawing. Partial: ETA drawing without dimensions, or patent only. Weak: hidden or not published.

| Subsystem | Identity of parts | Plan position | Heights | Teeth or function | Main sources |
| --- | --- | --- | --- | --- | --- |
| Plates and bridges | strong | strong | partial | - | S1, S2 |
| Going train | strong | strong | partial | strong | S1, S2 |
| Escapement and balance | strong | partial | weak | partial: 49° and frequency only | S1, S2 |
| Motion work | strong | strong | strong near the centre | strong | S1, S2 |
| Manual winding | strong | partial | partial | partial: winding pinion estimated | S1, S6 |
| Automatic winding | strong | partial | weak | weak: hidden pinions and one-way device | S1, S7 |
| Keyless works | strong | partial | weak | partial: functions documented, strokes not | S1 |
| Calendar | strong | strong for the wheels | partial | strong for the wheels, weak for the corrector | S1, S2, S5 |
| Chronograph control | strong | partial | partial | strong for the sequence | S6, S1 |
| Minute counter | strong | strong | partial | strong | S1, S6 |
| Hour counter | strong | partial | partial | strong for the function | S6, S1 |

## Feasibility gate

- **Go**: the documents support the function and the arrangement.
- **Go with declared reconstruction**: the function is documented, but part of the geometry or of the numbers is reconstructed. The interface must say so.
- **Stop**: not enough evidence to show the part.

| Subsystem | Conclusion | Condition |
| --- | --- | --- |
| Going train | Go | |
| Motion work | Go | |
| Plates and bridges | Go with declared reconstruction | outlines redrawn, thickness estimated |
| Escapement and balance | Go with declared reconstruction | angles declared as estimated |
| Manual winding | Go with declared reconstruction | winding pinion estimated |
| Automatic winding | Go with declared reconstruction | direction may be shown; the ratio must not be presented as an ETA value |
| Keyless works | Go with declared reconstruction | strokes estimated |
| Calendar | Go with declared reconstruction | corrector and time of change estimated |
| Chronograph control | Go with declared reconstruction | shapes from the patent, times estimated |
| Minute counter | Go with declared reconstruction | angle of the finger estimated |
| Hour counter | Go with declared reconstruction | condition met: disc, heart and friction wheel are in the order of the sources and the rim is toothed. Hour hammer and spring stay simplified |
| Inside of the reversing wheel | **Stop** as a reconstruction | the model shows a simplified ratchet ring with two clicks. It explains the function only: one direction winds, the other is free |
| Forces, torque, amplitude, rate | **Stop** | not simulated and not to be suggested |
| Lubrication and adjustment as a procedure | **Stop** | outside the teaching purpose; refer to ETA |

No subsystem blocks the project as a whole.
