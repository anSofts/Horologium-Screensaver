# ETA/Valjoux 7750: geometry reconstruction

**English** | [Italiano](../../it/calibres/eta-7750/geometry-reconstruction.md)

Not an official ETA or Swatch Group document. ETA does not publish dimensioned drawings of the parts. Except for the values marked as documented, every dimension here is a measurement on a drawing. The code is in `src/calibres/eta7750/data/layout.ts` and `levers.ts`.

## Coordinate frame

Millimetres. X points to 3 o'clock (crown), Y to 12 o'clock, Z to the dial. The dial seat is at Z = 3.00, so the caseback side is at Z = 3.00 - 7.90 = -4.90. A "depth" is a distance below the dial seat: Z = 3.00 - depth.

ETA and the patent draw plan views with the crown up.

| View | Right on the page | Up on the page |
| --- | --- | --- |
| From the bridges | +Y (12 o'clock) | +X (3 o'clock) |
| From the dial | -Y (6 o'clock) | +X (3 o'clock) |

## Plan views and scales

| Drawing | Scale | Note |
| --- | --- | --- |
| Main plate, dial side, S2 p.6 no. 1 | 2.588 pt/mm | fitted on 13 axes |
| Barrel bridge, S2 p.6 no. 18 | 2.582 pt/mm | fitted on 7 axes |
| Patent fig. 1 | 53.4 px/mm along X, 51.6 px/mm along Y | image is about 3.4 % narrower along Y; corrected by the two scales |
| Patent fig. 5 | 75 px/mm | dial side, placed on the hour-counter axis |

The first scale came from the 30.00 mm diameter. As a separate check, the centres of the circles were read again from the vector data of S2 p.6. They were then fitted to the axes of the model with one scale and one translation.

| Fit | Axes | Mean error (rms) | Largest error |
| --- | --- | --- | --- |
| Barrel bridge | 7 | 0.029 mm | 0.040 mm (ratchet driving wheel) |
| Main plate | 13 | 0.031 mm | 0.056 mm (escape wheel) |

The two scales differ by 0.2 %. With these scales, the largest radius of the drawn outline is 15.0 mm on the bridge and 15.2 mm on the plate. The absolute scale is therefore uncertain by about 1 %, or 0.1 mm at the edge.

## Axes

"Plate" and "bridge" mean that the axis was found again as a circle in the independent fit. "Eye" means that it was read on a rendered plan view, or placed from a wheel, and not confirmed by the fit.

| Axis | X | Y | Radius | How |
| --- | --- | --- | --- | --- |
| centre (chronograph, cannon, hour, rotor) | 0 | 0 | 0 | origin |
| barrel, ratchet | 2.56 | -7.24 | 7.68 | eye, on the ratchet recess of the bridge |
| great wheel, driving pinion | -5.25 | -4.57 | 6.96 | plate and bridge |
| third wheel | -9.73 | -4.09 | 10.55 | plate and bridge |
| seconds wheel | -8.05 | 0 | 8.05 | bridge |
| escape wheel | -11.05 | 2.87 | 11.42 | plate and bridge |
| pallet fork | -8.80 | 4.82 | 10.03 | plate |
| balance | -6.40 | 6.93 | 9.43 | plate |
| minute wheel | -4.40 | -0.48 | 4.43 | plate |
| intermediate date wheel | 0 | 5.55 | 5.55 | plate |
| date wheel | 3.45 | 5.67 | 6.64 | plate |
| day wheel | -2.90 | 3.60 | 4.62 | plate |
| minute counter | 0 | 8.00 | 8.00 | plate |
| minute-counter driving wheel | 2.06 | 3.65 | 4.19 | bridge |
| hour counter | 0 | -8.00 | 8.00 | eye, and patent fig. 1 |
| oscillating pinion, meshed | -3.85 | 0.96 | 3.97 | plate (lower pivot) |
| crown wheel, cam | 7.94 | 0 | 7.94 | eye; on the stem axis, as required by S6 |
| ratchet driving wheel | -2.54 | -9.10 | 9.45 | bridge |
| reduction wheel | 1.30 | -7.92 | 8.03 | eye |
| reversing wheel | 1.25 | -4.83 | 4.99 | eye |
| setting wheel | 3.10 | 0.72 | 3.18 | plate |
| intermediate setting wheel | 6.20 | 0 | 6.20 | eye |

## Check with centre distances and modules

Two meshing wheels share one module: m = 2a / (z1 + z2). The axes and the teeth were obtained separately, so a mistake in either would give modules that disagree along a chain.

| Mesh | Centre distance a, mm | Module, mm |
| --- | --- | --- |
| barrel 102 / great pinion 17 | 8.25 | 0.1387 |
| great wheel 72 / third pinion 12 | 4.51 | 0.1073 |
| third wheel 75 / seconds pinion 9 | 4.42 | 0.1053 |
| seconds wheel 120 / escape pinion 10 | 4.15 | 0.0639 |
| seconds wheel 120 / oscillating pinion 15 | 4.31 | 0.0638 |
| driving pinion 25 / minute wheel 45 | 4.18 | 0.1194 |
| minute wheel 45 / cannon pinion 30 | 4.43 | 0.1180 |
| cannon pinion 30 / setting wheel 24 | 3.18 | 0.1179 |
| setting wheel 24 / intermediate wheel 30 | 3.18 | 0.1179 |
| minute pinion 10 / hour wheel 80 | 4.43 | 0.0984 |
| hour wheel 80 / intermediate date wheel 32 | 5.55 | 0.0991 |
| intermediate pinion 12 / date wheel 60 | 3.45 | 0.0959 |
| intermediate pinion 12 / day wheel 60 | 3.49 | 0.0971 |
| oscillating pinion 25 / chronograph wheel 200 | 3.97 | 0.0353 |
| minute driving wheel 20 / minute counter 30 | 4.81 | 0.1925 |
| barrel pinion 20 / hour-counter wheel 48 | 2.67 | 0.0785 |
| crown wheel 45 / ratchet 50 | 9.02 | 0.1899 |
| ratchet driving pinion 7 / ratchet 50 | 5.43 | 0.1905 |
| reduction pinion 10 / ratchet driving wheel 65 | 4.02 | 0.1071 |
| reversing pinion 11 / reduction wheel 54 | 3.09 | 0.0951 |
| rotor gear 36 / reversing wheel 28 | 4.99 | 0.1559 |

Three groups work as real cross-checks, because one wheel meshes with two others:

- Seconds wheel: 0.0639 and 0.0638. The difference is 0.2 %.
- Minute wheel, cannon pinion and setting wheel: 0.1194, 0.1180 and 0.1179. The difference is 1.3 % at most.
- Ratchet: 0.1899 and 0.1905. The difference is 0.3 %. The 7 leaves were chosen from this distance, so this one is not independent.

The last three rows contain estimated teeth. They are consistent, not proven.

Escapement: the distance between escape wheel and pallet fork is 2.98 mm, and between pallet fork and balance 3.20 mm. The model uses an escape wheel radius of 2.545 mm, 0.855 of the first distance.

## Regulator and hairspring

Sources: S2 p.6, no. 27 to 27-5, true plan view of the assembled balance bridge and of each part; S1 p.14 and p.15 for layers and hairspring. Scale 2.585 pt/mm: with it the hole for the bridge screw falls on the matching hole of the main plate in the same drawing.

| Feature | Position about the balance axis | How |
| --- | --- | --- |
| Stud | 142.3°, radius 2.82 mm | fork of the stud support, S2 |
| Pins | 198.1°, radius 2.82 mm | brass block, S2 |
| Axis of the index lever | 66.9°, 5.32 mm | hole in the bridge, S2 |
| Scale | centred on the axis of the lever, 6 lines on either side, one every 3.5° | S2 |
| Pin of the lever | 0.26 mm beyond its axis, away from the tip | perspective of S1 p.14 |

Angles are anticlockwise from the dial, 0 towards 3 o'clock. From the stud the hairspring passes the pins and winds inwards anticlockwise from the dial, clockwise from the caseback, as S1 p.15 shows. The engraved plus sign is an independent check: pushing the lever towards it moves the pins away from the stud, and that is faster only with this direction of winding.

## Heights

### Measured on drawing Z0048782 (S2 p.23)

The section has no declared scale. The arbor of the chronograph wheel, 9.13 mm long, gives 91.3 px/mm on the render used here. The 1.95 mm of the cannon pinion then measures 1.96 mm, so the section can be measured.

| Element | Depth measured, mm | Depth in the model, mm |
| --- | --- | --- |
| Hour wheel, toothed disc | 1.39-1.59 | 1.40-1.60 |
| Cannon pinion, teeth | 1.64-2.09 | 1.65-2.10 |
| Centre tube, lower end | 3.29 | 3.30 |
| Bridge near the centre | 3.69-4.72 | bridge block 3.30-5.13, with recesses |
| Chronograph wheel | 5.60-5.80 | 5.60-5.81 |
| Chronograph heart | 5.86-6.33 | 5.84-6.28 |
| Lower end of the chronograph arbor | 6.74 | 6.74 |

Two of these follow from the printed numbers: the hour wheel ends at 3.00 - 1.40 = 1.60 mm, and the cannon pinion at 4.05 - 1.95 = 2.10 mm.

### Order of the layers from patent fig. 4

Fig. 4 gives the order of the parts, not their exact thickness. From the dial to the caseback:

1. hour-counter disc 25, heart 24, friction wheel 21;
2. main plate 18, seconds wheel 4, barrel 23;
3. bridge 14, crown wheel 40 with core 39;
4. minute driving wheel 12, minute-counter wheel 15;
5. operating lever 26, lower cam 38 and reverser 29;
6. chronograph wheel 1, then heart 7 and hammer 8 at the level of cam 37 and clutch lever 5;
7. hammer 10 at the level of cam 36, then the upper bridge and the oscillating weight 58.

The part drawing in S1 p.28 detail A shows the same order for the hour counter: toothed disc towards the dial, heart in the middle, friction wheel towards the movement.

### Main levels in the model

Depth below the dial seat, from `layout.ts`. Except for the parts in the first table, these are estimates that respect the order above.

| Part | Depth, mm |
| --- | --- |
| Day disc / date ring | 0.02-0.17 / 0.34-0.50 |
| Calendar platform | 0-1.30 |
| Day and date wheels, fingers | 1.05-1.25, 0.52-0.78 |
| Hour counter: disc, heart, friction wheel | 1.03-1.13, 1.16-1.42, 1.60-1.95 |
| Hour lock / hour hammer and its lever | 1.02-1.14 / 1.17-1.40 |
| Main plate | 1.30-3.30 |
| Great wheel / great pinion | 2.15-2.30 / 3.72-4.30 |
| Third wheel / third pinion | 2.85-3.00 / 2.10-2.44 |
| Seconds wheel / seconds pinion | 2.50-2.62 / 2.70-3.10 |
| Escape wheel / escape pinion | 2.22-2.34 / 2.42-2.80 |
| Pallet fork | 2.20-2.40 |
| Barrel | 2.42-4.50 |
| Balance wheel / balance spring | 3.20-3.75 / 3.95-4.20 |
| Barrel bridge | 3.30-5.13 |
| Ratchet / crown wheel | 4.85-5.10 / 4.70-5.20 |
| Minute driving wheel / minute counter | 5.00-5.35 / 5.06-5.30 |
| Operating lever / reverser | 5.24-5.50 / 5.52-5.80 |
| Cam: lower, middle, upper | 5.42-5.82, 5.84-6.24, 6.26-6.50 |
| Brake / clutch lever | 5.50-5.76 / 5.90-6.12 |
| Hammer spring | 5.88-6.04 |
| Double hammer / hammer | 5.90-6.24 / 6.28-6.48 |
| Chronograph bridge / automatic bridge | 5.15-5.85 / 6.78-7.02 |
| Oscillating weight | 6.10-7.90 |

In the hour counter the disc lies towards the dial, the heart in the middle and the friction wheel towards the movement, as in both sources. The disc is drawn with a finely toothed rim. The two hour levers follow: the lock works at the level of the disc, the hammer at the level of the heart.

## Levers

The chronograph levers were digitised by hand from fig. 1 and fig. 5 of the patent and then moved to the axes measured on ETA's drawings. The outlines are those of 1973-1975. The current levers of S1 p.17-23 have the same function and similar shapes, but are not identical. For example, S1 p.39 shows a coiled clutch spring, while the patent draws a straight blade.

The lower cam level and the reverser start from the patent outlines. The two pockets, the nose and the detent slot were then completed with the envelope of the parts that work in them, so that the contacts close on the drawn surfaces. These two outlines are therefore partly computed.

## Known deviations from ETA's drawings

| Part | In the model | In the sources |
| --- | --- | --- |
| Great wheel and third pinion | the great wheel runs between main plate and barrel, so the third pinion is on the dial side of its wheel | S1 p.10-11 shows the third pinion on the other side of the wheel. Teeth and speeds are not affected |
| Hammer spring | at 5.88-6.04 mm, below the hammer | S1 p.22 assembles it after the hammer |
| Escape wheel | five arms | S1 p.11 draws four |
| Day disc | 7 names in English, star with 7 points | S1 p.32 and S2 p.7 draw 14 names |
| Double corrector | drawn, but it does not reach the day star | the real part works on both date and day |
| Clutch spring | shape from S1 p.39, position estimated | the patent draws a straight blade |

## Limits

- No shape is verified. Position is known to about 0.05 mm relative to the drawing, and to about 0.1 mm in absolute terms.
- Pivots of the stop lever, of the rocking bar and of the two calendar jumpers are estimated.
- Screw lengths, the 7 balls of the bearing and the 12 coils of the balance spring are estimated.
- Tooth profiles, fillets, chamfers and jewel seats are not measured.
- Internal thicknesses and spring shapes at rest are estimated. Most springs do not bend, see [assumptions](assumptions.md).
- The three positions of the cam are 13.5° apart in the model. The value was measured on the patent figures.
