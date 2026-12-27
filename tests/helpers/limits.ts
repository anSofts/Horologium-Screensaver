/**
 * Time limit of the tests that solve geometry, milliseconds. It only stops a test that hangs: it says nothing about speed.
 *
 * These tests take 0.3 to 2 s alone. In the whole suite they share the processor with the other files and with
 * whatever else the computer is doing, and have been seen to take 8 times as long: more than the 5 s that Vitest gives
 * by default. The time says how busy the computer is, not whether the code became slower: that is measured in
 * `tests/performance`, against a reference and with nothing else running in the suite. Light tests keep the default.
 */
export const HEAVY = 30_000;
