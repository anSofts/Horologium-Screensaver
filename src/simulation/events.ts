/**
 * Discrete events of a mechanism: a pawl that falls, a tooth that passes, a cam that lets a lever go. Between two of them
 * everything is a function of the quantity that drives the mechanism (the time of the hands, the turns of a wheel), so a
 * long way can be covered in one step; the events themselves are passed one by one, in the order in which the mechanism
 * meets them. A frame of a sixtieth of a second and one that spans several days give the same state.
 */
export interface EventSource {
  /** Place of the first event after `at`, going forward; Infinity when there is none. */
  next(at: number): number;
  /** The mechanism has come to the event at this place. */
  pass(at: number): void;
}

/** Sources driven by the same quantity. Events at the same place are passed in the order in which the sources are listed. */
export class EventTrain {
  constructor(private readonly sources: readonly EventSource[]) {}

  /** Passes every event in (from, to] and returns how many there were. Going backwards passes none. */
  run(from: number, to: number): number {
    let passed = 0;
    let at = from;
    for (;;) {
      let first: EventSource | null = null;
      let place = Infinity;
      for (const s of this.sources) {
        const p = s.next(at);
        if (p <= at) throw new Error('An event source does not go forward');
        if (p < place) [first, place] = [s, p];
      }
      if (!first || place > to) return passed;
      // Every source that has an event here is served before the mechanism goes on.
      for (const s of this.sources) {
        if (s.next(at) !== place) continue;
        s.pass(place);
        passed++;
      }
      at = place;
    }
  }
}
