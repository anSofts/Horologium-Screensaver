# Dials, movements and cases

**English** | [Italiano](it/DISPLAYS.md)

Fourth phase of the refactoring. A movement no longer builds its dial: it declares the places that it offers, and a design of dial and hands is mounted on them.

## Three contracts

| Contract | File | Says |
|---|---|---|
| `DialMount` | `src/calibres/common/mounts.ts` | Seat and thickness of the dial, hole for the pipe, feet, window of the calendar, and for every hand the part that carries it, its arbor, axis and fit |
| `CaseMount` | same file | Casing radius and flange, height of dial seat and caseback, axis and travel of the stem, points of the pushers. **Declared only: there are no cases** |
| `DisplayDesign` | `src/calibres/common/display.ts` | What a design brings: id, name, entries of the component register, solids with their materials |

Each calibre writes its two mounts in `data/mount.ts`, from the values of its own layout. Its designs are in `display/`, listed in `display/index.ts`; the first one is shown.

## Who knows whom

- A design reads its mount and the construction helpers. It cannot reach parts, gears, engine or state, so it cannot change the mechanics. The movement turns the hands: `mountDisplay` gives each one the arbor of its mount.
- The builders of a movement do not know that dials exist. Only the assembly of the calibre (`movement/<Calibre>Movement.ts` and `index.ts`) brings the two together.
- A calibre does not know the others, and shared modules know none.

`tests/architecture.test.ts` checks these borders on the imports, types included. `tests/display.test.ts` checks every design of every calibre: bores against pipes, hands clear of each other and of the dial, window and hole open, and a movement that stays identical, part by part, under a different design.

## Adding a design

1. Write `display/<name>.ts` with a `DisplayDesign`: the entry `dial` and one entry for each hand of the mount, and `build()`.
2. Add it to `display/index.ts`. Nothing else changes: gears, engine and register of the movement are not touched.
3. `definition.dressed('<id>')` gives the calibre with that design. The interface has no control to choose one yet.

## Mechanical parts written once

`src/calibres/common/parts/` holds constructions that are the same on several movements, with their measures as parameters: mainspring in its barrel, flat hairspring with index, lever escapement on fixed axes, shock absorber, ball bearing of the rotor. `AssembledMovement`, `LayeredContext` and `register.ts` replace the copies that every calibre had of assembly, build context and register notation.

What is physically different stays apart: cage, fusee and chain of the 569, hour jumper of the 9075, chronograph of the 7750, magic lever of the NH35A, overcoil hairspring, reversers and keyless works of each movement.

## For the screensaver

Its adapters work without changes. The first piece of a dial is its plate, and the first piece of a hand is its metal: the high-contrast and skeleton modes recolour them by position. `buildMotionWorks` of the NH35A still builds motion works, dial and hands together.
