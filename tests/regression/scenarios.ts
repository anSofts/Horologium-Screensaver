import type { CalibreEngine, PusherId } from '../../src/calibres/types';
import type { CrownPosition } from '../../src/simulation/MovementState';

type Wall = NonNullable<Parameters<CalibreEngine['update']>[1]>;
type Speed = CalibreEngine['clock']['speed'];

const DAY = 86400;
const FRAME = 1 / 60;
const SPEEDS: readonly Speed[] = [0.01, 0.1, 0.25, 0.5, 1, 2, 10, 60, 3600];
/** Frame lengths of an irregular page: the clamp of long frames and the null and negative ones are exercised too. */
const UNEVEN = [1 / 60, 1 / 144, 1 / 30, 0.05, 0, 0.4, 1 / 75, -0.01];

/** What a scenario can do. Every frame passes through here, so that the recorder sees all of them. */
export interface Stage {
  readonly engine: CalibreEngine;
  frame(dt: number, wall?: Wall): void;
  /** Records the whole state; `pose` also records the geometry of every part. */
  mark(name: string, pose?: boolean): void;
}

export interface Scenario {
  name: string;
  applies?: (engine: CalibreEngine) => boolean;
  /** Left out for a movement that is only wound by hand. */
  needsRotor?: true;
  play(stage: Stage): void;
}

const run = (s: Stage, frames: number, dt = FRAME): void => {
  for (let i = 0; i < frames; i++) s.frame(dt);
};

/** Plays frames until something happens; a refactoring that prevents it must not hang the test. */
const until = (s: Stage, what: string, done: () => boolean, dt = FRAME, limit = 5000): void => {
  for (let i = 0; !done(); i++) {
    if (i >= limit) throw new Error(`"${what}" was not reached in ${limit} frames`);
    s.frame(dt);
  }
};

/** Civil clock moved by hand: no real clock is ever read. */
class Civil {
  constructor(public seconds: number, public date: number, public weekday: number) {}
  forward(seconds: number): void {
    this.seconds += seconds;
    while (this.seconds >= DAY) {
      this.seconds -= DAY;
      this.date = (this.date % 31) + 1;
      this.weekday = (this.weekday + 1) % 7;
    }
  }
  read(offset = 0): Wall {
    return { seconds: this.seconds + offset, date: this.date, weekday: this.weekday };
  }
  run(s: Stage, frames: number, dt = FRAME): void {
    for (let i = 0; i < frames; i++) {
      this.forward(dt);
      s.frame(dt, this.read());
    }
  }
}

const press = (s: Stage, id: PusherId, frames = 60): void => {
  s.engine.chronograph!.press(id);
  run(s, frames);
};
/** Position that sets the hands: the last one. */
const outermost = (e: CalibreEngine): CrownPosition => (e.behaviour.crown.length - 1) as CrownPosition;
const hasChronograph = (e: CalibreEngine): boolean => e.chronograph !== undefined;
const hasRegulator = (e: CalibreEngine): boolean => e.regulator !== undefined;

/** Each scenario starts from reset() at speed 1, so that a difference is reported where it is born. */
export const SCENARIOS: readonly Scenario[] = [
  {
    name: 'running',
    play(s) {
      run(s, 7);
      s.mark('7 frames', true);
      for (let i = 0; i < 400; i++) s.frame(UNEVEN[i % UNEVEN.length]);
      s.mark('uneven frames');
    },
  },
  {
    name: 'speeds',
    play(s) {
      for (const speed of SPEEDS) {
        s.engine.clock.speed = speed;
        run(s, 37);
        s.mark(`x${speed}`);
      }
    },
  },
  {
    name: 'pause with rotor',
    needsRotor: true,
    play(s) {
      const { engine } = s;
      engine.rotor!.mode = 'demo';
      run(s, 100);
      engine.clock.running = false;
      run(s, 150);
      s.mark('demo, paused');
      engine.clock.running = true;
      run(s, 230);
      s.mark('demo, running');
      engine.rotor!.mode = 'inertial';
      engine.rotor!.gravityDirection = 0.4;
      run(s, 90);
      s.mark('inertial', true);
      engine.rotor!.gravityDirection = -Math.PI / 2;
    },
  },
  {
    name: 'phase steps',
    play(s) {
      run(s, 11);
      for (let i = 1; i <= 11; i++) {
        s.engine.stepPhase();
        s.frame(FRAME);
        // Two steps asked for at once.
        if (i === 7) s.engine.stepPhase();
        if (i === 4) s.mark('inside step 4');
        until(s, `step ${i}`, () => !s.engine.stepping, 0.1);
        if (i < 6 || i === 7) s.mark(`step ${i}`);
      }
      run(s, 20);
      s.mark('still paused', true);
      s.engine.clock.running = true;
      run(s, 20);
    },
  },
  {
    name: 'crown at 0',
    play(s) {
      s.engine.turnCrown(5);
      run(s, 60);
      s.mark('turned back');
      s.engine.turnCrown(-9);
      run(s, 31);
      s.mark('winding');
      run(s, 60);
      s.mark('wound');
    },
  },
  {
    name: 'crown at 1',
    play(s) {
      run(s, 13);
      s.engine.setCrown(1);
      run(s, 5);
      s.mark('levers moving', true);
      s.engine.turnCrown(-8.3);
      run(s, 90);
      s.mark('clockwise');
      s.engine.turnCrown(11.7);
      run(s, 120);
      s.mark('anticlockwise', true);
      s.engine.setCrown(0);
      run(s, 4);
      s.mark('pushed in');
      run(s, 60);
    },
  },
  {
    name: 'crown at 2',
    play(s) {
      s.engine.clock.speed = 10;
      run(s, 103);
      s.engine.clock.speed = 1;
      s.engine.setCrown(outermost(s.engine));
      run(s, 5);
      s.mark('levers moving', true);
      s.engine.turnCrown(-4.1);
      run(s, 80);
      s.mark('clockwise');
      s.engine.turnCrown(6.7);
      run(s, 100);
      s.engine.stepPhase();
      s.mark('anticlockwise', true);
      s.engine.setCrown(0);
      run(s, 3);
      s.mark('minutes aligning');
      run(s, 150);
      s.mark('minutes aligned');
      s.engine.setCrown(outermost(s.engine));
      s.engine.turnCrown(-1.9);
      run(s, 60);
      s.engine.setCrown(1);
      run(s, 90);
      s.mark('from 2 to 1');
    },
  },
  {
    name: 'setHandTime',
    play(s) {
      run(s, 100);
      for (const [label, time] of [['12:00:00', 43200], ['23:59:29', DAY - 31], ['23:59:59', DAY - 1], ['00:00:00', 0], ['00:00:31', 31], ['20:30:10', 73810]] as const) {
        s.engine.setHandTime(time);
        s.mark(`${label} at once`);
        run(s, 40);
      }
    },
  },
  {
    name: 'midnight',
    play(s) {
      s.engine.setHandTime(DAY - 120);
      s.engine.clock.speed = 60;
      run(s, 110);
      s.mark('just before', true);
      run(s, 20);
      s.mark('just after', true);
      s.engine.setHandTime(22 * 3600);
      s.engine.clock.speed = 3600;
      run(s, 90);
      s.mark('finger pushing');
      run(s, 24 * 60 * 2);
      s.mark('two days later');
    },
  },
  {
    name: 'back past midnight',
    play(s) {
      const { engine } = s;
      engine.setHandTime(DAY - 60);
      engine.clock.speed = 60;
      run(s, 150);
      s.mark('after midnight');
      engine.setHandTime(DAY - 1200);
      s.mark('set back');
      run(s, 1000);
      s.mark('before midnight again');
      run(s, 300);
      s.mark('after midnight again');
      engine.clock.speed = 1;
      engine.setCrown(outermost(engine));
      // The hands go back past midnight with the crown, in whichever direction this calibre needs, then forward.
      for (const [label, turn] of [['one way', 14], ['the other way', -28], ['back', 14]] as const) {
        engine.turnCrown(turn);
        until(s, 'crown turned', () => engine.pendingCrown === 0);
        s.mark(`crown ${label}`);
      }
      engine.setCrown(0);
      engine.clock.speed = 60;
      run(s, 200);
    },
  },
  {
    name: 'civil clock',
    play(s) {
      const civil = new Civil(15 * 3600 + 20 * 60 + 7.3, 17, 3);
      civil.run(s, 1);
      s.mark('first frame');
      civil.run(s, 200);
      s.mark('following', true);
      s.frame(FRAME, civil.read(-0.03));
      s.mark('0.03 s behind');
      s.frame(FRAME, civil.read(-0.4));
      s.mark('0.4 s behind');
      civil.run(s, 30);
      s.engine.clock.running = false;
      civil.run(s, 30);
      s.engine.clock.running = true;
      s.engine.clock.speed = 10;
      civil.run(s, 30);
      s.mark('not following');
      s.engine.clock.speed = 1;
      s.engine.setCrown(outermost(s.engine));
      civil.run(s, 90);
      s.engine.turnCrown(-2);
      civil.run(s, 60);
      s.engine.setCrown(0);
      civil.run(s, 1);
      s.mark('crown pushed in');
      civil.run(s, 30);
    },
  },
  {
    name: 'suspended page',
    play(s) {
      const civil = new Civil(9 * 3600 + 41.25, 30, 5);
      civil.run(s, 20);
      for (const [label, gap] of [['1.5 s', 1.5], ['90 s', 90], ['7 minutes', 420], ['5 hours', 18000], ['11 hours, past midnight', 39600]] as const) {
        civil.forward(gap);
        civil.run(s, 1);
        s.mark(label);
        civil.run(s, 15);
      }
      // From the 31st to the 1st and from Sunday to Monday, frame by frame.
      civil.forward(DAY - 1 - civil.seconds);
      civil.run(s, 30);
      s.mark('last second of the 31st');
      civil.run(s, 60);
      s.mark('the 1st', true);
      civil.date = 12;
      civil.run(s, 1);
      civil.forward(600);
      civil.date = 20;
      civil.run(s, 1);
      s.mark('other date');
    },
  },
  {
    // An action of the user interrupts the following: the next large gap is set, not run.
    name: 'civil clock interrupted',
    play(s) {
      const civil = new Civil(16 * 3600 + 12.5, 8, 4);
      civil.run(s, 20);
      s.engine.setHandTime(13 * 3600);
      civil.run(s, 1);
      s.mark('hands set back');
      civil.run(s, 20);
      s.engine.setHandTime(19 * 3600);
      civil.run(s, 1);
      s.mark('hands set ahead');
      civil.run(s, 20);
      s.engine.setCrown(1);
      civil.forward(700);
      civil.run(s, 1);
      s.mark('crown pulled during a pause of the page');
      civil.run(s, 20);
      s.engine.stepPhase();
      civil.run(s, 5);
      s.engine.clock.running = true;
      civil.forward(500);
      civil.run(s, 60);
    },
  },
  {
    name: 'rotor by hand',
    needsRotor: true,
    play(s) {
      const { engine } = s;
      engine.rotor!.mode = 'manual';
      for (const [label, step] of [['anticlockwise', 0.11], ['clockwise', -0.13]] as const) {
        for (let i = 0; i < 80; i++) {
          engine.rotor!.drag(step);
          s.frame(FRAME);
        }
        s.mark(label);
      }
      engine.clock.running = false;
      for (let i = 0; i < 25; i++) {
        engine.rotor!.drag(0.07);
        s.frame(FRAME);
      }
      s.mark('while paused', true);
    },
  },
  {
    name: 'winding to slip',
    play(s) {
      const { engine } = s;
      engine.turnCrown(-2000);
      until(s, 'full', () => engine.state.slipping || engine.crownStopped, 0.05);
      s.mark('slipping');
      run(s, 20);
      engine.setCrown(1);
      engine.setCrown(0);
      run(s, 60);
      s.mark('full', true);
    },
  },
  {
    name: 'reserve',
    play(s) {
      const { engine } = s;
      engine.clock.speed = 3600;
      until(s, 'low reserve', () => engine.energy.energy < 0.1, 0.1);
      s.mark('low');
      until(s, 'stop', () => engine.energy.energy <= 0, 0.01);
      s.mark('stopped', true);
      run(s, 10);
      engine.clock.speed = 1;
      engine.stepPhase();
      new Civil(40000, 9, 2).run(s, 10);
      s.mark('dead with a civil clock');
      engine.turnCrown(-13);
      run(s, 120);
      s.mark('wound again');
      engine.clock.speed = 60;
      run(s, 60);
    },
  },
  {
    name: 'reset',
    play(s) {
      const { engine } = s;
      if (engine.rotor) engine.rotor.mode = 'demo';
      engine.chronograph?.press('startStop');
      engine.regulator?.set(40);
      engine.setHandTime(DAY - 60);
      engine.clock.speed = 60;
      run(s, 200);
      engine.setCrown(1);
      engine.turnCrown(-9);
      run(s, 50);
      engine.setCrown(outermost(engine));
      engine.turnCrown(30);
      run(s, 20);
      s.mark('everything moved', true);
      engine.reset();
      s.mark('at once', true);
      engine.clock.speed = 1;
      run(s, 60);
    },
  },
  {
    name: 'chronograph',
    applies: hasChronograph,
    play(s) {
      const { engine } = s;
      const chrono = engine.chronograph!;
      run(s, 23);
      for (const [label, frames] of [['start, pusher going down', 4], ['start, cam turned', 5], ['running', 60]] as const) {
        if (label.startsWith('start, pusher')) chrono.press('startStop');
        run(s, frames);
        s.mark(label, true);
      }
      engine.clock.speed = 10;
      run(s, 353);
      s.mark('minute counter stepping');
      engine.clock.speed = 1;
      press(s, 'reset', 8);
      s.mark('reset refused', true);
      run(s, 120);
      chrono.press('startStop');
      run(s, 6);
      s.mark('stopping', true);
      run(s, 60);
      s.mark('stopped', true);
      chrono.press('reset');
      run(s, 6);
      s.mark('hammers falling', true);
      run(s, 60);
      s.mark('reset');
    },
  },
  {
    name: 'chronograph, long and slow',
    applies: hasChronograph,
    play(s) {
      const { engine } = s;
      const chrono = engine.chronograph!;
      press(s, 'startStop');
      engine.clock.speed = 3600;
      run(s, 97);
      engine.clock.speed = 1;
      run(s, 30);
      s.mark('after hours');
      // Setting the hands and pulling the crown do not reach the counters in the same way.
      engine.setHandTime(50000);
      engine.setCrown(outermost(engine));
      engine.turnCrown(-3);
      run(s, 60);
      s.mark('crown at 2');
      engine.setCrown(0);
      const civil = new Civil(30000.5, 4, 1);
      civil.run(s, 30);
      civil.forward(1234);
      civil.run(s, 5);
      s.mark('civil clock after a pause of the page');
      // One push waits for the other.
      chrono.press('startStop');
      run(s, 3);
      chrono.press('reset');
      run(s, 90);
      s.mark('stop and reset queued');
      chrono.leverSpeed = 0.05;
      for (const [label, id] of [['slow start', 'startStop'], ['slow stop', 'startStop'], ['slow reset', 'reset']] as const) {
        chrono.press(id);
        run(s, 130);
        s.mark(label, true);
        until(s, `${label} finished`, () => !chrono.moving);
      }
      chrono.leverSpeed = 1;
    },
  },
  {
    name: 'regulator',
    applies: hasRegulator,
    play(s) {
      const { engine } = s;
      const regulator = engine.regulator!;
      for (const turn of [regulator.maxTurnDeg / 3, -regulator.maxTurnDeg * 2, 7.5]) {
        regulator.set(turn);
        s.mark(`screw to ${turn.toFixed(1)}`, true);
        engine.clock.speed = 3600;
        run(s, 300);
        engine.clock.speed = 1;
        run(s, 30);
        s.mark(`run with ${turn.toFixed(1)}`);
      }
      const civil = new Civil(20000, 3, 0);
      civil.run(s, 40);
      civil.forward(3000);
      civil.run(s, 2);
      s.mark('civil clock');
      engine.stepPhase();
      until(s, 'step', () => !engine.stepping, 0.1);
      s.mark('phase step');
    },
  },
];
