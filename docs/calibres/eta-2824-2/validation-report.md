# Mechanical validation report

**English** | [Italiano](../../it/calibres/eta-2824-2/validation-report.md)

Written by `npm run validate`; do not edit it by hand. The checks are in `tests/validation/` and also run with `npm test`.

Every check compares a number with an expected value. Tolerances and their reasons are part of the check. They were set before measuring, except in four checks that were wrong themselves and were reformulated after the first run: GEO-01 read radians as turns, SPR-04 assumed that only the collet moves, REG-03 multiplied the step of the hands by 24, and ESC-2 took the draw of the lever for a movement during the lock, now measured apart by ESC-8. The model did not change for them. The results prove that geometry and kinematics agree with the model described in the documentation; they are not a physical test of a real movement.

**PASS 116 · FAIL 0 · NOT TESTED 1**

## GEO

| Id | Calibre | Component | Conditions and method | Expected | Measured | Tolerance | Unit | Result | Reason of the tolerance | Limits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| GEO-01 | ETA 2824-2 | Hairspring | At rest: turns made from the collet outwards, + = anticlockwise from the dial | -12 | -12.161111 | 0.5 | turns | PASS | The terminal arc adds less than half a turn; the sign is what matters | Direction read on CT p. 14; the number of coils is reconstructed |
| GEO-02 | ETA 2824-2 | Stud | Angle about the balance axis against the drawing CT p. 14 | 147.31306 | 147 | 3 | ° | PASS | Reading error of 0.15 mm at 3 mm from the axis | – |
| GEO-03 | ETA 2824-2 | Pins of the index | Angle about the balance axis against the drawing CT p. 14 | 210.25644 | 210 | 3 | ° | PASS | Reading error of 0.15 mm at 3 mm from the axis | – |
| GEO-04 | ETA 2824-2 | Terminal arc | Radius against the strip visible on ETA’s photograph of the caseback | 3 | 3 | 0.1 | mm | PASS | Three pixels of the photograph | – |
| GEO-05 | ETA 2824-2 | Terminal arc | Largest distance from a circle about the balance axis, from the stud to 2° beyond the pins | ≤ 0 | 9.48e-7 | 0.0001 | mm | PASS | The index can slide without moving the strip only if the arc is concentric; one tenth of a micron is below any effect | – |
| GEO-06 | ETA 2824-2 | Index 24-3 | Play on each side between strip and pins | 0.018 | 0.018 | 1.00e-9 | mm | PASS | Rounding of double precision numbers | Estimated value: ETA prescribes how to set it, not how much |
| GEO-07 | ETA 2824-2 | Eccentric and fork | Distance of the head centre from the middle line of the fork, in 9 positions of the screw | ≤ 0 | 2.78e-17 | 1.00e-9 | mm | PASS | Rounding of double precision numbers | – |
| GEO-08 | ETA 2824-2 | Vertical order | Smallest height between hairspring and balance arms or bridge | ≥ 0.1 | 0.15 | 0 | mm | PASS | Room for the end shake of the staff, a few hundredths of a millimetre | Heights of these parts are estimated |
| GEO-09 | ETA 2824-2 | Regulator assembly | Largest shared volume between the 8 parts of the regulator and every other part, in 5 positions of the screw | ≤ 0 | 0 | 0.005 | mm³ | PASS | Resolution of the solid model, cells of 0.08 mm | – |

## SPR

| Id | Calibre | Component | Conditions and method | Expected | Measured | Tolerance | Unit | Result | Reason of the tolerance | Limits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SPR-01 | ETA 2824-2 | Hairspring | Movement of the strip at the pins. 4332 states: amplitudes 90, 200, 290, 315°, screw at -90, 0, +90°, 360 states an oscillation | ≤ 0 | 0 | 1.00e-9 | mm | PASS | Rounding of double precision numbers | Massless elastic line clamped by the pins: contact with the two pins in turn is not simulated |
| SPR-02 | ETA 2824-2 | Hairspring | Distance of the inner end from its place on the collet. 4332 states: amplitudes 90, 200, 290, 315°, screw at -90, 0, +90°, 360 states an oscillation | ≤ 0 | 6.80e-11 | 1.00e-6 | mm | PASS | The solver stops at 1e-10; four orders of margin | – |
| SPR-03 | ETA 2824-2 | Hairspring | Change of the active length while bending. 4332 states: amplitudes 90, 200, 290, 315°, screw at -90, 0, +90°, 360 states an oscillation | ≤ 0 | 2.05e-12 | 1.00e-6 | mm | PASS | A strip that only bends keeps its length | – |
| SPR-04 | ETA 2824-2 | Hairspring | Largest movement of a point between two states. 4332 states: amplitudes 90, 200, 290, 315°, screw at -90, 0, +90°, 360 states an oscillation | ≤ 0.23029077 | 0.093914478 | 0 | mm | PASS | No point can move faster than the outer coil would if it turned rigidly with the balance; a jump of the shape would exceed it | – |
| SPR-05 | ETA 2824-2 | Hairspring | Distance of the strip from the middle of the pins. 4332 states: amplitudes 90, 200, 290, 315°, screw at -90, 0, +90°, 360 states an oscillation | ≤ 0 | 8.73e-7 | 0.018 | mm | PASS | Beyond the play of 0.018 mm it would cross a pin | Massless elastic line clamped by the pins: contact with the two pins in turn is not simulated |
| SPR-06 | ETA 2824-2 | Hairspring | Free distance between the other coils and the pins. 4332 states: amplitudes 90, 200, 290, 315°, screw at -90, 0, +90°, 360 states an oscillation | ≥ 0 | 0.55890377 | 0 | mm | PASS | Any negative value is an intersection | – |
| SPR-07 | ETA 2824-2 | Hairspring | Free distance between neighbouring coils. 4332 states: amplitudes 90, 200, 290, 315°, screw at -90, 0, +90°, 360 states an oscillation | ≥ 0 | 0.025262947 | 0 | mm | PASS | Any negative value is an intersection | – |
| SPR-08 | ETA 2824-2 | Hairspring | Free distance between the coils and the stud. 4332 states: amplitudes 90, 200, 290, 315°, screw at -90, 0, +90°, 360 states an oscillation | ≥ 0 | 0.46241705 | 0 | mm | PASS | Any negative value is an intersection | – |
| SPR-09 | ETA 2824-2 | Hairspring | Largest radius of the strip against the rim of the balance. 4332 states: amplitudes 90, 200, 290, 315°, screw at -90, 0, +90°, 360 states an oscillation | ≤ 4.7 | 3.0229009 | 0 | mm | PASS | The strip lies above the arms and inside the rim | – |
| SPR-10 | ETA 2824-2 | Hairspring | Departure of the couple from proportionality with angle / active length. 4332 states: amplitudes 90, 200, 290, 315°, screw at -90, 0, +90°, 360 states an oscillation | ≤ 0 | 0.022921344 | 0.05 | 1 | PASS | A flat spring without end curves departs by a few per cent; the frequency uses the ideal law | Isochronism is not simulated |
| SPR-11 | ETA 2824-2 | Hairspring | The same angle solved again after other angles | ≤ 0 | 0 | 0 | mm | PASS | The shape is a function of the state, not of the frames before | – |

## REG

| Id | Calibre | Component | Conditions and method | Expected | Measured | Tolerance | Unit | Result | Reason of the tolerance | Limits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| REG-01 | ETA 2824-2 | Eccentric, index, hairspring | Index against the triangle balance axis - screw - head, in 9 positions of the screw | ≤ 0 | 2.22e-16 | 1.00e-9 | ° | PASS | Rounding of double precision numbers | – |
| REG-02 | ETA 2824-2 | Eccentric, index, hairspring | Rate against 86400 (f / f0 - 1) with f from the square root of the length, in 9 positions of the screw | ≤ 0 | 0 | 1.00e-6 | s/d | PASS | Rounding of double precision numbers | Range and eccentricity are estimates, not data of ETA |
| REG-03 | ETA 2824-2 | Eccentric, index, hairspring | Gain of the hands in 24 simulated hours against the rate shown, in 9 positions of the screw | ≤ 0 | 0.061852682 | 0.13 | s/d | PASS | The hands move in steps of one vibration, 0.125 s | – |
| REG-04 | ETA 2824-2 | Eccentric, index, hairspring | Steps towards + in which the index advances, the active length falls and frequency and rate rise | 8 | 8 | 0 | 1 | PASS | Every step must agree | – |
| REG-05 | ETA 2824-2 | Eccentric, index, hairspring | Rate with the screw back at the middle after +90, -90 and +30° | 0 | 0 | 0 | s/d | PASS | The nominal state must come back exactly | – |
| REG-06 | ETA 2824-2 | Eccentric, index, hairspring | Largest change of rate for half a degree of the screw | ≤ 0.2 | 0.15845759 | 0 | s/d | PASS | 360 steps over about 37 s/d give 0.1 on average; a jump would exceed twice that | – |

## FRQ

| Id | Calibre | Component | Conditions and method | Expected | Measured | Tolerance | Unit | Result | Reason of the tolerance | Limits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FRQ-E1 | ETA 2824-2 | Balance | Crossings of the dead point in 1 s of simulated time, no rendering | 8 | 8 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| FRQ-E60 | ETA 2824-2 | Balance | Crossings of the dead point in 60 s of simulated time, no rendering | 480 | 480 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| FRQ-E3600 | ETA 2824-2 | Balance | Crossings of the dead point in 3600 s of simulated time, no rendering | 28800 | 28800 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| FRQ-EM | ETA 2824-2 | Balance | Vibrations missing or repeated in one hour | 0 | 0 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| FRQ-ET | ETA 2824-2 | Balance | Error of the escapement time after one hour of small steps | ≤ 0 | 1.16e-8 | 1.00e-6 | s | PASS | Sum of 363,600 roundings | – |
| FRQ-V1 | ETA 7750 | Balance | Crossings of the dead point in 1 s of simulated time, no rendering | 8 | 8 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| FRQ-V60 | ETA 7750 | Balance | Crossings of the dead point in 60 s of simulated time, no rendering | 480 | 480 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| FRQ-V3600 | ETA 7750 | Balance | Crossings of the dead point in 3600 s of simulated time, no rendering | 28800 | 28800 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| FRQ-VM | ETA 7750 | Balance | Vibrations missing or repeated in one hour | 0 | 0 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| FRQ-VT | ETA 7750 | Balance | Error of the escapement time after one hour of small steps | ≤ 0 | 1.16e-8 | 1.00e-6 | s | PASS | Sum of 363,600 roundings | – |
| FRQ-N1 | TMI NH35A | Balance | Crossings of the dead point in 1 s of simulated time, no rendering | 6 | 6 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| FRQ-N60 | TMI NH35A | Balance | Crossings of the dead point in 60 s of simulated time, no rendering | 360 | 360 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| FRQ-N3600 | TMI NH35A | Balance | Crossings of the dead point in 3600 s of simulated time, no rendering | 21600 | 21600 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| FRQ-NM | TMI NH35A | Balance | Vibrations missing or repeated in one hour | 0 | 0 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| FRQ-NT | TMI NH35A | Balance | Error of the escapement time after one hour of small steps | ≤ 0 | 1.16e-8 | 1.00e-6 | s | PASS | Sum of 363,600 roundings | – |
| FRQ-P | ETA 2824-2 | Balance | Period between crossings in the same direction | 250 | 250 | 1.00e-6 | ms | PASS | Rounding of double precision numbers | – |
| FRQ-H | ETA 2824-2 | Balance | Half oscillation between two crossings | 125 | 125 | 1.00e-6 | ms | PASS | Rounding of double precision numbers | – |

## ESC

| Id | Calibre | Component | Conditions and method | Expected | Measured | Tolerance | Unit | Result | Reason of the tolerance | Limits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ESC-E1 | ETA 2824-2 | Lever escapement | Phases out of the order lock, unlock, impulse, drop, on alternate stones; two oscillations, 40,000 states | 0 | 0 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| ESC-E2 | ETA 2824-2 | Lever escapement | Movement of the wheel while the lever rests on its banking; two oscillations, 40,000 states | ≤ 0 | 0 | 1.00e-9 | rad | PASS | Rounding of double precision numbers | – |
| ESC-E8 | ETA 2824-2 | Lever escapement | Advance of the wheel between lock and banking (draw); two oscillations, 40,000 states | ≤ 0.25 | 0.059186718 | 0 | ° | PASS | It is the same recoil that unlocking takes back | Lock and draw angles are estimated |
| ESC-E3 | ETA 2824-2 | Lever escapement | States of impulse in which fork and balance do not turn in opposite directions; two oscillations, 40,000 states | 0 | 0 | 0 | 1 | PASS | A count: one unit of error is a fault | Forces are not computed |
| ESC-E4 | ETA 2824-2 | Lever escapement | Advance of the wheel for each vibration, over one turn of the wheel | 9 | 9 | 1.00e-9 | ° | PASS | Rounding of double precision numbers | – |
| ESC-E5 | ETA 2824-2 | Lever escapement | Recoil of the wheel at unlocking in one step; two oscillations, 40,000 states | ≤ 0.25 | 0.0026038011 | 0 | ° | PASS | Draw makes the wheel turn back by a fraction of a degree; more would be a jump | – |
| ESC-V1 | ETA 7750 | Lever escapement | Phases out of the order lock, unlock, impulse, drop, on alternate stones; two oscillations, 40,000 states | 0 | 0 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| ESC-V2 | ETA 7750 | Lever escapement | Movement of the wheel while the lever rests on its banking; two oscillations, 40,000 states | ≤ 0 | 0 | 1.00e-9 | rad | PASS | Rounding of double precision numbers | – |
| ESC-V8 | ETA 7750 | Lever escapement | Advance of the wheel between lock and banking (draw); two oscillations, 40,000 states | ≤ 0.25 | 0.061398095 | 0 | ° | PASS | It is the same recoil that unlocking takes back | Lock and draw angles are estimated |
| ESC-V3 | ETA 7750 | Lever escapement | States of impulse in which fork and balance do not turn in opposite directions; two oscillations, 40,000 states | 0 | 0 | 0 | 1 | PASS | A count: one unit of error is a fault | Forces are not computed |
| ESC-V4 | ETA 7750 | Lever escapement | Advance of the wheel for each vibration, over one turn of the wheel | 9 | 9 | 1.00e-9 | ° | PASS | Rounding of double precision numbers | – |
| ESC-V5 | ETA 7750 | Lever escapement | Recoil of the wheel at unlocking in one step; two oscillations, 40,000 states | ≤ 0.25 | 0.002674845 | 0 | ° | PASS | Draw makes the wheel turn back by a fraction of a degree; more would be a jump | – |
| ESC-N1 | TMI NH35A | Lever escapement | Phases out of the order lock, unlock, impulse, drop, on alternate stones; two oscillations, 40,000 states | 0 | 0 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| ESC-N2 | TMI NH35A | Lever escapement | Movement of the wheel while the lever rests on its banking; two oscillations, 40,000 states | ≤ 0 | 0 | 1.00e-9 | rad | PASS | Rounding of double precision numbers | – |
| ESC-N8 | TMI NH35A | Lever escapement | Advance of the wheel between lock and banking (draw); two oscillations, 40,000 states | ≤ 0.25 | 0.050850931 | 0 | ° | PASS | It is the same recoil that unlocking takes back | Lock and draw angles are estimated |
| ESC-N3 | TMI NH35A | Lever escapement | States of impulse in which fork and balance do not turn in opposite directions; two oscillations, 40,000 states | 0 | 0 | 0 | 1 | PASS | A count: one unit of error is a fault | Forces are not computed |
| ESC-N4 | TMI NH35A | Lever escapement | Advance of the wheel for each vibration, over one turn of the wheel | 12 | 12 | 1.00e-9 | ° | PASS | Rounding of double precision numbers | – |
| ESC-N5 | TMI NH35A | Lever escapement | Recoil of the wheel at unlocking in one step; two oscillations, 40,000 states | ≤ 0.25 | 0.0019622994 | 0 | ° | PASS | Draw makes the wheel turn back by a fraction of a degree; more would be a jump | – |
| ESC-E6 | ETA 2824-2 | Escape wheel and pallet stones | Largest shared area, 360 states of one oscillation | ≤ 0 | 8.36e-9 | 0.004 | mm² | PASS | A film of 0.01 mm along a contact of 0.4 mm | – |
| ESC-E7 | ETA 2824-2 | Escapement and regulator | Largest difference between vibrations and half teeth of the wheel, screw at -90 and +90° | ≤ 1 | 1.0278557 | 0.05 | 1 | PASS | Within a vibration the wheel is at most one half tooth ahead or behind; the recoil adds a few hundredths | – |

## TRN

| Id | Calibre | Component | Conditions and method | Expected | Measured | Tolerance | Unit | Result | Reason of the tolerance | Limits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TRN-1 | ETA 2824-2 | Every mesh | Largest relative error of the ratio, after 20,000 s and 300 rad of the rotor | ≤ 0 | 3.33e-16 | 1.00e-9 | 1 | PASS | Rounding of double precision numbers | – |
| TRN-2 | ETA 2824-2 | Every mesh | Meshes that turn in the wrong direction | 0 | 0 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| TRN-E60 | ETA 2824-2 | Seconds hand | Rotation in 60 s, + = anticlockwise from the dial | -360 | -360 | 1.00e-6 | ° | PASS | Rounding of double precision numbers | – |
| TRN-E3600 | ETA 2824-2 | Minute hand | Rotation in 3600 s, + = anticlockwise from the dial | -360 | -360 | 1.00e-6 | ° | PASS | Rounding of double precision numbers | – |
| TRN-E43200 | ETA 2824-2 | Hour hand | Rotation in 43200 s, + = anticlockwise from the dial | -360 | -360 | 1.00e-6 | ° | PASS | Rounding of double precision numbers | – |
| TRN-EB | ETA 2824-2 | Seconds hand | Mean advance for each vibration | 0.75 | 0.75 | 1.00e-9 | ° | PASS | Rounding of double precision numbers | – |
| TRN-V60 | ETA 7750 | Seconds hand | Rotation in 60 s, + = anticlockwise from the dial | -360 | -360 | 1.00e-6 | ° | PASS | Rounding of double precision numbers | – |
| TRN-V3600 | ETA 7750 | Minute hand | Rotation in 3600 s, + = anticlockwise from the dial | -360 | -360 | 1.00e-6 | ° | PASS | Rounding of double precision numbers | – |
| TRN-V43200 | ETA 7750 | Hour hand | Rotation in 43200 s, + = anticlockwise from the dial | -360 | -360 | 1.00e-6 | ° | PASS | Rounding of double precision numbers | – |
| TRN-VB | ETA 7750 | Seconds hand | Mean advance for each vibration | 0.75 | 0.75 | 1.00e-9 | ° | PASS | Rounding of double precision numbers | – |
| TRN-N60 | TMI NH35A | Seconds hand | Rotation in 60 s, + = anticlockwise from the dial | -360 | -360 | 1.00e-6 | ° | PASS | Rounding of double precision numbers | – |
| TRN-N3600 | TMI NH35A | Minute hand | Rotation in 3600 s, + = anticlockwise from the dial | -360 | -360 | 1.00e-6 | ° | PASS | Rounding of double precision numbers | – |
| TRN-N43200 | TMI NH35A | Hour hand | Rotation in 43200 s, + = anticlockwise from the dial | -360 | -360 | 1.00e-6 | ° | PASS | Rounding of double precision numbers | – |
| TRN-NB | TMI NH35A | Seconds hand | Mean advance for each vibration | 1 | 1 | 1.00e-9 | ° | PASS | Rounding of double precision numbers | – |
| TRN-48 | ETA 2824-2 | Hands | Error of the time shown after 48 h in steps of 1 s, wound by the rotor | ≤ 0 | 2.91e-11 | 0.001 | s | PASS | Less than one hundredth of a vibration | – |
| TRN-49 | ETA 2824-2 | Date | Dates shown in those 48 h, starting at 10:08 on the 1st: 1, 2, 3 | 3 | 3 | 0 | 1 | PASS | A count: one unit of error is a fault | – |

## ENE

| Id | Calibre | Component | Conditions and method | Expected | Measured | Tolerance | Unit | Result | Reason of the tolerance | Limits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ENE-1 | ETA 2824-2 | Crown | Turns gained by the spring for one clockwise turn of the crown | 0.44444444 | 0.44444444 | 1.00e-9 | turns | PASS | Rounding of double precision numbers | – |
| ENE-2 | ETA 2824-2 | Crown | The same, anticlockwise | 0 | 0 | 0 | turns | PASS | The ratchet teeth slip | – |
| ENE-3 | ETA 2824-2 | Rotor and reversing wheels | Turns gained for one turn of the rotor, anticlockwise from the dial | 0.0062484429 | 0.0062484429 | 1.00e-12 | turns | PASS | Rounding of double precision numbers | Some tooth counts of the module may be one off |
| ENE-4 | ETA 2824-2 | Rotor and reversing wheels | Turns gained for one turn of the rotor, clockwise from the dial | 0.0062484429 | 0.0062484429 | 1.00e-12 | turns | PASS | Rounding of double precision numbers | Some tooth counts of the module may be one off |
| ENE-5 | ETA 2824-2 | Mainspring | Excess over the capacity while winding with 1,500 turns of the rotor from empty | ≤ 0 | 0 | 0 | turns | PASS | The bridle must slip | Slip has no torque in the model |
| ENE-6 | ETA 2824-2 | Slipping bridle | Stored turns plus slipped turns, against the turns supplied | 9.3726643 | 9.3726643 | 1.00e-9 | turns | PASS | Nothing is created or lost | – |
| ENE-7 | ETA 2824-2 | Mainspring | Running time from full wind to the stop | 42 | 42 | 0.001 | h | PASS | The balance stops at its dead point, within one vibration | 42 h is ETA’s typical value given to the model, not a result of the spring |
| ENE-8 | ETA 2824-2 | Mainspring | Lowest reserve in 50 h | ≥ 0 | 0 | 0 | 1 | PASS | It cannot be negative | – |
| ENE-9 | ETA 2824-2 | Going train | Movement of the seconds hand in 2 s with the spring down | 0 | 0 | 0 | rad | PASS | No energy, no motion | – |
| ENE-10 | ETA 2824-2 | Going train | Running time in 2 s after one turn of the crown | 2 | 2 | 1.00e-6 | s | PASS | Rounding of double precision numbers | The real balance needs a push to start; the model starts by itself |
| ENE-11 | ETA 2824-2 | Rotor at rest | Reserve gained in 60 s by a rotor hanging still | 0 | 0 | 0 | turns | PASS | A rotor that does not move winds nothing | – |

## FUN

| Id | Calibre | Component | Conditions and method | Expected | Measured | Tolerance | Unit | Result | Reason of the tolerance | Limits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FUN-S0 | ETA 2824-2 | Winding stem | Travel in position 1, ETA drawing Z0286796 | 0 | 0 | 0.0001 | mm | PASS | The eased motion is complete to one part in ten thousand | – |
| FUN-R0 | ETA 2824-2 | Stop lever and balance | Running time in 3 s with the crown in position 1 | 3 | 3 | 1.00e-6 | s | PASS | Rounding of double precision numbers | – |
| FUN-S1 | ETA 2824-2 | Winding stem | Travel in position 2, ETA drawing Z0286796 | 0.3 | 0.3 | 0.0001 | mm | PASS | The eased motion is complete to one part in ten thousand | – |
| FUN-R1 | ETA 2824-2 | Stop lever and balance | Running time in 3 s with the crown in position 2 | 3 | 3 | 1.00e-6 | s | PASS | Rounding of double precision numbers | – |
| FUN-S2 | ETA 2824-2 | Winding stem | Travel in position 3, ETA drawing Z0286796 | 0.8 | 0.79999999 | 0.0001 | mm | PASS | The eased motion is complete to one part in ten thousand | – |
| FUN-R2 | ETA 2824-2 | Stop lever and balance | Running time in 3 s with the crown in position 3 | 0 | 0 | 1.00e-6 | s | PASS | Rounding of double precision numbers | – |
| FUN-1 | ETA 2824-2 | Hands | Time added by one anticlockwise turn of the crown in position 3 | 2700 | 2700 | 1.00e-6 | s | PASS | Rounding of double precision numbers | Teeth of the sliding pinion are estimated |
| FUN-2 | ETA 2824-2 | Going train | Movement of the train while the hands are set | 0 | 0 | 0 | rad | PASS | The friction of the cannon pinion slips | – |
| FUN-3 | ETA 2824-2 | Balance | Running time in 3 s after pushing the crown in | 3 | 3 | 1.00e-6 | s | PASS | Rounding of double precision numbers | – |
| FUN-4 | ETA 2824-2 | Date corrector | Dates advanced by 4 clockwise turns: 4 × 12/19 × 2 fingers = 5.05 | 5 | 5 | 0 | dates | PASS | A count: one unit of error is a fault | Two fingers are an estimate |
| FUN-5 | ETA 2824-2 | Date corrector | The same after 4 anticlockwise turns | 5 | 5 | 0 | dates | PASS | The fingers slip and the ring stays | – |
| FUN-6 | ETA 2824-2 | Date | Date 5 s after midnight of the 31st; it showed 31 five seconds before | 1 | 1 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| FUN-7 | ETA 2824-2 | Quick correction | Quarters of an hour in which the warning differs from 22:00-02:00 | 0 | 0 | 0 | 1 | PASS | A count: one unit of error is a fault | Interval from an owner’s manual; the simulator warns, it does not block |

## FPS

| Id | Calibre | Component | Conditions and method | Expected | Measured | Tolerance | Unit | Result | Reason of the tolerance | Limits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FPS-E1 | ETA 2824-2 | Hands | 90 s with winding, rotor and midnight at 30, 60, 120 and variable frames a second: spread of the results | ≤ 0 | 0 | 1.00e-6 | s | PASS | Sum of the roundings of 10,800 frames | – |
| FPS-E2 | ETA 2824-2 | Vibrations and date | 90 s with winding, rotor and midnight at 30, 60, 120 and variable frames a second: spread of the results | 0 | 0 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| FPS-E3 | ETA 2824-2 | Mainspring | 90 s with winding, rotor and midnight at 30, 60, 120 and variable frames a second: spread of the results | ≤ 0 | 6.60e-5 | 0.002 | turns | PASS | The swinging rotor is integrated in steps of at most 4 ms that depend on the frame: a few parts in a thousand of its turns | – |
| FPS-V1 | ETA 7750 | Hands | 90 s with winding, rotor and midnight at 30, 60, 120 and variable frames a second: spread of the results | ≤ 0 | 0 | 1.00e-6 | s | PASS | Sum of the roundings of 10,800 frames | – |
| FPS-V2 | ETA 7750 | Vibrations and date | 90 s with winding, rotor and midnight at 30, 60, 120 and variable frames a second: spread of the results | 0 | 0 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| FPS-V3 | ETA 7750 | Mainspring | 90 s with winding, rotor and midnight at 30, 60, 120 and variable frames a second: spread of the results | ≤ 0 | 5.65e-5 | 0.002 | turns | PASS | The swinging rotor is integrated in steps of at most 4 ms that depend on the frame: a few parts in a thousand of its turns | – |
| FPS-N1 | TMI NH35A | Hands | 90 s with winding, rotor and midnight at 30, 60, 120 and variable frames a second: spread of the results | ≤ 0 | 0 | 1.00e-6 | s | PASS | Sum of the roundings of 10,800 frames | – |
| FPS-N2 | TMI NH35A | Vibrations and date | 90 s with winding, rotor and midnight at 30, 60, 120 and variable frames a second: spread of the results | 0 | 0 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| FPS-N3 | TMI NH35A | Mainspring | 90 s with winding, rotor and midnight at 30, 60, 120 and variable frames a second: spread of the results | ≤ 0 | 5.39e-5 | 0.002 | turns | PASS | The swinging rotor is integrated in steps of at most 4 ms that depend on the frame: a few parts in a thousand of its turns | – |

## CHR

| Id | Calibre | Component | Conditions and method | Expected | Measured | Tolerance | Unit | Result | Reason of the tolerance | Limits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CHR-1 | ETA 7750 | Chronograph | Time measured in 30 s of running | 30 | 30 | 0.13 | s | PASS | One vibration, 0.125 s | – |
| CHR-2 | ETA 7750 | Chronograph | Reset pushed while running: 1 if the chronograph goes on | 1 | 1 | 0 | 1 | PASS | A count: one unit of error is a fault | – |
| CHR-3 | ETA 7750 | Chronograph | Advance in 5 s after the stop | 0 | 0 | 0 | s | PASS | The brake holds the wheel | – |
| CHR-4 | ETA 7750 | Chronograph | Time shown after the reset | 0 | 0 | 1.00e-9 | s | PASS | Rounding of double precision numbers | – |

## SAV

| Id | Calibre | Component | Conditions and method | Expected | Measured | Tolerance | Unit | Result | Reason of the tolerance | Limits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SAV-1 | TMI NH35A | Screensaver | Its seven tests on the shared engine | 7 | – | 0 | 1 | NOT TESTED | A count: one unit of error is a fault | The screensaver lives in another project: run there, see the page on assumptions and validation |

## Positions of the regulator

| Eccentric, ° | Index, ° | Active length, mm | Frequency, Hz | Rate, s/d | Rate measured on the hands, s/d |
| --- | --- | --- | --- | --- | --- |
| -90 | -0.9064 | 111.2051 | 3.999146 | -18.44 | -18.41 |
| -60 | -0.7788 | 111.1984 | 3.999267 | -15.84 | -15.78 |
| -30 | -0.4471 | 111.1811 | 3.999579 | -9.10 | -9.03 |
| -15 | -0.2311 | 111.1697 | 3.999782 | -4.70 | -4.66 |
| 0 | 0.0000 | 111.1576 | 4.000000 | 0.00 | -0.00 |
| 15 | 0.2311 | 111.1455 | 4.000218 | 4.70 | 4.72 |
| 30 | 0.4471 | 111.1342 | 4.000421 | 9.10 | 9.09 |
| 60 | 0.7788 | 111.1169 | 4.000734 | 15.85 | 15.84 |
| 90 | 0.9064 | 111.1102 | 4.000854 | 18.45 | 18.47 |

## Meshes of the 2824-2

| Driver | Driven | Teeth | Theoretical ratio | Measured ratio | Direction | Relative error |
| --- | --- | --- | --- | --- | --- | --- |
| barrel | intermediatePinion | 101/17 | -5.94117647 | -5.94117647 | opposite | 0.0e+0 |
| intermediateWheel | thirdPinion | 77/13 | -5.92307692 | -5.92307692 | opposite | 0.0e+0 |
| thirdWheel | secondsPinion | 90/9 | -10.00000000 | -10.00000000 | opposite | 0.0e+0 |
| secondsWheel | escapePinion | 108/9 | -12.00000000 | -12.00000000 | opposite | 0.0e+0 |
| thirdPinion | cannonDriver | 13/78 | -0.16666667 | -0.16666667 | opposite | 0.0e+0 |
| cannonPinion | minuteWheel | 16/36 | -0.44444444 | -0.44444444 | opposite | 1.1e-16 |
| minutePinion | hourWheel | 12/64 | -0.18750000 | -0.18750000 | opposite | 2.2e-16 |
| hourWheel | interDateWheel | 64/24 | -2.66666667 | -2.66666667 | opposite | 3.3e-16 |
| interDatePinion | dateDriver | 12/64 | -0.18750000 | -0.18750000 | opposite | 2.2e-16 |
| crownPitches | ratchet | 52/63 | -0.82539683 | -0.82539683 | opposite | 0.0e+0 |
| windingPinion | crownWheel | 14/26 | 0.53846154 | 0.53846154 | contrate | 0.0e+0 |
| ratchetDriverPinion | ratchet | 9/63 | -0.14285714 | -0.14285714 | opposite | 0.0e+0 |
| reductionPinion | ratchetDriverWheel | 9/61 | -0.14754098 | -0.14754098 | opposite | 0.0e+0 |
| reverserPinion | reductionWheel | 11/47 | -0.23404255 | -0.23404255 | opposite | 0.0e+0 |
| reverserUpper | auxUpper | 39/39 | -1.00000000 | -1.00000000 | opposite | 0.0e+0 |
| rotorGear | reverserLower | 38/30 | -1.26666667 | -1.26666667 | opposite | 0.0e+0 |
| rotorGear | auxLower | 38/30 | -1.26666667 | -1.26666667 | opposite | 0.0e+0 |
