# Escapement lab

`<site>/escapements/` shows two escapements side by side, both taken from calibres of Horologium. [Italiano](it/ESCAPEMENT_LAB.md).

## Nothing is simulated twice

For each side the lab builds the whole movement of a calibre, shows only the parts that play a role in its escapement (`calibres/common/organs.ts`) and runs it with the calibre's own engine. Phases, way of the energy and kinds of contact are read from `engine.escapement`. The two calibres are chosen in `src/lab/config.ts`. Until the Omega 8800 is in the catalogue the second one is the ETA Valjoux 7750, and the page says so as long as that side is not a Co-Axial escapement.

The engines are driven in the demonstration supply, so nothing runs down, and only forwards: a position that lies behind is reached in the next oscillation. `CalibreEngine` does not declare `advance`, which every engine has; the lab names it in the `Runner` type.

## Phase and time

Positions are counted in vibrations of the first side. An oscillation runs from -0.5 to 1.5: it starts in the middle of the lock before an even vibration.

- **Equal phase**: both sides are at the same position of their own oscillation, `t = position / beatsPerSecond`. It is not the same time: a side with another frequency is slowed by another factor, which the page states.
- **Equal time**: each side runs at its native frequency, both slowed by the same factor.

A step goes to the next change of phase of either side and says which side changed. The two escapements need not have the same number of phases.

## Contacts

`Escapement` says which organs touch and how the surfaces meet, not where. The numbered marks are put at the closest points of the drawn outlines of the two parts, seen along the axis of the movement, among edges at the same height (`src/lab/contact.ts`). This is a reading of the geometry, not a computation of contact mechanics. A test requires that the outlines meet at every contact of every phase.

## What the page does not say

No force, friction or oil is computed and no performance is compared. What a maker claims is reported as the maker's claim, without figures.

## Checks

`tests/lab.test.ts` (with a test double of a co-axial escapement) and the `LAB-` checks of `npm run validate:pages`. `?debug` gives `window.__lab`.
