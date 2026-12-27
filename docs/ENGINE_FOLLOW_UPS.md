# Engine follow-ups

**English** | [Italiano](it/ENGINE_FOLLOW_UPS.md)

The three calibres share one engine base, `src/calibres/common/WatchEngine.ts`.

## Closed: two differences of the NH35A

The refactoring had kept on purpose two cases in which the NH35A did not behave like the ETA calibres. Since 27 December 2026 it follows the same rules, and the base has no options for them.

| | Before, NH35A only | Now, all calibres |
|---|---|---|
| **Rotor during a pause** | Went on turning and wound the mainspring: 33 rad and 11 minutes of reserve in 10 seconds | Stops, except while it is turned by hand |
| **Reserve while the hands are set to the system time** | Was not used | Is used for the time that has passed: 2 hours after a page suspended for 2 hours |

`tests/shared-behaviour.test.ts` checks both on every calibre. The stored reference of the NH35A changed in four scenarios: pause with rotor, civil clock, civil clock interrupted, suspended page. In two others only leftovers of the first one changed (see below). The references of the ETA calibres did not change.

## Closed: page suspended for more than 12 hours

The engine compared times of the day, not moments: 14 hours used no reserve, 26 hours counted as 2, and after almost exactly a multiple of 24 hours the date stayed behind. The clock of the device now also gives the moment (`instant` in `WallTime`), and the engine runs for the time that has really passed. `tests/suspension.test.ts` checks every calibre.

- When the suspension lasts longer than the reserve, the watch is found stopped at the time at which the spring ran down. Once wound, it takes the time of the device again.
- A change to summer time or to another time zone moves the hands without using the reserve.
- Asking for the system time also puts the day right, even when the hands already agree. A watch whose spring is down is set too, once, and stays stopped until it is wound.
- A chronograph left running times the whole suspension, as long as the reserve lasts.

The stored references of the three calibres changed only in the scenario of the reserve, from the moment in which a watch with the spring down is given the system time.

A program that sets the hands by itself with `setWallTime`, such as the screensaver, uses no reserve for the time before. One that does not give the moment gets the earlier comparison of the times of the day.

## Open, on every calibre

**Leftovers after a reset.** `reset()` does not clear the point reached by the demonstration of the rotor and, on the NH35A, the lift of the sliding wheel, which goes back by itself in less than a second. It does not affect time, reserve or gears.

## When one of them is changed

- The test in `tests/regression` must fail only where expected. After checking the difference, update the reference with `npm run fingerprint:update`, keep the lines of the calibres that must not change, and say so in the commit.
- Check the screensaver, which uses the same engine, the texts of the interface and the mechanical model.
