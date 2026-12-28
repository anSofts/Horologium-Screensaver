# IWC 79261: sources and what they prove

**English** | [Italiano](../../it/calibres/iwc-79261/sources.md)

Nothing below is redistributed: the documents are linked. Values were read or measured on them on 28 December 2026.

## Sources

| Id | Document | Applies to the 79261? |
|---|---|---|
| `klaus` | [US 4,674,889](https://patents.google.com/patent/US4674889A/en), K. Klaus, 1987; same drawings and text as [EP 0 191 921 B1](https://patents.google.com/patent/EP0191921B1/en), German original included | Yes: the calendar of the Da Vinci of 1985, which the 79261 keeps |
| `manual` | IWC, operating instructions of the Da Vinci Ref. 3758, status November 2003, linked from the [product page](https://www.iwc.com/us-en/past-collections/da-vinci/iw375811-da-vinci-perpetual-calendar) | Yes: Ref. IW3758 has the calibre 79261 |
| `sheet` | [IWC product page IW375811](https://www.iwc.com/us-en/past-collections/da-vinci/iw375811-da-vinci-perpetual-calendar) | Yes, names the calibre |
| `journal` | [IWC, Putting eternity on your wrist](https://www.iwc.com/gb-en/journal/putting-eternity-on-your-wrist) | Yes, on the module of 1985 |
| `odetsIwc` | [W. Odets, The IWC Perpetual Calendar Mechanism, 2002](https://www.timezone.com/2002/09/24/the-iwc-perpetual-calendar-mechanism/), with an IWC authorised service centre | Yes: photographs of the calendar block of the Da Vinci, described on the 79061 |
| `ct19`, `ct09`, … | ETA documents of the [7750](../eta-7750/specifications.md) | Base movement only |

**Left out.** The [assembly video](https://www.youtube.com/watch?v=XGZ8BCeUqyw) shows the Ingenieur IW344903 of 2025: a later calendar on another movement, without the year in four digits. The photographs of the [Watch Repair Talk thread](https://www.watchrepairtalk.com/topic/2540-servicing-iwc-da-vinci-perpetual-calendar-caliber-3750/) are no longer online; its text only tells that three screws hold the calendar block. Answers written by a machine on a site of manuals speak of correctors in the case: patent, IWC and Odets say that there are none. In 2003 IWC introduced a second moon gearing (one day in 577.5 years, according to [SJX](https://watchesbysjx.com/2026/07/iwc-proset-perpetual-calendar.html)): it is not the one of the patent and is not modelled. Whether late examples of the 79261 received it is not known.

## Documented

- 28,800 vibrations an hour, 39 jewels, 44 hours, stop seconds (`sheet`). A database that gives 21,600 is wrong.
- 81 parts in the calendar (`journal`); block between two plates held by four screws (`odetsIwc`).
- Date wheel of 31 saw teeth, one longer; step disc of 48 months on a wheel of 48 teeth; month wheel of 12; finger on it; two-part intermediate wheel, ten teeth and one tooth; year and decade wheels of ten; day star of 7; ratio 8.4375 from the star to the moon disc with two moons (`klaus`).
- Senses of rotation: date clockwise, step disc anticlockwise, month clockwise (`klaus`, `odetsIwc`).
- The century slide moves 1.2 mm every hundred years (`journal`); it carries 19, 20 and 21 (`klaus`, `odetsIwc`).
- Crown: 0 winds, 1 advances the calendar one day at a time, clockwise only, 2 sets the hands and stops the balance. No correction from 20:00 to 2:00. The calendar cannot go back (`manual`).
- Day and seconds at 9, moon and minute counter at 12, date at 3, month and hour counter at 6, year between 7 and 8 (`manual`).
- When the hands are turned forwards the date changes between 0:00 and 1:00 (`manual`).
- The calendar needs a correction on 1 March 2100 (`klaus`, `journal`, `odetsIwc`).

## Measured on Fig. 1 of the patent

The day, moon and month axes must stand over the counters of the 7750, which are 8.05, 8.00 and 8.00 mm from the centre. On the plate they are 334, 338 and 341 pixels away: 42.1 px/mm, within 1.3 % on three independent axes. So the figure is to scale.

- Places of all axes, screws and springs, ± 0.15 mm. Diameter of the block 29.0 mm.
- Notches of the step disc: 0.31, 0.64 and 0.95 mm for one, two and three missing days, in the ratio 1 : 2 : 3; the four Februaries stand 90° apart.

## Two contradictions, and how they were settled

**The pivot of the lever.** Both texts, the German original too, say that the lever swings on axis 4, that of the date wheel. The figure numbers an axis 3 that the text never mentions. The arrow on the drive pin is square to the line from axis 3 (0.33, 0.94 drawn against 0.44, 0.90 computed) and not to the one from axis 4 (0.94, 0.35). With the pivot on 4 a tooth would need a notch of 1.5 mm; with the pivot on 3 it needs the 0.3 mm that are drawn. Odets, on the real part, shows the pivot in the place of axis 3. The text of the patent is wrong; the model follows the figure.

**The deepest notch.** The article of IWC says it is that of 29 February. Patent, figure and photographs agree that the Februaries of 28 days are the deepest, and the mechanism could not work otherwise.

## Reconstructed

- Teeth of the moon train. The plate draws 20, 48–49, 18 and 48–49 teeth, which no choice can turn into 8.4375: they are generic artwork. The model has 32, 90, 32 and 96, which give 8.4375 exactly and fill the measured distances.
- Drive of the lever. The patent does not show it; Odets speaks of a calendar driving wheel in the movement, a lever and an eccentric screw. The drive pin stands 10.7 mm from the centre, over the band of the date ring of the 7750, and moves along it in its sense of rotation. The forbidden hours and the crown position are those of the 7750 too. The model keeps the ring of 31 teeth of the 7750 without numerals, as driving wheel, with a lever to the eccentric screw.
- The normal pawl is kept off the wheel until the last tooth, otherwise a deep notch would make it skip on every day of a short month. The figure draws a screw under the pawl in the right place.

## Estimated

- **The phase of the night.** That all steps fall between 0:00 and 1:00 is documented; the minutes are not. The delay of 58 minutes on the 7750 is a reconstruction, see [kinematics](kinematic-analysis.md#when-it-changes).
- Thickness of the block, 1.3 mm: the hand-wound Portofino is 3.15 mm thick with a base of 1.85 (`odetsIwc`). The heights inside it are a choice of the model.
- Shares of the stroke at which each tooth passes; shapes hidden in the figure; feet and shape of detents and springs; the line on which the figures of the year are read; how IWC lengthened the pipes and arbors of the 7750.
- The 31 teeth of the date are drawn symmetrical, so that the detent can finish the step; the slot in the arm of the lever is drawn open.

## Not verified

- What IWC changed in the 7750 apart from the calendar (IWC speaks of rework; no list was found). 39 jewels against 25: the model does not say where the others are.
