# Co-axial escapement module

**English** | [Italiano](it/COAXIAL_MODULE.md)

The escapement invented by George Daniels, as a module that belongs to no calibre: `src/calibres/common/coaxial/`. A calibre hands over numbers and gets a working escapement. The Omega 8800 is the first to use it; another calibre, with another frequency, size or side, would give other numbers and change nothing here.

## What it contains

| File | Content |
|---|---|
| `CoaxialGeometry.ts` | `CoaxialSpec` (what a calibre declares) and the closed layout: stones, drops, contacts. No three.js |
| `CoaxialEscapement.ts` | Motion of wheel, lever and balance in ten phases, behind the shared contract `Escapement` |
| `shapes.ts` | Plan of every part |
| `build.ts`, `rows.ts` | Solids on the levels that the calibre chooses, and entries of its register |
| `tests/coaxial/` | Tests on two sets of numbers: the proportions of Omega's drawings, and a test double, mirrored, turned, at 4 Hz |

Shared code knows only `Escapement`: phases, way of the energy, contacts. `src/simulation` does not know that this module exists, and this module imports no calibre. Tests enforce both.

## The parts

One wheel with two crowns of eight teeth on one arbor. The large crown is held by two locking stones of the lever and pushes the balance through a stone of the roller. The small crown pushes a third stone of the lever. The roller also carries the pin that moves the fork.

Parts that would cross in plan stand on different levels: small crown and pin table, lever, large crown and roller.

## Ten phases

Seen from the dial, wheel clockwise, with the lever on the left of the line from wheel to balance:

| Phase | Balance | Wheel |
|---|---|---|
| lock on the entry stone | free | still |
| unlocking | anticlockwise, moves the lever | gives back a little: draw |
| drop | anticlockwise | free |
| **direct impulse** | pushed by a large tooth | drives |
| drop | anticlockwise | free, up to the exit stone |
| lock on the exit stone | free | still |
| unlocking | clockwise | gives back a little |
| drop | clockwise | free |
| **indirect impulse** | pushed by the fork | a small tooth drives the lever |
| drop | clockwise | free, up to the entry stone |

## Nothing is adjusted afterwards

The balance swings; everything else follows from what touches what:

- **lever**: from the pin inside the fork; outside the lift it lies on its banking;
- **wheel locked or being freed**: from the point where a tooth meets the face of the stone, wherever the lever is;
- **wheel in an impulse**: from the triangle between the two axes and the point of the tooth on a radial face;
- **drop**: from the end of one contact to the beginning of the next, along a curve that starts at rest. Its duration is a declared number, not a computed one.

Drawings give proportions but do not close: Omega's own show the wheel locked where the impulse should still be going on. So only places that a drawing can give are declared, and the rest is solved: ends of the locking faces from the unlocking angle, reach of the impulse stones from the arcs that they have to cover, their phase from the half pitch between the two locks. A set of numbers that leaves less than half a degree for one of the four drops is refused.

Solved with the proportions of Omega's three-level drawings, the ends of the locking stones come out within 0.02 of the centre distance from the drawn ones, and the impulse stones about 0.03 shorter.

## What a calibre has to supply

Three axes, vibrations an hour, teeth of a crown, radii of the two crowns and of the pin, lift angle, and six small angles: unlocking, draw, drop, run, phase and lead. Then the levels, the bores and its own pinion on the arbor of the wheel. The side on which the lever stands is read from the axes; the mirrored escapement turns the other way.

## Limits

- Kinematics only: no force, impact, friction or oil. Slip of the tooth along the stones is in the geometry and can be measured; what it costs is not computed.
- Two impulses of the same length in time are not claimed: each half turn between two locks is exactly half a pitch.
- Safety against accidental unlocking (guard pin) is not modelled.
- The banking pins on the tail of the lever are those of the patents.
- One tooth count for both crowns. An escapement with two levels would need another drawing of the roller.

Sources: [EP 0 018 796 B1](https://patents.google.com/patent/EP0018796B1/en) (Daniels), [EP 1 045 297](https://patents.google.com/patent/EP1045297A1/en) and [EP 1 998 236](https://patents.google.com/patent/EP1998236A1/en) (Omega), Omega Working Instruction 54.
