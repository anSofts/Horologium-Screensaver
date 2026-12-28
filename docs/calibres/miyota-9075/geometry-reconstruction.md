# Miyota 9075: geometry reconstruction

**English** | [Italiano](../../it/calibres/miyota-9075/geometry-reconstruction.md)

Frame: X = 3 o'clock (crown), Y = 12 o'clock, Z = dial side. Depths are millimetres below the dial seat. Classes: VERIFIED = printed by Miyota, or measured or counted without ambiguity; RECONSTRUCTED = derived from evidence; ESTIMATED = assumed.

Sources, cited and never reproduced: **drawing** = [907500C0, 907500D0, A05000S0](https://miyotamovement.com/uploads/product/product_m9YtwqQGFnByRxrUZS.pdf); **chart** = assembly chart, pages [1](https://miyotamovement.com/uploads/product/product_odLsJm09HtPzC2UfXx.jpg), [2](https://miyotamovement.com/uploads/product/product_jT5rGU3dvbZk2iF17Q.jpg), [3](https://miyotamovement.com/uploads/product/product_ZnhaG105zCpMNbQe7s.jpg); [parts list](https://miyotamovement.com/uploads/product/product_awnkd0rbXJcW2B3ExM.pdf); [specification](https://miyotamovement.com/uploads/product/product_q7oxcb0QX4ifOT9vmZ.pdf); **photographs** = Monochrome Watches, [9075](https://monochrome-watches.com/miyota-9075-automatic-true-traveller-gmt-movement-deconstruction-history-miyota-manufacture-technical-perspective/) and [9015](https://monochrome-watches.com/miyota-9015-automatic-movement-deconstruction-history-miyota-manufacture-technical-perspective), the second mainly for parts with the same number in both lists.

## Method

- **One isometric projection.** Circles on the chart are ellipses of ratio 0.577 (measured 0.572 to 0.579). Stretching the page by √3 turns horizontal faces into plan views; heights move points vertically only.
- **Scale.** Four features with printed positions (barrel, two casing-clamp holes, hole for stem removal) give 24.53 px/mm and an azimuth of 40.03° on page 1, with residuals of 0.03 px. Rims of Ø 26.00 and 23.40 mm give 24.52 to 24.58 px/mm.
- **Axes without assumptions on height.** Pages 1 and 2 show the two sides of the plate. The horizontal place on the page does not depend on height, so two pages give X and Y; the vertical place then gives the depth. Parts seen from one side only are located on thin guards aligned by known holes.
- **Teeth.** The edge of the upper face is followed on the plan view, the teeth counted, and the period fitted on the visible arcs only. An independent count by another reader agrees.
- **Photographs.** Fitted on 17 holes of the bridge they leave 0.04 mm rms; on 18 points of the dial side, at different heights, 0.12 mm rms.

## Axes

± 0.03 mm where both sides were used, ± 0.06 otherwise. The values are in `src/calibres/miyota9075/data/layout.ts`.

| Axis | X, Y | Read on | Class |
| --- | --- | --- | --- |
| Barrel | 1.710, 6.381 | printed | VERIFIED |
| Centre wheel; escape wheel; balance; minute wheel; reverser | -4.60, 3.51; -2.14, -2.01; 1.57, -6.39; 2.17, -1.97; -7.02, 0.90 | both sides | VERIFIED |
| Third wheel | -2.83, 1.05 | page 1, two equal distances to its wheels of 60, photographs | VERIFIED |
| Pallet fork | -0.35, -4.19 | pallet bridge, by two dowels seen from both sides | VERIFIED |
| Intermediate 24-hour wheel; date wheel | -3.39, -1.30; 6.36, 0.13 | calendar plate; date dial guard | VERIFIED |
| Time corrector; intermediate correctors 1 and 2 | 2.15, 2.34; 4.14, 2.98; 5.60, 1.48 | minute wheel guard | VERIFIED |
| Ratchet sliding wheel 2; reductions 2, 3, 4 | 5.28, 4.85; -6.87, 2.93; -5.28, 4.56; -1.62, 5.14 | bridge and guards | VERIFIED |
| Crown wheel; sliding wheel 1; reduction 1 | 6.24, 0; 5.13, 2.07; -5.48, -1.66 | on the stem axis; middle of the slot; page 1 and photograph | RECONSTRUCTED |

## Gears

| Mesh | Teeth | Distance | Module | Evidence |
| --- | --- | --- | --- | --- |
| Barrel / centre pinion | 96 / 15 | 6.94 | 0.125 | photograph (9015, same part) / chart; see below |
| Centre wheel / third pinion | 60 / 10 | 3.02 | 0.086 | chart / hidden, closed by the train |
| Third wheel / fourth pinion | 90 / 9 | 3.02 | 0.061 | chart / partly hidden, closed by the train |
| Fourth wheel / escape pinion | 84 / 7 | 2.94 | 0.065 | chart / photograph |
| Third pinion / cannon driving wheel | 10 / 60 | 3.02 | 0.086 | as above / chart |
| Cannon pinion / minute wheel | 14 / 35 | 2.93 | 0.120 | half hidden, closed by 1/12 / chart |
| Minute pinion / hour wheel | 10 / 48 | 2.93 | 0.101 | chart |
| Hour wheel / intermediate 24-hour wheel | 48 / 24 | 3.62 | 0.101 | chart; 24 partly hidden, closed by 1/24 |
| Intermediate pinion / 24-hour hand wheel | 15 / 60 | 3.62 | 0.097 | chart |
| Index wheel / time corrector | 36 / 17 | 3.17 | 0.120 | chart |
| Time corrector / intermediate 1 / intermediate 2 | 17 / 18 / 17 | 2.10; 2.09 | 0.120 | chart; for 18 see below |
| Pinion of intermediate 1 / date wheel | 12 / 48 | 3.62 | 0.120 | chart |
| Winding pinion / crown wheel | 18 / 18 | right angle | 0.152 | chart; one tooth of the pinion is covered, ± 1 |
| Crown wheel / sliding wheels 1 / 2 | 18 / 13 / 24 | 2.35; 2.78 | 0.151 | chart |
| Pinion of sliding wheel 2 / ratchet | 15 / 50 | 3.88 | 0.119 | photograph, four teeth faint / chart |
| Rotor gear / reduction 1 | 51 / 46 | 5.72 | 0.118 | photograph (9015) and chart, ± 1 / chart |
| Pinion of reduction 1 / reverser | 18 / 37 | 2.98 | 0.108 | photograph / chart |
| Pinion of the reverser / reduction 2 | 10 / 26 | 2.04 | 0.113 | photograph / chart |
| Pinion of reduction 2 / reduction 3 / reduction 4 | 8 / 37 / 35 | 2.28; 3.71 | 0.101; 0.103 | photograph / chart / chart |
| Pinion of reduction 4 / ratchet | 8 / 50 | 3.55 | 0.123 | photograph / chart |

Exact closures: 60/10 × 90/9 = 60 turns of the seconds per hour; × 84/7 × 2 × 20 = 28,800 vibrations (20 escape teeth on the chart). Cannon pinion 60/10 × 10/60 = 1. Hour wheel 14/35 × 10/48 = 1/12; 24-hour hand × 48/24 × 15/60 = 1/24. Date wheel from the hour hand 36/18 × 12/48 = 1/2: one turn in 24 hours of **local** time, both ways. In B clutch and setting wheel have 12 teeth each: one turn of the crown is 12/36 of the hour hand, **four hours**.

Winding: the barrel turns once in 6.4 h, so 42 h are 6.56 turns, 29.2 of the crown (0.225 of the ratchet each) or 865 of the rotor. The 40 crown turns of the specification go past that; the sliding bridle allows it.

Directions as a check: with these meshes the rotor winds when it turns clockwise seen from the caseback, as the arrow of the specification shows.

- **Barrel, 96.** The chart allows 95 or 96. On an almost face-on photograph of the same barrel (001-992) the phase of the toothing followed all round gives 96; 95 appears only in one band where the signal vanishes. The module with 15 leaves is then 0.125.
- **Intermediate corrector 1, 18.** The chart alone allows 18 or 19, because the pinion covers part of the wheel. The module of 0.120 common to the whole corrector train asks for 18, and with 19 the date would drift by more than an hour a day.
- **Ratchet.** Its pinions of 8 and 15 leaves give modules of 0.123 and 0.119. The counts are clear; a corrected profile of the small pinion is a possible reason, not a proven one.

## Findings about the mechanism

- In B the setting wheel meets **intermediate corrector wheel 2**; the part called time corrector wheel stands next to the index wheel. The two intermediate wheels have separate axes.
- The **click acts on the lower wheel of the reverser**, not on the ratchet wheel: two photographs show it. The reduction train stays geared to the ratchet and so holds the spring.
- The third pinion takes the motion from the centre wheel and gives it to the driving wheel of the cannon pinion.
- The arm of the brake lever stands in the groove of the clutch wheel; its tip rests about 1.1 mm from the balance rim.
- 17 bearing jewels, two pallet stones, the impulse jewel and four in the shock settings make the documented 24.

## Heights

The dial seat is the dial side of the spacer 212-B12, from which the drawing counts: the rotor then ends at the documented 4.92.

| Item | Depth, mm | Class |
| --- | --- | --- |
| Spacer; calendar plate rim; main plate; flange; stem axis | 0-0.40; 0.40-1.00; 1.20-2.85; 1.70-2.20; 2.55 | VERIFIED, drawing |
| Bridge shelf; bridge top; rotor weight | 2.85-3.35; 4.42; 3.62-4.91 | VERIFIED, drawing |
| Plate jewels, face towards the train: barrel, centre, third, escape, pallet, reverser | 1.76, 1.43, 1.32, 2.05, 1.68, 1.87 | RECONSTRUCTED, ± 0.05 |
| Bridge jewels: barrel and reductions 2, 3; third; escape; reverser | 4.31; 3.83; 4.02; 3.92 | RECONSTRUCTED, ± 0.05 |
| Barrel; its teeth, at the dial end | 2.00-3.10; 2.00-2.35 | RECONSTRUCTED, ± 0.1 |
| Other wheels, levers, springs | `layout.ts` | ESTIMATED, ± 0.1 to 0.2: stacked in order of assembly |

Turning parts, treated as cylinders, and the traced flat parts were compared in pairs: they share a depth only where they mesh, slide, or where a pocket, opening or crank is foreseen. This check does not include the pockets of the main plate, which were not measured.

## Keyless works

- The setting lever turns at (9.40, -1.94), the hole for stem removal of the drawing. Its arm fills the groove of the stem, 8.405 to 9.55 mm from the centre.
- The notches of its spring are about 12.5° apart: stem travel 0.43 and 0.87 mm, RECONSTRUCTED, ± 0.1.
- The slot of the operating lever has one level for A and B and another for C, about 10° of turn; the axis distances ask for 7.2° between intermediate corrector 2 and minute wheel.
- Check: a photograph shows position B. Setting wheel and both lever pins lie within 0.2 mm of the computed places.
- The clutch wheel touches the setting wheel on the dial side of the stem, so the crown turned clockwise from outside moves the hands backwards in B and C: RECONSTRUCTED from the heights, not seen in a document.

## Shapes

Outlines follow the upper faces on the chart (VERIFIED in shape, places ± 0.1 mm); the rotor comes from the drawing. The setting lever spring is trimmed by up to 0.1 mm beside corrector 2; the slots of yoke and operating lever were read by eye. Balance radii 4.23 and 3.75 mm, two arms: RECONSTRUCTED. Regulator: pins 161°, stud 216.7°; the hairspring runs outwards anticlockwise from the dial; coils and strip ESTIMATED. The 31 screws are located within ± 0.1 mm; their sizes and depths are ESTIMATED.

## Not known

Inner heights beyond those listed; interior of the barrel; which wheel of the reverser runs free (taken: the upper) and the teeth of the lower one (taken: 37); Breguet teeth of the clutch; place of the clutch along the stem (± 0.2); angles of lock, draw and drop; pockets of the main plate; threads.

## Corrections made while building the solids

- **Date finger.** Its plate lies 0.35 mm above the teeth of its wheel, so on the isometric chart it appears shifted. Traced around the centre of the teeth, the finger would have cut into the date ring; around its own pivot its tip lies at 2.17 mm, against 2.18 measured separately.
- **Right shelf of the large bridge.** The trace stands up to 0.5 mm outside the case fitting circle, which is impossible: the model cuts it there. The same holds for the ends of the balance bridge and of the calendar plate, by 0.2 mm at most.
- **Lower jewel of the escape wheel.** Set 0.1 mm deeper than measured, to clear the driving wheel of the cannon pinion.
- **Yoke and operating lever.** Trimmed by 0.2 mm at most where they pass the minute wheel and the barrel.
- **Arms of the wheels.** Counted on page 1 of the chart: five on centre, third and seconds wheel, four on the escape wheel.
