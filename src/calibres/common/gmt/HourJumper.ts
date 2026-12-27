/** Mechanism that lets the hour hand jump by whole hours on the wheel that drives it. */
export interface HourJumperSpec {
  /** Notches of the star in one turn of the hour hand; one notch is one hour. */
  readonly notches: number;
  /** Hours by which the corrector moves for one turn of the crown clockwise from outside; negative = backwards. */
  readonly hoursPerCrownTurn: number;
  /**
   * How the crown reaches the star. 'geared': through wheels that are always in mesh, so the jump drags corrector and crown
   * along. A number: through fingers, with this way in hours between leaving one flank of the star and meeting the other; at
   * least half a notch, or they would hold the star after a jump.
   */
  readonly link: 'geared' | number;
}

/**
 * Hour hand held on its driving wheel by a star and a jumper. The corrector pushes the star up the slope of the jumper; past
 * the top, half way between two notches, the spring throws it into the next one. A geared corrector goes with it; one with
 * fingers stays behind, and turned the other way it first crosses its play. Everything is counted in hours: the driving wheel, and with it the
 * minutes, the 24-hour hand and the train, never takes part.
 */
export class HourJumper {
  /** Notch in which the jumper lies: whole hours of the hand over its driving wheel. */
  notch = 0;
  /** Place of the corrector, hours. */
  private corrector = 0;
  /** Number of jumps made, one way or the other. */
  jumps = 0;

  constructor(readonly spec: HourJumperSpec) {
    if (spec.link !== 'geared' && spec.link < 0.5) throw new Error('A corrector with less than half a notch of play would hold the star between two notches');
  }

  /** Displacement of the hand on its wheel, hours: a whole number unless the corrector is lifting the jumper. */
  get shown(): number {
    return this.notch + this.lift;
  }
  /** Part of an hour by which the corrector has pushed the star out of its notch, -0.5..0.5. */
  get lift(): number {
    const forward = this.corrector - this.notch;
    if (forward > 0) return forward;
    const back = this.corrector + this.play - this.notch;
    return back < 0 ? back : 0;
  }
  private get play(): number {
    return this.spec.link === 'geared' ? 0 : this.spec.link;
  }
  /** Crown turns for a jump of one hour, once the corrector touches the star. */
  get crownTurnsPerHour(): number {
    return 1 / Math.abs(this.spec.hoursPerCrownTurn);
  }

  /** Turns the crown by `turns`, + = clockwise from outside. Returns the turns that the spring adds by dragging the crown along. */
  turn(turns: number): number {
    this.corrector += turns * this.spec.hoursPerCrownTurn;
    let dragged = 0;
    // More than one notch may pass in a single long frame.
    for (;;) {
      const { lift } = this;
      if (Math.abs(lift) < 0.5) return dragged;
      this.notch += Math.sign(lift);
      this.jumps++;
      // Half a notch up the slope by hand, the other half down by the spring. In one long turn the hand has already gone on.
      if (this.spec.link === 'geared' && Math.abs(this.lift) <= 0.5 && Math.sign(this.lift) !== Math.sign(lift)) {
        dragged += -this.lift / this.spec.hoursPerCrownTurn;
        this.corrector = this.notch;
      }
    }
  }

  /** The crown is let go: the jumper draws the star back into its notch, and the star pushes the corrector away. Returns the turns of the crown. */
  release(k = 1): number {
    const back = this.lift * k;
    this.corrector -= back;
    return -back / this.spec.hoursPerCrownTurn;
  }

  /** Puts the hand a whole number of hours ahead of its wheel, with the corrector in the middle of its play. */
  set(hours: number): void {
    this.notch = Math.round(hours);
    this.corrector = this.notch - this.play / 2;
    this.jumps = 0;
  }
}
