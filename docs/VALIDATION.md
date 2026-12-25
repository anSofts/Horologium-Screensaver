# Validation

**English** | [Italiano](it/VALIDATION.md)

Carried out on 25 December 2026 on an Apple M4 Pro, with Node 20.20.2 and a Chromium browser.

## Automated checks

| Check | Result |
| --- | --- |
| `npm run typecheck` (strict TypeScript) | no errors |
| `npm test` | 61 of 61 tests passed |
| `npm run build` | successful: 956 kB of JavaScript, 254 kB compressed |

The tests cover:

- **Kinematics (24)**: ratios, frequency, directions, teeth facing gaps, hands, independence from the frame rate, crown, calendar, power reserve and rotor.
- **Escapement (7)**: 3 Hz, 12° per beat, phase order, continuity and single step.
- **Geometry (12)**: references, 24 jewels, teeth, centre distances within 0.05 mm, modules within 4%, TMI overall dimensions, intersections, isolated parts and crown positions.
- **Pallet fork and stones (4)**: stone proportions, single body, teeth touching the stones without entering them, and impulse jewel passing through the fork.
- **Hands (2)**: hours, minutes and seconds agree with the simulated time, also after setting with the crown.
- **System time (5)**: clock reading, three hands and date, midnight, return from a suspended page and pause.
- **Visibility (1)**: the dial and each hand can be hidden and shown again.
- **Application (6)**: exact reassembly after the exploded view, disassembly stages, modes, translation keys, no import cycles, and simulation independent of rendering.

Intersections are searched with 0.08 mm columns and swept rotating parts, so smaller overlaps may be missed.

## Visual checks

Checked with screenshots: the twelve modes (going train and X-ray from a test page without the interface, with the same 3D scene), sections on the three axes, the full tour, both languages, labels, settings, desktop width and narrow layout.

| Check | Result |
| --- | --- |
| Crown in position 2, 5.72 clockwise turns | from 10:08 to 16:14, that is 64 min per turn |
| System time | the clock of the application matched the computer to the second, date 25; confirmed after pause, slow motion and guided tour |
| Midnight at 60× | date from 1 to 2 |
| Quick date setting at 23:55 | warning shown |
| Caseback view against the TMI drawing | same layout of wheels, bridges, screws and regulation marks (compared by eye) |
| Static build served under `/horologium/` | starts, and the twelve modes open |
| Console of the static build | no errors |
| Smoothness with the pane visible | about 120 fps in every mode measured, at 1440 × 900 and in the narrow layout |

When the page is in the background the browser slows the frames down, so those values are not meaningful.

## Defects found and fixed

- 73 overlaps between parts in the first geometric check. Only functional contacts remain.
- Patchy hatching in the horizontal section.
- Selected part covering the next mode.
- Exploded view cut off at the edge.
- Date arrow over the numerals.
- Pallet stones too short and wide, and heel of the escape teeth lower than the locking corner. Rebuilt from the TMI drawing.

## Maintainer's tests

The maintainer has successfully tried the application on several devices. Models and browsers were not recorded, so these tests do not replace the matrix missing below.

## Not verified in a documented way

- Safari, Firefox, real touch devices and screen readers.
- Slow graphics cards: adaptive resolution was tested only with simulated frame times.
- Full screen, reduced motion and graphics context recovery in the final application. Recovery was tested only on the rendering layer.
- Comparison with a real movement.
