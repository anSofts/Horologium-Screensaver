# Stability after the refactoring

**English** | [Italiano](it/POST_REFACTOR_STABILITY.md)

Four points found by a review of the whole code on 27 December 2026, after the three calibres had moved to one engine base. The first two were already in version 2.2.0. The mechanics, the stored references and the layout have not been touched.

## 1. Interface and engine disagreed after a single step

**Cause.** The step command marked the application as paused and only then asked the engine, which refuses a step while the crown is in position 2 or the spring is down. The engine kept its clock running: with the crown pushed in, the watch ran while the interface said "Paused".

**Change.** The engine answers whether it accepted the step. `src/state/transport.ts` copies running or paused from the engine after each command, and the application repeats it at every frame. A refused step changes nothing and shows the existing notice with the reason.

**Tests.** `tests/transport.test.ts`: 45 tests, on each calibre with three crown positions, spring wound or down, running or paused; pause, eight steps and resume; crown pulled during a step. In the browser, `TRA`, `TRE` and `TRS` press the real buttons.

## 2. The list of the parts scrolled under the pointer

**Cause.** The list marked a choice as its own while it gave the command, but the state announces changes a moment later, when the mark was already gone. A row cut by the edge was therefore brought into view, like one chosen on the model.

**Change.** The mark is the chosen part and lasts until the announcement. The tab stop still follows every choice.

**Tests.** `LST-1` to `LST-5`, with a real pointer and real keys: rows cut at both edges, a part selected elsewhere, 40 rows with the arrow key, Enter.

## 3. Tests over the time limit

**Cause.** Not slow code. The three tests that failed take 0.8 to 1 s alone and up to 8 s in the suite. Two effects add up: one process for each core, all solving geometry at once, and whatever else the computer is doing. The same suite took 9 s and, a few minutes earlier, 21 s.

**Change.**

- *Infrastructure.* Workers go from one per core to 60 %: on 14 cores the total time is the same, and the longest tests take half as long. Tests that need more than about 0.3 s alone have a limit of 30 s, which only stops a hang (`tests/helpers/limits.ts`). Light tests keep 5 s.
- *Speed.* `tests/performance` measures engine frames, construction of the movements and intersections. It runs after the other tests, one at a time, and compares with a fixed calculation instead of counting seconds. The budgets are twice the measured cost, which changes by 5 % between runs and by up to 30 % with every core busy.

## 4. HIS-4 depended on the timing of the browser

**Cause.** The check asked for three steps of the history in 60 ms and expected all of them. A browser busy for 60 ms drops the last one: it also happens on an empty page without Horologium.

**Change.** Each step now starts when the browser has announced the one before, and the check records that a calibre was really loading at that moment. `HIS-4a` verifies that an abandoned calibre does not turn up later, `HIS-4b` that the last step wins. `HIS-7` keeps the fast steps, but only asks that the calibre be the one in the address.

## Do the new tests see a fault?

Each fault was put into a separate copy on purpose.

| Fault | Seen by |
|---|---|
| Interface paused without asking the engine | 12 tests of `transport.test.ts`, `TRA` and `TRE` on the three calibres |
| List that always scrolls | `LST-1`, `LST-2` |
| An abandoned load goes on to the end | `HIS-4a`, `HIS-4b` |
| Going back to the calibre on screen does not cancel the load | `HIS-4a`, `HIS-4b` |
| The page ignores back and forward | `HIS-1` to `HIS-4b` |
| Engine about 2.7 times slower | the three engine budgets |

`HIS-7` sees none of these faults: it is a stress check, not a proof.

## Results

Apple M4 Pro, Node 20.20.2, Chrome 159, on a clean copy of the branch.

| Check | Result |
|---|---|
| `npm test` | 321 of 321, three times in a row and once with 14 other processes keeping every core busy |
| Stored references of the three calibres | 12 of 12, files unchanged |
| `npm run validate` | 116 PASS, 1 NOT TESTED, report unchanged |
| `npm run validate:pages` | 60 of 60, twice |
| Screensaver on this code | 10 of 10 tests, builds |

## Limits

- The budgets were measured on one computer. A very different processor may need new ones.
- A slowdown below about twice the cost is not reported.
- The browser checks use Chrome only, with simulated phones.
- Left as they were on purpose: the [two differences of the NH35A](ENGINE_FOLLOW_UPS.md), the small 3-D area on phones held sideways, and unused code.
