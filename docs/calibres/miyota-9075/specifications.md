# Miyota 9075: specifications and sources

**English** | [Italiano](../../it/calibres/miyota-9075/specifications.md)

Not an official Miyota or Citizen document.

- **VERIFIED**: printed by Miyota, or counted or seen without ambiguity on its drawings and on photographs.
- **RECONSTRUCTED**: derived from a drawing, a photograph or a kinematic constraint.
- **ESTIMATED**: plausible assumption.

## Which variant

The model reproduces the **Miyota 9075**, an automatic movement with centre seconds, date, a 24-hour hand and an hour hand that can be moved by whole hours. The 24-hour hand keeps home time and the hour hand shows local time: this arrangement is called flyer, true or traveller's GMT. A caller GMT works the other way round and is not simulated.

| Calibre | Displays | Relation to this model |
| --- | --- | --- |
| 9015 | hours, minutes, seconds, date | base movement. According to S7 the two are identical on the bridge side, except for the text on the rotor. Used to see what the 9075 photographs hide |
| 9039 | hours, minutes, seconds | sister of the 9015 without a date, not used |
| **9075** | hours, minutes, seconds, date, 24-hour hand | **the calibre reproduced**, with the date at 3 o'clock as in S1 and S2 |

The parts list gives the date dial as 108-P7XX: the last characters stand for versions of the print. The model has a dial and hands of its own.

## Movement

| Item | Value | Class | Source |
| --- | --- | --- | --- |
| Size | 11 ½ lignes, Ø 26.00 mm | VERIFIED | S1 p.1, S4 p.1 |
| Case fitting | Ø 25.60 mm | VERIFIED | S4 p.1 |
| Height | 4.92 mm | VERIFIED | S1 p.1. S4 p.1 agrees: counted from the dial side of the spacer ring, the rotor ends at 4.92 mm. The 5.12 mm printed there are the room needed by the movement, 0.20 mm more; this reading is deduced |
| Jewels | 24 | VERIFIED | S1 p.1 |
| Place of the jewels | six in the plate (barrel, centre wheel, third wheel, escape wheel, pallet fork, reversing wheel); three in the centre wheel bridge (centre wheel, reduction wheels 2 and 3); seven in the large bridge (barrel, third, seconds, escape and reversing wheels, reduction wheels 2 and 3); one in the pallet bridge; four in the shock absorbers; two pallet stones; one impulse jewel | RECONSTRUCTED | 17 are seen on photographs: 14 on the 9075 (S6), three on the centre wheel bridge of the 9015 (S9); the shock jewels and the pallet stones are in S3 and S5; the impulse jewel is taken for granted. The sum gives the 24 declared |
| Frequency | 28,800 vibrations per hour, 4 Hz | VERIFIED | S1 p.1 |
| Lift angle | 51° | VERIFIED | S1 p.1 |
| Power reserve | about 42 h | VERIFIED | S1 p.1 |
| Accuracy | -10 to +30 s a day; difference between positions under 30 s | VERIFIED | S1 p.1 |
| Winding by the rotor | one direction, clockwise seen from the rotor side | VERIFIED | S1 p.1 and p.2, arrows |
| Winding by hand | crown clockwise; 40 turns for a full wind, 15 to 20 to start the watch | VERIFIED | S1 p.2, S2 p.1 |
| Outer end of the mainspring | slipping bridle | RECONSTRUCTED | required by the automatic winding; Miyota does not describe it |
| Reversing wheel | coupling closed inside, probably with satellites | RECONSTRUCTED | S8, on the 9015; its author could not open it without damage |
| Click | its nose rests against the rim of the reversing wheel | RECONSTRUCTED | photographs S6 and S9. That it holds the spring through the automatic train is deduced |
| Regulator | index with two pins, scale on the bridge, movable stud support with a screw | VERIFIED | S3, S5 p.1, S6 |
| Shock absorbers | cap jewel and pierced jewel, each in a spring | VERIFIED | S3. The name Parashock comes from secondary sources on the 9015 (S8, S9) |
| Stem | axis 2.55 mm below the dial seat, thread S0.9 with a pitch of 0.225 mm, 19.92 mm long | VERIFIED | S4 p.1 and p.3 |
| Hand fits | 24-hour hand Ø 2.00 mm, hours Ø 1.52 mm, minutes Ø 1.00 mm, seconds Ø 0.17 mm, from the dial upwards | VERIFIED | S4 p.1 for the diameters; the order follows from S5 p.2 and p.3 |
| Dial | 0.40 mm thick, central hole Ø 2.50 mm, two feet Ø 0.70 mm, date window 2.70 × 2.00 mm | VERIFIED | S4 p.2 |
| Star of the hour hand | 12 points | VERIFIED | S5 p.2, S6 |
| Tooth counts | see the kinematic analysis | VERIFIED / RECONSTRUCTED | counted; Miyota publishes no table |

## Crown

| Position | Function | Class | Source |
| --- | --- | --- | --- |
| A, pushed in | winds the mainspring | VERIFIED | S2 p.1 |
| B, middle | moves the hour hand by whole hours in both directions, and the date with it; the other hands go on | VERIFIED | S2 p.2; S7 and S10 for both directions |
| C, fully out | sets minutes and 24-hour hand, and the hour hand with them; the seconds stop | VERIFIED | S2 p.2 for the setting; brake lever in S3 and S5 p.1; S10 for the stop |

There is no separate quick correction of the date: two turns of the hour hand move it by one day. When the hour hand goes back past midnight the date returns late. Miyota says that between 21:00 and midnight the hand must be turned back until the date changes (S2 p.2). The model uses 21:00 as the moment of the return: this is an estimate, because Miyota gives only the interval.

The simulation numbers the three positions 0, 1 and 2.

In the model the hands go against the crown: seen from outside, anticlockwise moves them forward in B and in C. This follows from the side on which the clutch wheel meets the setting wheel; Miyota does not state it (RECONSTRUCTED).

## How the two times are kept apart

1. The minute-wheel pinion drives the upper toothing of the hour wheel unit. It shows home time, and from it the intermediate wheel 087-C22 drives the 24-hour hand.
2. The hour hand sits on the index wheel below, which has a star with twelve points. The jumper, carried by the upper wheel and pushed by the index spring, holds the star.
3. The toothing of the index wheel is always in mesh with the corrector train. The upper toothing of the intermediate corrector wheel 1 drives the wheel with the date finger: the date follows local time.
4. In position B the crown turns the setting wheel, which meets intermediate corrector wheel 2; in position C the lever has moved it to the minute wheel.

S7 describes the same paths from its own dismantling, and S5 p.2 agrees with it.

**Names.** Miyota's "24hour wheel" (103-A28) drives the **date**. The 24-hour **hand** sits on the "Hour wheel (Second)" (075-B43). The chart uses the name "Hour wheel (Second)" also for the upper wheel of the hour wheel unit. In this project the parts are called date driving wheel, wheel of the 24-hour hand and hour wheel.

Citizen's patent [JP6180296B2](https://patents.google.com/patent/JP6180296B2/en) shows the same principle: a star with twelve teeth, a pivoted lever and a separate spring. No source links it to the 9075, and it is not used as evidence.

## Sources

| Id | Document | Used for | Reliability |
| --- | --- | --- | --- |
| S1 | [Miyota, Cal. 9075, specification sheet](https://miyotamovement.com/uploads/product/product_q7oxcb0QX4ifOT9vmZ.pdf) | values of the table, winding directions | primary |
| S2 | [Miyota, Cal. 9075 Instruction manual](https://miyotamovement.com/uploads/product/product_8r5cxz6kJWKDGSpU3w.pdf) | crown positions, date | primary |
| S3 | [Miyota, Cal. 9075 Parts List](https://miyotamovement.com/uploads/product/product_awnkd0rbXJcW2B3ExM.pdf) | names, numbers and quantities | primary |
| S4 | [Miyota, drawings of the Cal. 9075](https://miyotamovement.com/uploads/product/product_m9YtwqQGFnByRxrUZS.pdf) | frame for case, dial, stem, casing ring | primary; no internal part. Marked "provisional" and "confidential", but published by Miyota on its site |
| S5 | Miyota, Assembly - Disassembly chart, pages [1](https://miyotamovement.com/uploads/product/product_odLsJm09HtPzC2UfXx.jpg), [2](https://miyotamovement.com/uploads/product/product_jT5rGU3dvbZk2iF17Q.jpg) and [3](https://miyotamovement.com/uploads/product/product_ZnhaG105zCpMNbQe7s.jpg) | parts, order of assembly, axes and teeth | primary; an illustration, so shapes and counts are checked elsewhere |
| S6 | [Monochrome Watches, dismantling of a 9075](https://monochrome-watches.com/miyota-9075-automatic-true-traveller-gmt-movement-deconstruction-history-miyota-manufacture-technical-perspective/) | sharp photographs | secondary; the photographs are good evidence, the text calls the part with the date finger "24-hour wheel", as Miyota does |
| S7 | [Watch movements, The Miyota 9075 with true GMT function](https://watch-movements.eu/blog/en/2023/01/29/the-miyota-9075-with-true-gmt-function/) | which wheels turn in B and in C | secondary; a real dismantling. The height of 4.95 mm in its table is a misprint, which the author corrects to 4.92 mm |
| S8 | [Watch movements, Inside the Miyota 9015](https://watch-movements.eu/blog/en/2016/12/04/inside-the-miyota-9015/) | winding train and reversing wheel of the base movement | secondary, in German |
| S9 | [Monochrome Watches, dismantling of a 9015](https://monochrome-watches.com/miyota-9015-automatic-movement-deconstruction-history-miyota-manufacture-technical-perspective) | jewels under the barrel and the bridge | secondary; base movement, not the 9075 |
| S10 | [Jack Mason, user guide JM-D303](https://cdn.shopify.com/s/files/1/0027/2357/7914/files/WI_JM-D303-001.pdf) | stopped seconds, date in both directions | secondary; manual of a watch with this calibre |

Miyota's [product page](https://miyotamovement.com/product/9075/) is reliable and leads to S1 to S5. Its general [downloads page](https://miyotamovement.com/downloads/) holds no file on the 9075 alone.

No document, drawing or photograph is included in the project.
