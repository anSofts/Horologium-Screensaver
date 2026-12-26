# ETA 2824-2: assumptions and validation

**English** | [Italiano](../../it/calibres/eta-2824-2/assumptions-and-validation.md)

**The project owner approved the mechanics of the model on 26 December 2026**, for release 2.1.0.

## Declared approximations

1. The engine computes motion, not forces. Torque, friction and isochronism are not simulated. Of the rate, only the effect of the fine timing device is. The amplitude is 290°, inside ETA's limits, and drops only when the spring is nearly down.
2. The reserve falls at a constant rate and uses ETA's typical value of 42 h.
3. The two counts of each rim of the reversing wheels and of the rotor gear could be one tooth off. The ratio of the automatic winding would change by about 3 %.
4. ETA's drawings show 23 jewels. The other two are placed as inner bearings of the reversing wheels.
5. The clicks inside the reversing wheels are hidden: shape and number are assumed.
6. The date finger begins to push at 22:30 and the jumper completes the last part at midnight. ETA only says that the change is semi-instantaneous.
7. The date corrector has two fingers and the sliding pinion twelve crown teeth. Both numbers are estimated and set how much the crown corrects per turn.
8. The slot of the corrector lever is generated from the path of the pin of the setting lever; the real outline is partly hidden.
9. The date jumper and the pallet bridge are simplified.
10. The fine timing device follows its real chain: eccentric screw, index, active length of the hairspring, frequency. The eccentricity of the screw and the number of coils are estimated, so the range of about ±18 s a day belongs to the model; ETA states none.
11. The hairspring is a flat elastic line, clamped at the pins and on the collet. The play of the pins is drawn, 0.018 mm on each side, but has no effect on the rate, and the beat is fixed at its correct value: on the real watch rate, beat and play are three separate adjustments.
12. Internal heights without a dimension in ETA's drawings are estimated.

## Automatic checks

`npm test` includes 32 tests for this calibre, in `tests/eta2824/`.

| Subject | Check |
| --- | --- |
| Frequency | 80 crossings of the dead point in 10 s |
| Seconds hand | separate steps, 0.75° for each vibration, at rest for more than half of the time |
| Train | exact speeds, from tooth counts written again in the test |
| Meshes | tooth to gap at every external mesh, after hours of running and winding |
| Escapement | the escape wheel never enters the pallet stones |
| Reserve | runs 42 h, stops with the balance at its dead point, starts again when wound |
| Rotor | winds in both directions with the same ratchet direction; 1,250 turns fill the spring; at rest it adds nothing |
| Crown | travel, contacts and meshing in the three positions; only the last one stops the balance; setting the hands does not move the train |
| Date | one step at midnight, 31 to 1, quick correction clockwise only, clock of the device |
| Geometry | 25 jewels, 17 screws, positions 1 to 42 of the parts list, diameters, height, hand heights |
| Interference | every pair of the 104 parts, in the three positions of the crown, with turning parts swept through a full turn |

`npm run validate` runs a second, quantitative suite and writes the [validation report](validation-report.md): 116 numbered checks, each with method, expected and measured value, tolerance and its reason.

The limit of the interference check is 0.005 mm³ on a grid of 0.08 mm. Gear pairs, contacts and fits are listed one by one in the test.

## Other calibres

The running, civil-time and crown logic of the 7750 engine moved to a common class, and its construction helpers to a common kit. Geometry and state of the NH35A and of the 7750, compared part by part before and after, are identical bit for bit.

The Horologium screensaver, developed separately on version 1.0.0, uses the NH35A engine directly. Its seven tests and its build pass with the shared code of this branch.

## Browser check

Production build in headless Chrome on an Apple M4 Pro, 26 December 2026: 13 modes and 17 lessons of the 2824-2, and all those of the other two calibres, open without console errors. Switching calibres twice leaves the number of geometries and textures unchanged. `npm run validate:pages` checks the landing page and the addresses of the built site, served from a subfolder: 44 checks on direct access, refresh, history, links of version 2.0, unknown addresses, page widths from 375 to 2200 px, and memory. Every graphics context opened is given back, and the memory of the page stays level over fifteen visits. No physical phone or tablet was used.

## Not verified

- No real movement was measured or taken apart for this model.
- No watchmaker has reviewed it yet.
