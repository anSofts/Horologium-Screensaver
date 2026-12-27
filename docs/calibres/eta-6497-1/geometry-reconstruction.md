# ETA 6497-1: geometry reconstruction

**English** | [Italiano](../../it/calibres/eta-6497-1/geometry-reconstruction.md)

Frame: X = 3 o'clock (crown), Y = 12 o'clock, Z = dial side. Depths are millimetres below the dial seat. Sources: **CT** = Technical Communication CT 6497-1, rev. 13; **IH** = Manufacturing Information IH 6497-1, rev. 04; **CT2** = Technical Communication CT 6497-2, rev. 06. Classes: VERIFIED = printed by ETA or measured without ambiguity on its drawings; RECONSTRUCTED = derived from evidence; ESTIMATED = assumed.

## Method

- **Plan views** (CT p. 1, both sides): vector graphics. The circles of Ø 37.20, 36.60 and 36.30 mm give one scale, 4.057 points per millimetre, within 0.05 %. Axes are centres of fitted circles.
- **Oblique views** (CT p. 6 to 23): parallel projections at 45°. Circles become ellipses with axes in the ratio 0.707; dividing by it gives back the plan of a flat part, and heights appear reduced by the same factor. The scale of each figure comes from a distance known from the plan views. Check: the seconds wheel measures 0.30 mm thick here and in the section of IH.
- **Section** Z0028408 (IH p. 10): vector drawing through the centre and seconds arbors, with the pitch lines of the pinions; scale from the Ø 2.00 mm of the hour wheel.
- **Teeth**: number of tips along the outline of the whole wheel after undoing the projection, checked with the strongest term of its angular spectrum.

The outlines in `src/calibres/eta6497/data/outlines.ts` are polygons of a few points; no drawing of ETA is reproduced.

## Axes

Uncertainty ± 0.02 mm; the two sides differ by 0.02 mm at most.

| Axis | X | Y | Read on | Class |
| --- | --- | --- | --- | --- |
| Centre | 0 | 0 | both sides | VERIFIED |
| Barrel | 4.49 | -8.37 | both sides | VERIFIED |
| Third wheel | -6.29 | -2.38 | both sides | VERIFIED |
| Seconds wheel | -10.25 | 0 | both sides; 10.25 printed in IH p. 8 | VERIFIED |
| Escape wheel | -10.69 | 4.40 | both sides | VERIFIED |
| Pallet fork | -7.99 | 6.82 | both sides | VERIFIED |
| Balance | -4.31 | 10.11 | both sides | VERIFIED |
| Minute wheel | 2.46 | 4.47 | dial side | VERIFIED |
| Crown wheel | 11.16 | 0 | caseback side | VERIFIED |
| Setting wheel | 9.97 | 0 | dial side | VERIFIED |
| Intermediate setting wheel | 7.63 | 2.49 | dial side | VERIFIED |

## Gears

| Mesh | Teeth | Axis distance | Module | Evidence |
| --- | --- | --- | --- | --- |
| Barrel / centre pinion | 88 / 12 | 9.50 | 0.190 | 88 counted, CT p. 15; 12 from its pitch line in the section (radius 1.14 mm; 12 teeth give 1.14) |
| Centre wheel / third pinion | 80 / 10 | 6.73 | 0.149 | both counted, CT p. 13 |
| Third wheel / seconds pinion | 60 / 8 | 4.62 | 0.136 | 60 counted; 8 from the pitch line (0.54 mm) and from one turn per minute |
| Seconds wheel / escape pinion | 70 / 7 | 4.42 | 0.115 | both counted, CT p. 13 |
| Cannon pinion / minute wheel | 12 / 36 | 5.11 | 0.213 | 36 counted, CT p. 11; 12 from the pitch line (1.28 mm) |
| Minute pinion / hour wheel | 10 / 40 | 5.11 | 0.204 | counted, CT p. 1, 11 and 23; pitch line of the hour wheel 4.08 mm |
| Crown wheel / ratchet wheel | 35 / 56 | 10.70 | 0.235 | both counted, CT p. 17 |
| Winding pinion / crown wheel | 13 / 35 | right angle | 0.235 | 13 counted, CT p. 9 |
| Setting wheel / intermediate | 16 / 16 | 3.41 | 0.213 | counted, CT p. 11; identical parts |
| Intermediate / minute wheel | 16 / 36 | 5.54 | 0.213 | as above |
| Sliding pinion / setting wheel | 10 / 16 | right angle | – | 10 counted, CT p. 9 |

The train closes exactly: 80/10 × 60/8 = 60 turns of the seconds wheel per hour, × 70/7 = 600 turns of the escape wheel, × 2 × 15 = 18,000 vibrations. The motion works give 12/36 × 10/40 = 1/12.

### Escape wheel: 15 teeth, against the drawing

The wheel has **15 teeth**. Three things agree:

- **Train and frequency.** 80/10 × 60/8 × 70/7 = 600 turns of the escape wheel per hour. ETA prints 18,000 vibrations, two for each tooth: 18,000 / (2 × 600) = 15.
- **Pallets.** On the plan view of CT p. 1 the stones embrace 60.3° about the escape axis: two and a half pitches of a wheel of 15 (60°). With 18 teeth it would be three whole pitches, and a lever escapement cannot work with a whole number.
- **Independent visual count.** On 27 December 2026 the owner of the project counted the teeth by eye, separately from this analysis, and found 15. The record does not say which specimen or picture was counted.

**Where the 18 comes from.** It is not a slip in counting. The drawing of the single part in CT p. 13 (position 12) really shows 18 teeth: they can be counted one by one on the page, and the analysis of its vector outline gives 18 tips, 20° apart on average. The teeth seen beside the pallet stones on CT p. 1 have the same spacing. That number was read on the drawing only and never used in the model: with this train 18 teeth would give 21,600 vibrations, against the 18,000 of the same document. For this part the drawing is therefore an illustration and not evidence. ETA does not explain the difference. 21,600 is the frequency of the 6497-2, but the only published count found for that calibre also gives 15 teeth, with another ratio of the train (120/10), so a drawing taken from the sister calibre remains a guess.

Class: RECONSTRUCTED, confirmed by the visual count.

### Power reserve and turns of the crown

The barrel turns once in 88/12 = 7.33 h: 46 h take 6.27 turns, 52 h take 7.09. One turn of the crown turns the ratchet wheel by 13/56, so these are 27.0 and 30.5 turns of the crown. IH p. 5 asks for "21 turns minimum", which give 4.88 turns of the ratchet wheel and about 36 h. The two statements do not describe the same thing; the model takes 21 as a documented minimum and 35 turns for a full wind (ESTIMATED: one turn of the barrel stays in the spring when the watch stops).

## Heights

| Item | Depth, mm | Uncertainty | Class |
| --- | --- | --- | --- |
| Main plate, flange | 0 to 2.25, 0 to 0.50 | printed | VERIFIED, IH p. 6 and 8 |
| Bridges | up to 4.20 | printed (1.95 above the plate) | VERIFIED |
| Overall height | 4.50 | printed | VERIFIED |
| Stem axis; stem travel | 1.85; 0.90 | printed | VERIFIED |
| Hour wheel; cannon pinion | 0.05-0.35; 0.35-0.85 | 0.02 | VERIFIED, section |
| Centre jewel, dial side; centre pinion; centre wheel; jewel in the bridge | 1.10-1.55; 1.80-3.20; 3.20-3.44; 3.54-3.99 | 0.02 | VERIFIED, section |
| Seconds jewel, dial side; seconds pinion; seconds wheel; jewel in the bridge | 0.30-0.60; 0.85-2.15; 2.15-2.45; 3.60-3.95 | 0.02 | VERIFIED, section |
| Third wheel; toothed lengths of its pinion | 0.89-1.19; 1.19-1.70 and 2.74-3.50 | 0.1 | RECONSTRUCTED: lengths from CT p. 13, place from the two meshes. The seconds wheel passes through the neck between them |
| Escape wheel; pinion | 1.11-1.37; 1.37-3.00 | 0.15 | RECONSTRUCTED in the same way |
| Barrel; its teeth | 0.85-2.90; 2.05-2.90 | 0.2 | RECONSTRUCTED: 2.05 and 0.85 mm high, CT p. 15; place: see below |
| Barrel pocket in the plate; step under the teeth | 0.42; 1.58 | 0.1 | RECONSTRUCTED, CT p. 6 |
| Ratchet wheel; crown wheel | 3.63-4.18; 3.25-4.22 | 0.1 | RECONSTRUCTED: thickness from CT p. 17, recesses from CT p. 15 |
| Keyless works: floor of the pockets | 1.00 | 0.1 | RECONSTRUCTED, CT p. 7 |
| Setting lever jumper; levers and wheels below it | 0.08-0.47; 0.50-0.98 | 0.1 | RECONSTRUCTED: thickness from CT p. 7 and 11 |
| Pallet bridge; its thin nose | 1.25-1.90; 1.57-1.90 | 0.15 | RECONSTRUCTED, CT p. 6 and 19 |
| Pallet fork | 1.09-1.40 | 0.1 | RECONSTRUCTED: 0.31 mm thick, level with the escape wheel |
| Balance rim | 2.30-3.10 | 0.2 | height 0.80 mm measured, place ESTIMATED between plate and centre wheel |
| Hairspring, roller, index, stud support, pointer | see `layout.ts` | – | ESTIMATED, stacked without contact |

**Place of the barrel.** The floor of its pocket lies 0.42 mm below the dial seat, but the drum does not rest on it: CT2 p. 8 shows a raised shoulder on the lid. On CT p. 15 the square of the arbor ends 1.21 mm above the teeth, and it must reach through the ratchet wheel (3.63 to 4.18). A drum seated on the floor of the pocket would end at about 2.5 and its square at 3.7, short of the ratchet wheel. The drum is therefore placed at 0.85 to 2.90, just below the barrel bridge at 3.00.

## Shapes

| Part | Basis | Class |
| --- | --- | --- |
| Train, barrel and balance bridges | plan view, CT p. 1; the wall is taken 0.2 mm outside the drawn edge of the bevel | VERIFIED |
| Pallet bridge, pallet fork, click | CT p. 17 and 19, laid over the plan view | VERIFIED |
| Limits of the thin nose of the pallet bridge | from the two steps of its edge | RECONSTRUCTED |
| Setting lever, yoke, plate of the jumper | CT p. 7 and 11; they coincide with the plan view within 0.1 mm | VERIFIED |
| Spring arm of the jumper | plan view: under load it lies up to 0.3 mm from its shape as a loose part | VERIFIED |
| Yoke spring, click spring | centrelines, CT p. 10 (picture C) and p. 17; last part of the click spring adapted to its hole | RECONSTRUCTED |
| Pockets of the plate | dial side: plan view; caseback side: CT p. 6 projected back, within 0.15 mm | RECONSTRUCTED |
| Dial keys | recesses on the caseback side, floor 1.55 printed in IH p. 8 | VERIFIED |
| Balance | radii 6.98 and 6.45 mm, three arms | VERIFIED |
| Hairspring | coils 0.235 mm apart from 0.62 to 3.64 mm, 12.9 turns, terminal arc of 4.24 mm radius; clockwise outwards seen from the dial | RECONSTRUCTED |
| Regulator | pins at 213.9°, stud at 153.5°, pointer at 34.2° about the balance axis (± 0.5°) | VERIFIED; travel of ± 4° ESTIMATED |
| Screws | places and heads from CT p. 1, heights from the side views of the parts | VERIFIED; depths ESTIMATED |

## Keyless works

At rest the pin of the setting lever lies in the first notch of the jumper, 3.50 mm from its pivot. The second notch is 20.4° away. This turn moves the finger of the lever by 0.79 mm along the stem; with the 0.11 mm of play that the drawing shows in the groove, this gives the 0.90 mm of travel printed by ETA.

## Disagreements between sources

- Escape wheel: the part drawing of CT p. 13 shows 18 teeth; train, frequency, pallets and an independent visual count give 15 (see above).
- Turns of the crown: 21 as a minimum, 27 needed for 46 h (see above).
- The horology-student page gives 120 / 10 and 15 teeth for the seconds wheel and escapement of the 6497-2. CT draws 70 / 7. Both close for their own frequency; only CT describes the 6497-1.
- The wheels of CT2 are illustrations: barrel, centre, third and seconds wheels are all drawn with 84 teeth. They were not used for counting.
- IH p. 10: the drawn projection of the seconds arbor is 0.70 mm, the printed one 0.75 mm. The printed value is used.

## Not measured

Interior of the barrel and mainspring; profile of the pallet stones beyond their visible faces; angles of lock, draw and drop; heights of roller, hairspring and regulator; play of the index pins; screw threads.
