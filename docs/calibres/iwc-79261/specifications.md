# IWC 79261: specifications and limits

**English** | [Italiano](../../it/calibres/iwc-79261/specifications.md)

The model is an educational reconstruction, not a product of IWC. Evidence for every value: [sources](sources.md). How it moves: [kinematics](kinematic-analysis.md).

| Characteristic | Value | Evidence |
| --- | --- | --- |
| Type | Automatic chronograph with perpetual calendar, small seconds at 9 | documented |
| Frequency | 28,800 vibrations an hour (4 Hz) | documented |
| Jewels | 39; the model shows 30, those of the 7750 and five rubies of the detents | documented; the other nine are not located |
| Power reserve | 44 hours | documented |
| Base movement | Valjoux 7750, modified by IWC | documented; the modifications are not |
| Calendar | Block of 81 parts; the model has 31, screws included | documented |
| Diameter | 30.0 mm for the movement, 29.0 mm for the block | that of the 7750; measured on the patent |
| Height | 9.2 mm: 7.9 of the 7750 and 1.3 of the block | estimated |

## What it shows

Day and small seconds at 9, moon and thirty minutes at 12, date at 3, month and twelve hours at 6, year in four figures between 7 and 8.

## What the crown does

| Position | Clockwise | Anticlockwise |
| --- | --- | --- |
| 0 | winds | turns freely |
| 1 | advances the whole calendar, one day at a time | turns freely |
| 2, balance stopped | hands back | hands forward; past midnight the calendar follows |

The calendar never goes back. From 20:00 to 02:00 IWC forbids the correction, and the interface says so.

## Limits of the calendar

- **1 March 2100.** The step disc has a notch for 29 February every four years. 2100 is not a leap year, and the model, like the watch, shows a day that does not exist. It then stays a day late until someone turns the crown.
- **After 2199.** The slide carries 19, 20 and 21. IWC supplied another one, with 22, 23 and 24, which the model does not have: in 2200 it shows 2100.
- **Moment of the change.** 0:00:01 is a choice of the model. The manual only says between 0:00 and 1:00.
- **Moon.** One day in 122 years, from the ratio of the wheels.

## What the model does not have

- The changes that IWC made to the 7750, its finish, and the nine jewels that are not located.
- Forces: whether the lever is strong enough at the end of February is not computed.
- The dial of IWC. Dial and hands are an original design, silver, with the calendar in blue and the chronograph in red. The only name on them is the logo of this project.

## Calibre and module

The movement is the one of the `eta7750` folder: `iwc79261` imports it, and it is the only calibre allowed to import another one. `ChronographEngine` holds what the two have in common; the day and date discs of the 7750 stay in its own engine. The calendar block is in `common/perpetual/` and belongs to no calibre: it asks for a ring of 31 steps, the places of four holes, and a kit of construction helpers.
