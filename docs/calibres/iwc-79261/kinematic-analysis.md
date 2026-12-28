# IWC 79261: kinematics of the calendar

**English** | [Italiano](../../it/calibres/iwc-79261/kinematic-analysis.md)

Going train, chronograph and winding are those of the [7750](../eta-7750/kinematic-analysis.md). This page follows the calendar, from the hour wheel to the century. Directions are seen from the dial. Evidence for each value: [sources](sources.md).

## No calendar in the program

The engine has no table of months and no rule for leap years. The calendar functions of the computer are used in two places only: to read the day of the device when the calendar is **set**, as a watchmaker does, and in the tests, as an independent reference. After that every display is read from the place of a wheel.

## The chain

| From | To | How |
| --- | --- | --- |
| Hour wheel | date driving wheel | 80/32 and 12/60: one turn in 24 h |
| Its finger, or the corrector of the crown | driving ring | 31 teeth, one a day |
| Driving ring | lever 5 | raised tooth, driving lever, eccentric screw 2 |
| Lever 5 | date wheel | pawl 14, and pawl 19 at the end of short months |
| Long tooth of the date wheel | step disc | 1 tooth of 48, once a month |
| Step disc | month wheel | 48/12 |
| Finger of the month wheel | year ring | 1 tooth of 10, once a year |
| Single tooth of the intermediate wheel | decade ring | 1 tooth of 10, in ten years |
| Finger of the decade ring | century slide | 1.2 mm, in a hundred years |
| Lever 5 | day star | 1 tooth of 7 |
| Day star | moon disc | 32/90 and 32/96: 1/8.4375 |

Movement and crown push the same ring, so they do the same thing to the calendar. This is why the forbidden hours are those of the 7750.

## One night

The place of the lever is counted in teeth of the date wheel before the end of its stroke. The drive always makes the whole stroke, 4.15 teeth. The lever joins it where the feeler has let it fall back to: 1.1 teeth for a month of 31 days, one more for every step of depth.

| Step under the feeler | Depth | Months |
| --- | --- | --- |
| Full radius | 0 | 28 of 31 days |
| First notch | 0.3 mm | 16 of 30 days |
| Second | 0.6 mm | February of 29 days |
| Third | 0.9 mm | 3 Februaries of 28 days |

The events of a night always come in this order:

1. up to three **extra teeth**. Each passes only if the notch is deep enough and the step of the snail cam lies in front of pawl 19, which happens on the last day of that month and on no other;
2. the **day star**;
3. the **last tooth**, with pawl 14. If it is the long one, it takes along step disc, month, year, decade and century, one after the other;
4. the **release**: the lever falls back, and the feeler lands on the step of the new month.

A pawl lifts the detent for three quarters of a tooth, then the detent finishes the step. Nothing moves backwards: when the hands are turned back the pawls slip, and the next midnight advances the calendar again. That is what the real watch does and why IWC tells to set it forwards.

## Why it is right at any speed

`PerpetualCalendar` is a source of events for `EventTrain`: it receives the place of the ring and passes every event up to it, in order, even if one frame holds many nights. Its state does not depend on the number of calls, on the speed or on the frames. See [Time Warp](../../TIME_WARP.md).

## When it changes

The phase of the night is **reconstructed, not measured on a watch and not published by IWC**. The only document is the manual of the Ref. 3758: when the date changes, the hands stand between 0:00 and 1:00. The model puts every step inside that hour and does not aim at midnight.

| | Ordinary night | End of a February of 28 days |
| --- | --- | --- |
| The finger meets the ring, the slow push begins | 23:28 | 23:28 |
| Lever joins the drive, detent of the date slowly lifted | 0:57 | from 23:30 |
| First, second, third extra tooth | none | 0:02, 0:41, 0:57:09 |
| Day | 0:57:33 | 0:57:33 |
| Last tooth, with month, year and century when it is their turn | 0:57:39 | 0:57:39 |
| Lever let go | before 0:58 | before 0:58 |

- **How.** Finger, ring of 31 teeth and jumper keep the motion that they have in the [7750](../eta-7750/kinematic-analysis.md): ninety minutes of slow push, then the throw. In the 79261 the finger is mounted 14.5° further back on its 24-hour wheel, so everything comes 58 minutes later. The 7750 is not touched and still changes at midnight.
- **Why 58 minutes.** Between the first of four teeth and the last, the slow push takes 55 minutes. Only delays from 56 to 60 minutes keep all of them inside the documented hour.
- **What follows from it.** On an ordinary night the date changes near the end of the hour. After midnight on 1 March the hand passes 29, 30 and 31 before it reaches 1. Whether a real 79261 does it in the same minutes is not known.
- **Set to the time of the device** between 0:00 and 0:58, the watch shows the day before, as it would on the wrist.

## The moon

The disc is set from an almanac: the mean new moon of 6 January 2000, 18:14 UTC, and lunations of 29.530588 days. The true moon can be 14 hours away from the mean one. The wheel can be put only on whole teeth, of 0.615 days, so the start is within 7.4 hours. From then on only the wheels move it: 59.0625 days for a turn with two moons, 29.53125 for a lunation.

## Checks

| Check | Result |
| --- | --- |
| Every day from 1 January 1901 to 28 February 2100 against the Gregorian calendar: date, month, year, weekday | 72,742 of 72,742 |
| 29 February 2100, and the day of delay after it | as in the original |
| Nights with 1, 2, 3 and 4 teeth, tooth by tooth | in order |
| Change of year, decade and century; end of the slide | right |
| The same time in one step, in thousands, at 3600× and at 86400× with four lengths of frame | same state |
| Moments of each step on six nights, in steps of 0.5 s | all between 0:00 and 1:00, in the order above |
| The same night at 1×, 3600× and 86400×, compared every 150 s | same displays; wheels and levers within 1e-6 |
| Four years through the whole movement, from the escapement | 1,461 of 1,461 days |
| Crown: whole days, forward only, through the end of February | right |
| Chronograph running or not | no effect on the calendar, nor of the calendar on it |
| Meshes against their teeth, over 41 days | below 1e-7 rad |
| Interference in ten moments of some nights, grid of 0.08 mm | none above 0.005 mm³ outside the contacts, 0.01 in them |
| Feeler on the step of each of the 48 months | within 0.08 mm |

What contacts do between the moments examined was looked at on screen, not measured.
