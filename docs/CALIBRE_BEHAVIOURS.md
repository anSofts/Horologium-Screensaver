# What a calibre declares

Third phase of the refactoring. The shared engine, the application and the interface no longer know calibres or crown position numbers: they read a small typed description, `CalibreBehaviour` in `src/calibres/common/behaviour.ts`.

| Rule | Meaning | Who reads it |
|---|---|---|
| `crown` | role of every position, from the one pushed in outwards: `wind`, `correct`, `set` | engine, application, crown panel |
| `stopsBalance` | whether a lever holds the balance while the hands are set | engine (running, single step, minute hand settling on the second), texts |
| `mainspring` | `slipping` bridle, or `hooked` end that stops the crown at full wind | engine, reserve panel, notices |
| `noCorrection` | hours in which the quick correction is advised against, or `null` | engine, notices |

Each calibre keeps its values in `data/behaviour.ts`; its engine and its definition share the same object.

## Strategies

`WatchEngine.applyCrown` chooses by role and calls one method of the calibre: `windByCrown`, `correctByCrown` or `setByCrown`. Ratios, levers and trains stay there, because they are mechanics and not rules. The teeth that wind in one direction only are common to every calibre and are written once.

`rotor`, `calendar` and `regulator` are optional parts of an engine. A movement that has none does not create them, and the rotor panel, the date and the related commands are absent. No value stands for a missing part.

The two ETA calibres had the same fine-timing computation, each its own copy. It is now `common/Regulator.ts`; a calibre only says how its screw or lever turns the index. The need came from the fourth calibre, the 6497-1, which would have been the third copy.

## What was left out on purpose

- Direction of the quick correction and winding of the rotor were already declared in `capabilities`: they stay there and are not repeated.
- Three gear trains with the same shape are not a reason for a generic train: ratios come from each gear graph.
- Dial and movement were still built together at that time: phase 4 has separated them, see [DISPLAYS](DISPLAYS.md).

## Checks

On 27 December 2026 the refactoring and the 6497-1 were merged into `main` together. After the merge: 546 of 546 tests, 69 of 69 browser checks, stored references of the three earlier calibres unchanged, screensaver tests 10 of 10.

The 424 tests of version 2.2.2 passed on the new code before any test file was touched, with the regression references unchanged. Afterwards the tests received type annotations only (`e.rotor!`), since rotor and date can now be missing. `tests/behaviour.test.ts` adds 12 tests: agreement between rules, capabilities and engine for every calibre, and a minimal hand-wound engine without rotor, date or stop seconds.
