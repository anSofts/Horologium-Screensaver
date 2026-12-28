# Tourbillon module

Shared core of a classic tourbillon: one axis, a cage driven by the train, a fixed wheel, a Swiss lever escapement and a balance inside the cage. It belongs to no calibre and nothing of it is in the catalogue. The two sets of teeth used by the tests are **synthetic**: plausible numbers, not data of a real watch.

## What it contains

| File | Content |
|---|---|
| `src/calibres/common/tourbillon/cage.ts` | `CageSpec` (what a calibre declares), `CageModel` (kinematics), `cageGears` (gears for the gear graph), `writeCage` (state of the engine). No three.js |
| `src/movement/MovementPart.ts` | `ride(axis, arbor)`: the part is carried by another one that turns. `place(out)`: where its home stands now |
| `tests/tourbillon/` | synthetic movements, measurements on the posed solids, faults introduced on purpose |

## Two frames

The shared escapement works between axes that stand still. In a tourbillon they stand still only for an observer who sits on the cage. So the module uses two frames:

- **cage**: escapement, lever and balance move here exactly as in an ordinary watch;
- **movement**: the same angles plus the angle of the cage. The fixed wheel is at rest here.

Angles are positive anticlockwise seen from the dial, as everywhere in the project.

## Kinematics

`F` = teeth of the fixed wheel, `p` = teeth of the escape pinion, `T` = teeth of the escape wheel, `A` = vibrations an hour, `C` = angle of the cage, `W` = angle of the escape wheel relative to the cage.

Seen from the cage, the fixed wheel turns by `-C`. The pinion rolls on it without slip, so both pitch circles run the same length:

| Fixed wheel | In the cage | In the movement |
|---|---|---|
| external (pinion outside) | `W = +C F / p` | `W + C = C (F / p + 1)` |
| internal (pinion inside) | `W = -C F / p` | `W + C = -C (F / p - 1)` |

The escape wheel moves by one tooth in two vibrations, so one turn of the cage takes `2 T F / p` vibrations and

    period = 2 T (F / p) · 3600 / A   seconds

Example (synthetic A): `F = 70`, `p = 7`, `T = 15`, `A = 18,000`. One turn takes `2 · 15 · 10 = 300` vibrations, at 5 a second: 60 s. In that minute the escape wheel makes 10 turns relative to the cage and 11 in the movement. With `F = 72` the period would be 61.7 s.

Example (synthetic B): internal, `F = 96`, `p = 8`, `T = 15`, `A = 21,600`. `2 · 15 · 12 = 360` vibrations at 6 a second: 60 s. In the movement the escape wheel makes 11 turns the other way.

`CageModel.timing(vph)` reports the period and direction that follow from the teeth, and whether they are the declared ones. The declared values are only compared: they never move anything.

## Direction, and an escapement turned over

A cage that carries the seconds hand turns clockwise seen from the dial. The table then fixes the escape wheel relative to the cage: clockwise with an external fixed wheel, anticlockwise with an internal one. The shared escapement always turns anticlockwise. With an external fixed wheel the calibre therefore has the same escapement turned over, and declares `escapementFace: 'caseback'`:

- `CageModel.escapement(dimensions)` gives the shared machine the mirror image of the layout (`y` changed in sign);
- the angles of the machine change sign;
- solids drawn from its geometry (escape wheel, stones, lever) get half a turn about X, `rotateX(Math.PI)`, after being built between the levels `-z1` and `-z0`; the line of the lever is `hand * lineAngle`.

A half turn is a real movement of a solid, so the teeth keep the right shape. The real calibre decides which face is right: it has to be read from photographs, not assumed.

## Path of the energy

barrel → train → pinion of the cage → **cage** → escape pinion, carried round the fixed wheel → escape wheel → lever → balance.

The cage is a link of the train, not an ornament. When the escapement locks, the cage and the whole train stop with it: it moves in steps, once for each vibration. There is no fourth wheel that drives the escape pinion from a fixed axis.

## What a calibre has to supply

1. A `CageSpec`: teeth with evidence and confidence, places at the reference angle, face of the escapement, declared period and direction.
2. The escapement dimensions, passed through `CageModel.escapement`.
3. A gear graph with `cageGears(spec)` added to its own train, axes `cage` and `escape` included. The mesh with the fixed wheel holds in the frame of the cage, so its arbors stay apart from the train.
4. In `write()`: `const cage = writeCage(state, model, this.writeEscapement())`, once, then every wheel of the train as `cage * graph.requireRatio('cage', id)`. `state.balance`, `state.fork` and `angles.escape` are relative to the cage: the hairspring, whose stud is on the cage, needs no change.
5. In the builders: `part.ride(spec.axis)` for everything on the cage. Position, pose and geometry are written for the cage at angle zero. Parts that turn with the cage alone also use `ride`, or `spin('cage')` when their home is on its axis.
6. Phases of the teeth: `pinionPhase` gives that of the escape pinion for both kinds of mesh; the gear graph finds it only for the external one.
7. Speeds for the interface: `turnsPerHour(arbor, frame, vph)`, with the frequency multiplied by the factor of the regulator if there is one.

## Checks

The tests measure the posed solids, without reading the angles of the model: speed at the pitch points, turns and vibrations in a minute, teeth that pass the lever, distance of the locked tooth from its stone at every place of the cage, swing of the balance about its dead point, jewel in the notch of the lever. `violations()` in `tests/tourbillon/measure.ts` puts them together. Nine faults, for each set of teeth, must be found: wrong direction, lever, balance or escape wheel not carried, wrong teeth with a right declaration, a slip of 1 % of the cage or of the train, an escapement on the wrong face, the angle of the cage added twice.

## What is not simulated

- **The errors that a tourbillon averages are not simulated.** There is no gravity, no poise error of the balance, no sag of the hairspring and no rate that depends on position. The model shows how the cage moves; it cannot show that the watch keeps better time, and no text should suggest it.
- Mass and inertia of the cage, and the energy spent to start and stop it at each vibration.
- Friction, backlash and torque.
- More than one axis, and cages driven in another way. A balance beside the axis of the cage is possible, but only for the kinematics: no test covers it.
