# Breguet 569: geometry reconstruction

**English** | [Italiano](../../it/calibres/breguet-569/geometry-reconstruction.md)

Frame: X = 3 o'clock (crown), Y = 12 o'clock, Z = dial side, origin = centre of the main plate. Depths are millimetres below the dial face of the main plate; what stands above it has a negative depth. Classes: VERIFIED = printed, or counted or measured without ambiguity on face-on photographs; RECONSTRUCTED = derived from evidence; ESTIMATED = assumed. Numbers of pictures are those of The Naked Watchmaker (S3 in [specifications](specifications.md)), in the order of the page.

**There is no technical drawing.** Every size below comes from photographs. They are less precise than a drawing: about 0.05 mm in plan and 0.1 mm in height for what is well seen, much worse for what is hidden. No picture is reproduced in the project, and the lettering of the maker is left out.

## Method

- **Scale.** The edge of the plate, Ø 36.1 mm (16 lignes; the maker prints 36). Its image is round within 0.4 % on pictures 19, 57 and 58, which are therefore face-on.
- **Parallax.** Parts at different heights shift and grow on a photograph. Position and tilt of the camera were calculated for thirteen photographs, together with the places in space of the points seen on several of them (pivots, jewels, pins, holes). Four show the caseback side (57, 58, 84, 85), nine the dial side (19, 21, 22, 29, 34, 35, 37, 62, 63). The remaining error is about one pixel, 0.03 mm, on the caseback side and two to five on the dial side; single points on the tall arbor of the minute hand are off by up to 21.
- **Link between the two sides.** The two groups share only axes and holes, which do not fix the distance between the faces. It comes from the thickness of the edge of the plate on 21 and 35, 3.1 mm.
- **Separate parts** (cage 41, 43, 45, 53; balance 47; fusee 75, 76; drum 71; train 83; chain 73) are scaled by a diameter already known.
- **Exploded pictures** (44, 68, 72, 74, 78) are computer drawings. They serve for numbers of teeth and for the order of the parts, not for sizes, unless a photograph agrees.
- **Check by drawing over.** Outlines, wheels and circles were projected back on 19, 45, 57 and 58 and looked at: bridges, levers and wheels fall on their edges within 0.1 mm, single corners within 0.2.

## Axes

Places are measured first and then moved by 0.05 mm at most, 0.07 for the cage and 0.12 for the minute wheel, so that each centre distance is exactly that of its two gears.

| Axis | X | Y | Read on | Uncertainty | Class |
| --- | --- | --- | --- | --- | --- |
| Cage, balance | 4.04 | 7.85 | 19, 34, 63 | 0.1 | RECONSTRUCTED |
| Second wheel | 2.07 | 3.52 | 57, 58, 84, 85 | 0.05 | VERIFIED |
| Large wheel | -2.43 | -1.03 | 57, 58, 85 | 0.05 | VERIFIED |
| Fusee | 5.19 | -7.07 | both sides | 0.05 | VERIFIED |
| Drum | -9.86 | -0.23 | both sides | 0.05 | VERIFIED |
| Minute-hand arbor, dial | -4.53 | -7.44 | both sides | 0.05 | VERIFIED |
| Minute wheel | -7.03 | -10.41 | 29, 34, 35 | 0.2 | RECONSTRUCTED |
| Contrate winding wheel | 13.45 | 0 | 57 | 0.05 | VERIFIED |
| Winding intermediate | 9.70 | -2.58 | 57 | 0.05 | VERIFIED |
| Setting wheels 1 to 5 | 10.39; 13.15; 14.11; 9.66; 3.05 | 0; -3.03; -6.66; -9.62; -11.92 | 57, 58, 84, 85 | 0.05 | VERIFIED |
| Setting pillar | -2.56 | -12.95 | 57, 58, 63 | 0.05 | VERIFIED |
| Stop star | 1.54 | -15.90 | 19 | 0.1 | VERIFIED |

On the cage, escape wheel, lever and balance stand in one line: the lever is 2.85 mm from the balance and 2.80 from the escape wheel (45, 53; ± 0.05). At the reference angle of the model the escapement points to 6 o'clock, as it nearly does on 19.

## Gears

The first column of distances is measured, before any adjustment.

| Mesh | Teeth | Measured distance | Distance used | Module |
| --- | --- | --- | --- | --- |
| Great wheel / large pinion | 144 / 18 | 9.74 | 9.72 | 0.120 |
| Great wheel / pinion of the minute-hand arbor | 144 / 18 | 9.77 | 9.72 | 0.120 |
| Large wheel / second pinion | 140 / 20 | 6.40 | 6.40 | 0.080 |
| Second wheel / cage pinion | 120 / 14 | 4.83 | 4.76 | 0.071 |
| Fixed wheel / escape pinion | 120 / 16 | 5.65 | 5.65 | 0.083 |
| Winding spur / intermediate | 28 / 37 | 4.59 | 4.55 | 0.140 |
| Intermediate / wheel on the fusee arbor | 37 / 54 | 6.40 | 6.37 | 0.140 |
| Setting 1 / 2 | 44 / 38 | 4.13 | 4.10 | 0.100 |
| Setting 2 / 3 | 38 / 37 | 3.77 | 3.75 | 0.100 |
| Setting 3 / 4 | 37 / 70 | 5.38 | 5.35 | 0.100 |
| Setting 4 / 5 | 70 / 70 | 7.01 | 7.00 | 0.100 |
| Setting 5 / pillar | 70 / 44 | 5.70 | 5.70 | 0.100 |
| Pillar / minute wheel | 55 / 72 | 5.15 | 5.14 | 0.081 |
| Cannon pinion / minute wheel | 24 / 72 | 4.00 | 3.89 | 0.081 |
| Minute pinion / hour wheel | 12 / 48 | 4.00 | 3.89 | 0.130 |

Distances that nobody had adjusted give round modules: 0.12, 0.08, 0.10 and 0.14. This is the strongest check of counts and places together, because a wrong tooth or a wrong scale would spoil it.

### How the teeth were counted

Rims were unrolled along their ellipse and counted in two separate ways, by marking each tooth and by the phase of the periodic signal. The counts were done by two agents. They were not completely blind: a first list was known for the main wheels. Evidence and class of every gear are in `src/calibres/breguet569/data/layout.ts`.

| Point in doubt | What was seen | Decision |
| --- | --- | --- |
| Escape pinion | only from the side, 41 and 54: 13 to 16; its module gives 16.3 ± 0.7 | 16: 18,000 vibrations with 120 and 20 teeth allow nothing else |
| Cage pinion | only from the side, 41: the visible lines fit 12 or 13 better | 14: diameter gives 13.4 to 13.8, and only 14 gives 60 turns an hour. The lines may be reflections |
| Pinion of the minute-hand arbor | 63 and 74: 16 to 18 | 18: one turn an hour from the great wheel |
| Winding intermediate | one count first gave 38 | 37: all teeth found one by one on 61, and centre distances of 0.14 module |
| Winding spur | 28 ± 1 | 28: measured distance 4.59, 28 teeth give 4.55 and 29 give 4.62, so 29 is not excluded |
| Cannon pinion | not on any photograph; on 74, 24 ± 1 | 24, with 72, 12 and 48 for exactly 12 to 1. The minute pinion is not visible at all: ESTIMATED |
| Planet pinion of the fusee | hidden everywhere | 14 ± 1 from its centre distance |
| Winding and sliding pinion | edge-on | 14, ESTIMATED |

The great wheel and the cone of the fusee are not one piece: the differential between them makes the cone turn 0.844 times as fast as the great wheel, one turn in 9.47 h. With 13 or 15 leaves on the planet pinion it would be 9.35 or 9.60 h.

## Direction of the escapement

On 45, taken from the dial side, the club teeth of the escape wheel lean clockwise. The cage turns clockwise and its fixed wheel is external, which also asks for a clockwise escape wheel relative to the cage. The two agree: the shared escapement, which turns anticlockwise, is used turned over (`escapementFace: 'caseback'`).

The stones embrace 61° about the escape axis, three and a half pitches of 20 teeth (63°). Lift angle, lock, draw and drop are not published and cannot be measured: ESTIMATED.

## Fusee, chain and drum

- **Chain crossed.** On 62 and 63 the chain leaves the cone on one side and meets the drum on the other, so cone and drum turn opposite ways: while the watch runs, the drum clockwise and the cone anticlockwise. VERIFIED.
- **Groove.** On 76 it climbs anticlockwise from its hook. Radii of the chain 7.2 at the foot and 5.2 at the top (± 0.1), 0.54 mm of height for each turn. The groove is 6.1 to 6.6 turns long; the model uses six, which the stop star of seven places also suggests. Class: RECONSTRUCTED for the number of turns.
- **Chain.** 73 shows about 152 links, in turn 2.05 and 1.22 mm between the rivets, 248 mm in all. This number was not used to build the model. With six turns on the cone the length needed is 249 mm.
- **Drum.** Body Ø 12.8, covers Ø 13.2 and 13.8. The chain is hooked at the top; on the drum of the unwound watch its last turn lies at the bottom, facing the foot of the cone. For six turns of the cone the drum turns 5.46 times. The two springs are only seen on the exploded picture: ESTIMATED.

## Heights

| Item | Depth, mm | Uncertainty | Class |
| --- | --- | --- | --- |
| Main plate, raised and low field of the caseback side | 0 to 3.1; 0 to 1.8 | 0.1; 0.2 | RECONSTRUCTED: edge on 21, 22, 35, 62 |
| Keyless bridge, outer face | 4.44 | 0.1 | RECONSTRUCTED, 21 |
| Tip of the minute-hand arbor | -6.46 | -6.2 to -6.5 | RECONSTRUCTED |
| Dial, upper face; bridge of the dial | -5.5; -5.05 | 0.1 | RECONSTRUCTED, 21, 22, 35 |
| Bridge of the cage, upper face | -6.15 | 0.1 | RECONSTRUCTED, 19 with 21 and 22 |
| Fusee: flange; top | -0.6 to 0.42; -4.15 | 0.1 | RECONSTRUCTED, three photographs |
| Drum: lower cover; upper cover | -0.1; -4.2 | 0.1 | RECONSTRUCTED, 37, 62 |
| Cage, from pivot to pivot | 9.1 long | 0.15 | RECONSTRUCTED, 41, where both pivots are cut by the edge |
| Teeth of the fixed wheel | -0.2 to 0.12 | 0.1 | RECONSTRUCTED, 22, 35, 62 |
| Large, second and setting wheels | `layout.ts` | 0.2 | ESTIMATED, stacked between the measured faces of plate and bridges |
| Inside of drum and fusee; motion works | `layout.ts` | 0.3 | ESTIMATED, in the order of the exploded pictures |

**Total height.** The parts above the plate reach 6.2 to 6.5 mm and those below 4.44: 10.7 to 10.9 mm. The maker prints 10.9. The heights were measured before the sum was made; then the tip of the arbor was set at the upper end of its range.

**Room for the cage.** Its ring passes over the flange of the fusee, 0.6 mm from the chain on the cone; the escape wheel passes 0.1 mm or less from the second turn of the chain. This gap is smaller than the uncertainty of the measurement.

## Shapes

| Part | Basis | Class |
| --- | --- | --- |
| Bridges, clicks, springs, levers of the setting works | outlines on 57 and 58, projected at their height | VERIFIED in plan |
| Bridge of drum, fusee and dial | arms and feet on 19; wall between disc and plate from 21, 66 and 67 | VERIFIED for the arms, RECONSTRUCTED for the wall |
| Bridge of the cage, stop star and jumper, reserve scale | 19 | VERIFIED |
| Cage | 45 and 53 in plan, 41 in height; ring Ø 16.7 (S4 prints 17) | VERIFIED |
| Balance | 47; Ø 13.4 (S4 prints 13); four gaps at 45° with the gold screws | VERIFIED |
| Hairspring | 47: 13.1 flat turns from 0.65 to 3.22 mm, anticlockwise outwards | VERIFIED; thickness and height of the strip ESTIMATED |
| Overcoil | 47, with the spring out of the watch: 294° from the joining plate to the stud. Stud placed from 43 | RECONSTRUCTED |
| Lever | horns and stones only on 45 | ESTIMATED between them |
| Pockets of the plate | caseback side: circles on 85, whose centres fall within 0.3 mm of the wheels; dial side: 34 and 63 | RECONSTRUCTED; depths ± 0.2 |
| Screws | 62 of them, from 19, 43, 45, 57, 58, 63; those inside drum and fusee from exploded pictures | places VERIFIED or RECONSTRUCTED one by one; shanks ESTIMATED |

**Overcoil in the model.** Overcoil and flat coils are one elastic strip with the measured shape, 15.8 mm of 176, held by the foot at the stud and by the collet. It keeps its length and bends in plan; the two heights are only drawn. The joining plate, 0.55 mm long, bends like the strip. A terminal curve that keeps the coils exactly concentric has its centre of gravity in a place given by Phillips' condition. The measured curve does not meet it: the spring was photographed out of the watch. In the model the coils therefore still shift sideways, by up to 0.3 mm.

**Cage and stud holder.** Photographs 43, 44 and 48. The feet of the upper cage taper on the ring and are held in line by two steel pins each. The stud holder is a split ring round the collar of the cage, widened to a sector; a polished clamp lies on it with two sunk screws. Its heights are estimated. The regulating screws have square heads. The jewel of the cage bridge sits in a gilt setting, photograph 30.

**Ends of the spring.** Photographs 44 and 47 show both. Inside, a silicon collet with three open lobes, in one piece with the coils. Outside, a silicon foot in the shape of a T, whose neck enters a slit in the brass stud. Ring and holes of the collet are estimated.

## Lever beside the fixed wheel, and stop works

The lever beside the fixed wheel (32, 33) is not a stop for the balance. The text of S3 describes it as a safety catch that keeps the cage from moving upwards after a severe impact. No picture shows a stop for the seconds.

The part beside the fusee is a star with six short teeth and one long finger, held by a jumper (19, 28, 63). It counts the turns of the cone. How the flange moves the short teeth is not visible.

## Conflicts and open points

- Pinions of cage and escape wheel: the count from the side does not agree with the number that closes the train (see above).
- Reserve indicator: rings of 54 and 80 teeth, counted on 68. With simple planets the arrow would make 1.7 turns. The scale is only about 24° long and asks for a further ratio of 3/2 in the planets, which are hidden. RECONSTRUCTED.
- Turns of the crown for a full wind: 112 from the wheels, with a winding pinion that is only ESTIMATED. No source gives a number.
- On 57 a screw stands in the pocket of the drum click, on 58 the same place is an empty hole. Its task is not known and it is left out.
- Under the planets of the reserve indicator the exploded picture shows something red. If these are jewels, the list of 43 has to change ([specifications](specifications.md#the-43-jewels)).

## Not measured

Interior of the drum and of the springs; lower side of the bridges, apart from 61, 66 and 67; second notch of the setting lever jumper and travel of the stem (0.8 mm, ESTIMATED); shape of the horns and of the roller; play of the pivots; thickness of the jewels; threads.

## Changes made while building the solids

- **Setting lever and yoke.** Their fingers pass under the stem, 0.25 to 0.6 mm deeper than the rest of the part. On the photographs only the outline is visible.
- **Retaining ring of the fusee.** Its bore is 13.96 mm instead of 12.4, so that the three ruby pads fit inside it.
- **Foot of the cage.** The base is open around the escape pinion; the foot with its jewel hangs from two walls beside it.
- **Screw of the second-wheel bridge.** Its shank (always an estimate) is 0.65 mm long, to stay clear of the fixed wheel.
- **Spring of the fusee click.** It ends on the tail of the click, before the screw that the traced line would cross.
