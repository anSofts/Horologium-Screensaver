# Engine follow-ups

**English** | [Italiano](it/ENGINE_FOLLOW_UPS.md)

The three calibres share one engine base, `src/calibres/common/WatchEngine.ts`. In two cases the NH35A still behaves differently from the ETA calibres. The refactoring kept both differences on purpose, so that it changed no function. They are open: each one needs a decision and a change of its own.

| | NH35A | 7750 and 2824-2 | Declared by |
|---|---|---|---|
| **1. Rotor during a pause** | Goes on turning and winds the mainspring | Stops, except while it is turned by hand | `pauseHoldsRotor` |
| **2. Reserve while the hands are set to the system time** | Is not used | Is used for the time that has passed | `runsWhileSet` |

## 1. Rotor during a pause

Measured with a 10-second pause, the rotor in demonstration mode and half a reserve: the rotor of the NH35A travels 33 rad and adds 11 minutes of reserve. On the ETA calibres both values are zero.

## 2. Reserve while the hands are set

Measured with a page suspended for 2 hours while following the system time: the hands agree on the three calibres, but the reserve stays the same on the NH35A and falls by 2 hours on the ETA calibres, as in a watch that has kept running. The [mechanical model](MECHANICAL_MODEL.md#system-time) describes the behaviour of the NH35A.

## When one of them is changed

- Change the flag in `src/calibres/nh35a/simulation/KinematicEngine.ts`; if all calibres then agree, remove the flag from the base.
- The test in `tests/regression` must fail for the NH35A only. After checking the difference, update the reference with `npm run fingerprint:update` and say so in the commit.
- Check the screensaver, which uses the same engine, the texts of the interface and the mechanical model.
