# ETA 2824-2: geometry reconstruction

**English** | [Italiano](../../it/calibres/eta-2824-2/geometry-reconstruction.md)

Sources are listed in [specifications.md](specifications.md). Frame: X = 3 o'clock (crown), Y = 12 o'clock, Z = dial side. Depths are millimetres below the dial seat.

## Method

The drawings of S1 are vector graphics. Pages 8, 12, 14 and 18 contain true plan views of both sides, scaled here from the 26.00 mm of the flange. The other figures are parallel projections with a constant ratio of 0.578; dividing by it gives back the plan of a flat part. Outlines are stored as polygons of a few points in `src/calibres/eta2824/data/outlines.ts`; the drawings themselves are not reproduced.

## Axes

| Axis | X | Y | Read on |
| --- | --- | --- | --- |
| Barrel | 2.89 | -5.83 | p. 8, p. 12 |
| Intermediate wheel | -4.19 | -6.07 | p. 8, p. 12 |
| Third wheel | -2.82 | -2.50 | p. 8, p. 12 |
| Seconds wheel, cannon pinion, rotor | 0 | 0 | centre |
| Escape wheel | -3.08 | 2.09 | p. 8, p. 12 |
| Pallet fork | -1.36 | 4.36 | p. 8, p. 12 |
| Balance | 0.36 | 6.60 | p. 8, p. 12 |
| Minute wheel | 3.52 | 0.80 | p. 8, p. 14 |
| Intermediate date wheel | -4.23 | 0.29 | p. 8, p. 18 |
| Date driving wheel | -5.30 | 3.57 | p. 8, p. 18 |
| Date corrector | 6.85 | -2.40 | p. 18 |
| Crown wheel | 7.03 | -0.59 | p. 12 |
| Reversing wheel | -4.61 | -0.78 | p. 16, unprojected; the photograph of S3 agrees within 0.1 mm |
| Auxiliary reversing wheel | -3.31 | 3.30 | p. 16, unprojected |
| Reduction wheel | -4.16 | -3.65 | p. 16, unprojected |
| Ratchet driving wheel | -1.09 | -4.77 | Y on p. 16; X from the two meshes |

Both readings of the six main axes, from the two sides, differ by less than 0.08 mm; a test repeats this comparison.

## Heights

| Item | Depth, mm | Class |
| --- | --- | --- |
| Dial support | 0 to 0.80 | VERIFIED, S2 p.7-8 |
| Flange of the main plate | 0.80 to 1.20 | VERIFIED |
| Back of the main plate | 2.10 | VERIFIED |
| Hour wheel, cannon pinion, driving wheel | 0.09-0.30, 0.33-0.58, 0.59-0.70 | RECONSTRUCTED from the section of S2 p.11 |
| Centre tube | -0.80 to 1.70 | VERIFIED |
| Seconds pinion and wheel | 2.40-2.84, 2.85-2.96 | RECONSTRUCTED from the same section |
| Upper jewel of the seconds wheel | 3.09 to 3.33 | RECONSTRUCTED |
| Rotor | cone of 20° from Ø 25.3 at 3.51 to Ø 19.6 at 4.60 | VERIFIED, S2 p.7 |
| Every other level | stacked so that meshing gears share a layer and nothing else touches | ESTIMATED |

## Shapes

| Part | Basis |
| --- | --- |
| Bridges, levers, click, stop lever, date jumper, minute train bridge | outline measured on S1 |
| Main plate | openings, holes and edge slots of the plan views; the inner pockets follow from the parts they receive |
| Oscillating weight, date ring, stem, hands heights | S2 dimensions |
| Balance | outer Ø 10.44 mm measured on S1; three arms from S1 and S3 |
| Regulator: stud support, stud, index with its pins, fork, eccentric screw, scale and signs | angles and places from S1 p. 14 and 16 and from ETA's photograph; a photograph supplied by the maintainer confirms the arrangement; heights estimated |
| Hairspring | anticlockwise outwards seen from the caseback, stud at 147° and pins at 210° about the balance axis (S1 p. 14); arc of 3.0 mm radius concentric with the balance between the two; 12 coils estimated |
| Pallet fork, roller, shock absorbers | general construction, sized to the axes |
| Screws | places and quantities from S1, head and thread sizes estimated |
| Clicks inside the reversing wheels | hidden, assumed |
| Dial, hands, crown | original demonstration parts; window and dial feet follow S2 p.8 |

The surfaces are kept simple: snailing, Geneva stripes, engraved lettering and the ETA emblem are not reproduced.
