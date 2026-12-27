import type { CalibreEngine } from '../../src/calibres/types';
import { DOCUMENTED, ESCAPEMENT } from '../../src/calibres/eta2824/data/layout';
import { Eta2824Engine } from '../../src/calibres/eta2824/simulation/Eta2824Engine';
import { Eta7750Engine } from '../../src/calibres/eta7750/simulation/Eta7750Engine';
import { escapeWheelPlan } from '../../src/geometry/GearFactory';
import { intersection, polygon, type Region } from '../../src/geometry/PlanGeometry';
import type { EscapementStateMachine } from '../../src/simulation/EscapementStateMachine';
import { KinematicEngine } from '../../src/calibres/nh35a/simulation/KinematicEngine';
import type { CrownPosition } from '../../src/simulation/MovementState';
import { record, notTested, tables } from './record';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const E = 'ETA 2824-2';
const EXACT = ['Rounding of double precision numbers', 'Arrotondamento dei numeri in doppia precisione'] as const;
const COUNT = ['A count: one unit of error is a fault', 'È un conteggio: un’unità di errore è un difetto'] as const;
const run = (e: { update(dt: number): void }, seconds: number, dt = 1 / 60): void => { for (let i = 0; i < Math.round(seconds / dt); i++) e.update(dt); };

/** 2.3: vibrations counted on the balance, in simulated time. */
export function frequency(): void {
  const part = ['Balance', 'Bilanciere'] as const;
  const makers = [[E, 'E', () => new Eta2824Engine(), 8], ['ETA 7750', 'V', () => new Eta7750Engine(), 8], ['TMI NH35A', 'N', () => new KinematicEngine(), 6]] as const;
  for (const [calibre, code, make, beats] of makers) {
    for (const [seconds, step] of [[1, 1 / 997], [60, 1 / 211], [3600, 1 / 101]] as const) {
      const e = make();
      e.energy.energy = 1;
      // Start on a turning point, away from the crossings.
      e.advance(0.5 / beats);
      let [count, sign, wrong, beat] = [0, Math.sign(e.state.balance), 0, e.state.beat];
      const n = Math.round(seconds / step);
      for (let i = 0; i < n; i++) {
        e.advance(seconds / n);
        const now = Math.sign(e.state.balance);
        if (now !== 0 && now !== sign) {
          count++;
          sign = now;
        }
        const d = e.state.beat - beat;
        if (d !== 0 && d !== 1) wrong++;
        beat = e.state.beat;
      }
      record({ id: `FRQ-${code}${seconds}`, calibre, component: part, unit: '1', expected: beats * seconds, tolerance: 0, method: [`Crossings of the dead point in ${seconds} s of simulated time, no rendering`, `Passaggi dal punto morto in ${seconds} s di tempo simulato, senza rendering`], why: COUNT }, count);
      if (seconds === 3600) record({ id: `FRQ-${code}M`, calibre, component: part, unit: '1', expected: 0, tolerance: 0, method: ['Vibrations missing or repeated in one hour', 'Alternanze mancanti o duplicate in un’ora'], why: COUNT }, wrong);
      if (seconds === 3600) record({ id: `FRQ-${code}T`, calibre, component: part, unit: 's', expected: 0, tolerance: 1e-6, side: 'max', method: ['Error of the escapement time after one hour of small steps', 'Errore del tempo di scappamento dopo un’ora a piccoli passi'], why: ['Sum of 363,600 roundings', 'Somma di 363.600 arrotondamenti'] }, Math.abs(e.time - 0.5 / beats - 3600));
    }
  }
  // Length of an oscillation, from three crossings found by bisection.
  const { escapement } = new Eta2824Engine();
  const cross = (a: number, b: number): number => {
    const s = Math.sign(escapement.sample(a).balance);
    for (let i = 0; i < 60; i++) {
      const m = (a + b) / 2;
      if (Math.sign(escapement.sample(m).balance) === s) a = m;
      else b = m;
    }
    return (a + b) / 2;
  };
  const [t0, t1, t2] = [cross(0.96, 1.05), cross(1.08, 1.17), cross(1.2, 1.3)];
  record({ id: 'FRQ-P', calibre: E, component: part, unit: 'ms', expected: 250, tolerance: 1e-6, method: ['Period between crossings in the same direction', 'Periodo fra passaggi nello stesso verso'], why: EXACT }, (t2 - t0) * 1000);
  record({ id: 'FRQ-H', calibre: E, component: part, unit: 'ms', expected: 125, tolerance: 1e-6, method: ['Half oscillation between two crossings', 'Semioscillazione fra due passaggi'], why: EXACT }, (t1 - t0) * 1000);
}

const area = (r: Region): number => r.reduce((s, poly) => s + poly.reduce((t, ring, k) => {
  let a = 0;
  for (let i = 0; i + 1 < ring.length; i++) a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  return t + (k ? -1 : 1) * Math.abs(a / 2);
}, 0), 0);

/** 2.5: phases of the lever escapement. */
export function escapement(): void {
  const machines: readonly (readonly [string, string, EscapementStateMachine, number])[] = [[E, 'E', new Eta2824Engine().escapement, 20], ['ETA 7750', 'V', new Eta7750Engine().escapement, 20], ['TMI NH35A', 'N', new KinematicEngine().escapement, 15]];
  const ORDER = ['lockEntry', 'unlockEntry', 'impulseEntry', 'dropEntry', 'lockExit', 'unlockExit', 'impulseExit', 'dropExit'];
  for (const [calibre, code, m, teeth] of machines) {
    const T = 2 / m.beatsPerSecond;
    const n = 40000;
    const s = m.sample(T / 4);
    let [phase, wheel, balance, fork, wrong, creep, against, back, run, settle] = [s.phase as string, s.wheel, s.balance, s.fork, 0, 0, 0, 0, 0, 0];
    const banked = (f: number): boolean => Math.abs(f) > m.geometry.psiMax - 1e-9;
    const seen = new Set<string>([phase]);
    for (let i = 1; i <= n; i++) {
      const q = m.sample(T / 4 + (i * T * 2) / n);
      if (q.phase !== phase && ORDER[(ORDER.indexOf(phase) + 1) % 8] !== q.phase) wrong++;
      if (q.phase === phase && phase.startsWith('lock')) {
        // The lever first runs to its banking, drawn by the wheel; then everything stands still.
        if (banked(q.fork) && banked(fork)) creep = Math.max(creep, Math.abs(q.wheel - wheel));
        else run += q.wheel - wheel;
        settle = Math.max(settle, run);
      } else run = 0;
      // While it gives the impulse the fork must turn against the balance, as two meshing levers do, and never stop or return.
      if (q.phase === phase && phase.startsWith('impulse') && Math.sign(q.fork - fork) === Math.sign(q.balance - balance)) against++;
      back = Math.min(back, q.wheel - wheel);
      [phase, wheel, balance, fork] = [q.phase, q.wheel, q.balance, q.fork];
      seen.add(phase);
    }
    const lever = ['Lever escapement', 'Scappamento ad ancora'] as const;
    const base = { calibre, component: lever } as const;
    const two = ['two oscillations, 40,000 states', 'due oscillazioni, 40.000 stati'] as const;
    record({ ...base, id: `ESC-${code}1`, unit: '1', expected: 0, tolerance: 0, method: [`Phases out of the order lock, unlock, impulse, drop, on alternate stones; ${two[0]}`, `Fasi fuori dall’ordine arresto, liberazione, impulso, caduta, a levate alterne; ${two[1]}`], why: COUNT }, wrong + (8 - seen.size));
    record({ ...base, id: `ESC-${code}2`, unit: 'rad', expected: 0, tolerance: 1e-9, side: 'max', method: [`Movement of the wheel while the lever rests on its banking; ${two[0]}`, `Moto della ruota mentre l’ancora appoggia al pilastrino; ${two[1]}`], why: EXACT }, creep);
    record({ ...base, id: `ESC-${code}8`, unit: '°', expected: 0.25, tolerance: 0, side: 'max', method: [`Advance of the wheel between lock and banking (draw); ${two[0]}`, `Avanzamento della ruota fra arresto e pilastrino (tiraggio); ${two[1]}`], why: ['It is the same recoil that unlocking takes back', 'È lo stesso rinculo che la liberazione riprende'], limit: ['Lock and draw angles are estimated', 'Gli angoli di riposo e tiraggio sono stimati'] }, settle / DEG);
    record({ ...base, id: `ESC-${code}3`, unit: '1', expected: 0, tolerance: 0, method: [`States of impulse in which fork and balance do not turn in opposite directions; ${two[0]}`, `Stati di impulso in cui ancora e bilanciere non girano in versi opposti; ${two[1]}`], why: COUNT, limit: ['Forces are not computed', 'Le forze non sono calcolate'] }, against);
    record({ ...base, id: `ESC-${code}4`, unit: '°', expected: 180 / teeth, tolerance: 1e-9, method: ['Advance of the wheel for each vibration, over one turn of the wheel', 'Avanzamento della ruota per alternanza, su un giro di ruota'], why: EXACT }, (m.sample(T / 4 + teeth * T).wheel - m.sample(T / 4).wheel) / DEG / (2 * teeth));
    record({ ...base, id: `ESC-${code}5`, unit: '°', expected: 0.25, tolerance: 0, side: 'max', method: [`Recoil of the wheel at unlocking in one step; ${two[0]}`, `Rinculo della ruota alla liberazione in un passo; ${two[1]}`], why: ['Draw makes the wheel turn back by a fraction of a degree; more would be a jump', 'Il tiraggio fa arretrare la ruota di una frazione di grado; di più sarebbe un salto'] }, -back / DEG);
  }
  const m = machines[0][2];
  const g = m.geometry;
  const plan = escapeWheelPlan(ESCAPEMENT.teeth, g.R, { radius: g.heelRadius, angle: g.heelAngle })[0][0].map(([x, y]) => [x, y] as const);
  const turn = (p: readonly (readonly [number, number])[], a: number, dx = 0): Region => polygon(p.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a) + dx, x * Math.sin(a) + y * Math.cos(a)] as const));
  let worst = 0;
  for (let i = 0; i < 360; i++) {
    const s = m.sample(0.05 + (i / 360) * 0.25);
    const wheel = turn(plan, s.wheel + m.restOffset - g.lineAngle);
    for (const stone of [g.entry, g.exit]) worst = Math.max(worst, area(intersection(wheel, turn(g.seat(stone).outline, s.fork, g.d))));
  }
  record({ id: 'ESC-E6', calibre: E, component: ['Escape wheel and pallet stones', 'Ruota di scappamento e levate'], unit: 'mm²', expected: 0, tolerance: 0.004, side: 'max', method: ['Largest shared area, 360 states of one oscillation', 'Massima area in comune, 360 stati di un’oscillazione'], why: ['A film of 0.01 mm along a contact of 0.4 mm', 'Un velo di 0,01 mm lungo un contatto di 0,4 mm'] }, worst);
  // The escapement keeps its order when the rate changes: vibrations and wheel stay tied.
  let slip = 0;
  for (const t of [-90, 90]) {
    const e = new Eta2824Engine();
    e.regulator.set(t);
    for (let i = 0; i < 5000; i++) {
      e.advance(0.013);
      slip = Math.max(slip, Math.abs(e.state.angles.escape / m.beatAngle - e.state.beat));
    }
  }
  record({ id: 'ESC-E7', calibre: E, component: ['Escapement and regulator', 'Scappamento e regolatore'], unit: '1', expected: 1, tolerance: 0.05, side: 'max', method: ['Largest difference between vibrations and half teeth of the wheel, screw at -90 and +90°', 'Massima differenza fra alternanze e mezzi denti della ruota, vite a -90 e +90°'], why: ['Within a vibration the wheel is at most one half tooth ahead or behind; the recoil adds a few hundredths', 'Dentro un’alternanza la ruota è al più mezzo dente avanti o indietro; il rinculo aggiunge pochi centesimi'] }, slip);
}

/** 2.6: ratios from the tooth counts, measured on the angles of the running engine. */
export function train(): void {
  const e = new Eta2824Engine();
  e.energy.energy = 1;
  const rows: (string | number)[][] = [];
  const read = (): Record<string, number> => ({ ...e.state.angles });
  const a = read();
  e.advance(20000);
  e.turnRotor(300);
  const b = read();
  let [worst, direction] = [0, 0];
  for (const m of e.graph.meshes) {
    const [p, q] = [e.graph.gear(m.a), e.graph.gear(m.b)];
    // The crown wheel acts on the ratchet as a wheel of 52: ratio of the acting pitches.
    const theory = (m.type === 'external' ? -1 : 1) * (p.teeth / q.teeth);
    const measured = (b[q.arbor] - a[q.arbor]) / (b[p.arbor] - a[p.arbor]);
    const error = Math.abs(measured / theory - 1);
    worst = Math.max(worst, error);
    if (Math.sign(measured) !== Math.sign(theory)) direction++;
    rows.push([p.id, q.id, `${p.teeth}/${q.teeth}`, theory.toFixed(8), measured.toFixed(8), m.type === 'external' ? 'opposite' : 'contrate', error.toExponential(1)]);
  }
  const part = ['Every mesh', 'Tutti gli ingranamenti'] as const;
  record({ id: 'TRN-1', calibre: E, component: part, unit: '1', expected: 0, tolerance: 1e-9, side: 'max', method: ['Largest relative error of the ratio, after 20,000 s and 300 rad of the rotor', 'Massimo errore relativo del rapporto, dopo 20.000 s e 300 rad del rotore'], why: EXACT }, worst);
  record({ id: 'TRN-2', calibre: E, component: part, unit: '1', expected: 0, tolerance: 0, method: ['Meshes that turn in the wrong direction', 'Ingranamenti che girano nel verso sbagliato'], why: COUNT }, direction);
  tables.push({ id: 'TRN', title: ['Meshes of the 2824-2', 'Ingranamenti del 2824-2'], head: [['Driver', 'Conduttrice'], ['Driven', 'Condotta'], ['Teeth', 'Denti'], ['Theoretical ratio', 'Rapporto teorico'], ['Measured ratio', 'Rapporto misurato'], ['Direction', 'Verso'], ['Relative error', 'Errore relativo']], rows });

  const hands = (make: () => CalibreEngine & { advance(s: number): void }, calibre: string, code: string, arbors: readonly (readonly [string, readonly [string, string], number])[], stepDeg: number): void => {
    for (const [arbor, name, period] of arbors) {
      const w = make();
      w.energy.energy = 1;
      const from = w.state.angles[arbor];
      for (let i = 0; i < 60; i++) w.advance(period / 60);
      record({ id: `TRN-${code}${period}`, calibre, component: name, unit: '°', expected: -360, tolerance: 1e-6, method: [`Rotation in ${period} s, + = anticlockwise from the dial`, `Rotazione in ${period} s, + = antiorario dal quadrante`], why: EXACT }, (w.state.angles[arbor] - from) / DEG);
    }
    const w = make();
    const [arbor] = arbors[0];
    const from = w.state.angles[arbor];
    w.advance(100);
    const beats = 100 * w.escapement.beatsPerSecond;
    record({ id: `TRN-${code}B`, calibre, component: arbors[0][1], unit: '°', expected: stepDeg, tolerance: 1e-9, method: ['Mean advance for each vibration', 'Avanzamento medio per alternanza'], why: EXACT }, (from - w.state.angles[arbor]) / DEG / beats);
  };
  const names = [['Seconds hand', 'Lancetta dei secondi'], ['Minute hand', 'Lancetta dei minuti'], ['Hour hand', 'Lancetta delle ore']] as const;
  const arbors = (s: string, m: string, h: string) => [[s, names[0], 60], [m, names[1], 3600], [h, names[2], 43200]] as const;
  hands(() => new Eta2824Engine(), E, 'E', arbors('seconds', 'cannon', 'hour'), 0.75);
  hands(() => new Eta7750Engine(), 'ETA 7750', 'V', arbors('seconds', 'cannon', 'hour'), 0.75);
  hands(() => new KinematicEngine() as unknown as CalibreEngine & { advance(s: number): void }, 'TMI NH35A', 'N', arbors('fourth', 'cannon', 'hour'), 1);

  // Two days with the spring kept wound by the rotor.
  const long = new Eta2824Engine();
  const start = long.state.handTime;
  const dates: number[] = [];
  let lost = 0;
  for (let i = 0; i < 48 * 3600; i++) {
    long.advance(1);
    if (i % 60 === 0) long.turnRotor(TAU * 1.2);
    if (dates[dates.length - 1] !== long.calendar.date) dates.push(long.calendar.date);
    if (!long.state.running) lost++;
  }
  record({ id: 'TRN-48', calibre: E, component: ['Hands', 'Lancette'], unit: 's', expected: 0, tolerance: 0.001, side: 'max', method: ['Error of the time shown after 48 h in steps of 1 s, wound by the rotor', 'Errore dell’ora dopo 48 h a passi di 1 s, con carica del rotore'], why: ['Less than one hundredth of a vibration', 'Meno di un centesimo di alternanza'] }, Math.abs(long.state.handTime - start - 48 * 3600) + lost);
  record({ id: 'TRN-49', calibre: E, component: ['Date', 'Data'], unit: '1', expected: 3, tolerance: 0, method: ['Dates shown in those 48 h, starting at 10:08 on the 1st: 1, 2, 3', 'Date mostrate in quelle 48 h, dalle 10:08 del giorno 1: 1, 2, 3'], why: COUNT }, dates.join() === '1,2,3' ? dates.length : -1);
}

/** 2.7: winding, reserve, slip. */
export function energy(): void {
  const base = { calibre: E } as const;
  const barrel = ['Mainspring', 'Molla motrice'] as const;
  const e = new Eta2824Engine();
  const gain = (f: () => void): number => { e.energy.turns = 2; const t = e.energy.turns; f(); return e.energy.turns - t; };
  const per = 1 / (((63 / 9) * (61 / 9) * (47 / 11)) / (38 / 30));
  record({ ...base, id: 'ENE-1', component: ['Crown', 'Corona'], unit: 'turns', expected: 28 / 63, tolerance: 1e-9, method: ['Turns gained by the spring for one clockwise turn of the crown', 'Giri guadagnati dalla molla per un giro orario di corona'], why: EXACT }, gain(() => e.applyCrown(-TAU)));
  record({ ...base, id: 'ENE-2', component: ['Crown', 'Corona'], unit: 'turns', expected: 0, tolerance: 0, method: ['The same, anticlockwise', 'Lo stesso, in senso antiorario'], why: ['The ratchet teeth slip', 'I denti a sega slittano'] }, gain(() => e.applyCrown(TAU)));
  for (const [id, s, name] of [['ENE-3', 1, ['anticlockwise from the dial', 'antiorario dal quadrante']], ['ENE-4', -1, ['clockwise from the dial', 'orario dal quadrante']]] as const) {
    record({ ...base, id, component: ['Rotor and reversing wheels', 'Rotore e invertitrici'], unit: 'turns', expected: per, tolerance: 1e-12, method: [`Turns gained for one turn of the rotor, ${name[0]}`, `Giri guadagnati per un giro del rotore, ${name[1]}`], why: EXACT, limit: ['Some tooth counts of the module may be one off', 'Alcuni denti del modulo possono sbagliare di uno'] }, gain(() => e.turnRotor(s * TAU)));
  }
  e.energy.turns = 0;
  let over = 0;
  e.energy.slipTurns = 0;
  for (let i = 0; i < 1500; i++) {
    e.turnRotor(TAU);
    over = Math.max(over, e.energy.turns - e.energy.fullTurns);
  }
  record({ ...base, id: 'ENE-5', component: barrel, unit: 'turns', expected: 0, tolerance: 0, side: 'max', method: ['Excess over the capacity while winding with 1,500 turns of the rotor from empty', 'Eccesso sulla capacità caricando con 1.500 giri di rotore da scarica'], why: ['The bridle must slip', 'La brida deve slittare'], limit: ['Slip has no torque in the model', 'Lo slittamento non ha coppia nel modello'] }, over);
  record({ ...base, id: 'ENE-6', component: ['Slipping bridle', 'Brida slittante'], unit: 'turns', expected: 1500 * per, tolerance: 1e-9, method: ['Stored turns plus slipped turns, against the turns supplied', 'Giri accumulati più giri slittati, rispetto ai giri forniti'], why: ['Nothing is created or lost', 'Nulla si crea o si perde'] }, e.energy.turns + e.energy.slipTurns);
  e.reset();
  e.energy.energy = 1;
  let [ran, low] = [0, 0];
  for (let i = 0; i < 50 * 3600; i += 10) {
    const t = e.time;
    e.advance(10);
    ran += e.time - t;
    low = Math.min(low, e.energy.energy);
  }
  record({ ...base, id: 'ENE-7', component: barrel, unit: 'h', expected: DOCUMENTED.powerReserveHours, tolerance: 1e-3, method: ['Running time from full wind to the stop', 'Marcia dalla carica completa all’arresto'], why: ['The balance stops at its dead point, within one vibration', 'Il bilanciere si ferma al punto morto, entro un’alternanza'], limit: ['42 h is ETA’s typical value given to the model, not a result of the spring', '42 h è il valore tipico di ETA dato al modello, non un risultato della molla'] }, ran / 3600);
  record({ ...base, id: 'ENE-8', component: barrel, unit: '1', expected: 0, tolerance: 0, side: 'min', method: ['Lowest reserve in 50 h', 'Riserva minima in 50 h'], why: ['It cannot be negative', 'Non può essere negativa'] }, low);
  const seconds = e.state.angles.seconds;
  run(e, 2);
  record({ ...base, id: 'ENE-9', component: ['Going train', 'Ruotismo'], unit: 'rad', expected: 0, tolerance: 0, method: ['Movement of the seconds hand in 2 s with the spring down', 'Moto della lancetta dei secondi in 2 s a molla scarica'], why: ['No energy, no motion', 'Senza energia, nessun moto'] }, e.state.angles.seconds - seconds);
  e.applyCrown(-TAU);
  const t = e.time;
  run(e, 2);
  record({ ...base, id: 'ENE-10', component: ['Going train', 'Ruotismo'], unit: 's', expected: 2, tolerance: 1e-6, method: ['Running time in 2 s after one turn of the crown', 'Marcia in 2 s dopo un giro di corona'], why: EXACT, limit: ['The real balance needs a push to start; the model starts by itself', 'Il bilanciere reale può richiedere una spinta; il modello riparte da solo'] }, e.time - t);
  const [still, off] = [new Eta2824Engine(), new Eta2824Engine()];
  still.rotor.mode = 'inertial';
  still.rotor.settle();
  run(still, 60);
  run(off, 60);
  record({ ...base, id: 'ENE-11', component: ['Rotor at rest', 'Rotore in quiete'], unit: 'turns', expected: 0, tolerance: 0, method: ['Reserve gained in 60 s by a rotor hanging still', 'Riserva guadagnata in 60 s da un rotore fermo in equilibrio'], why: ['A rotor that does not move winds nothing', 'Un rotore che non si muove non carica'] }, still.energy.turns - off.energy.turns);
}

/** 2.8: crown, stop lever and date. */
export function functions(): void {
  const base = { calibre: E } as const;
  const stem = ['Winding stem', 'Albero di carica'] as const;
  const crown = (e: Eta2824Engine, p: CrownPosition): void => { e.setCrown(p); run(e, 2); };
  for (const [p, travel] of [[0, 0], [1, 0.3], [2, 0.8]] as const) {
    const e = new Eta2824Engine();
    crown(e, p);
    record({ ...base, id: `FUN-S${p}`, component: stem, unit: 'mm', expected: travel, tolerance: 1e-4, method: [`Travel in position ${p + 1}, ETA drawing Z0286796`, `Corsa nella posizione ${p + 1}, disegno ETA Z0286796`], why: ['The eased motion is complete to one part in ten thousand', 'Il movimento smorzato è completo a una parte su diecimila'] }, e.state.stemShift);
    const t = e.time;
    run(e, 3);
    record({ ...base, id: `FUN-R${p}`, component: ['Stop lever and balance', 'Leva stop e bilanciere'], unit: 's', expected: p === 2 ? 0 : 3, tolerance: 1e-6, method: [`Running time in 3 s with the crown in position ${p + 1}`, `Marcia in 3 s con la corona in posizione ${p + 1}`], why: EXACT }, e.time - t);
  }
  const e = new Eta2824Engine();
  crown(e, 2);
  const hand = e.state.handTime;
  const seconds = e.state.angles.seconds;
  e.applyCrown(TAU);
  record({ ...base, id: 'FUN-1', component: ['Hands', 'Lancette'], unit: 's', expected: 2700, tolerance: 1e-6, method: ['Time added by one anticlockwise turn of the crown in position 3', 'Tempo aggiunto da un giro antiorario di corona in posizione 3'], why: EXACT, limit: ['Teeth of the sliding pinion are estimated', 'I denti del pignone scorrevole sono stimati'] }, e.state.handTime - hand);
  record({ ...base, id: 'FUN-2', component: ['Going train', 'Ruotismo'], unit: 'rad', expected: 0, tolerance: 0, method: ['Movement of the train while the hands are set', 'Moto del ruotismo durante la messa all’ora'], why: ['The friction of the cannon pinion slips', 'La frizione della calzante slitta'] }, e.state.angles.seconds - seconds);
  crown(e, 0);
  const t = e.time;
  run(e, 3);
  record({ ...base, id: 'FUN-3', component: ['Balance', 'Bilanciere'], unit: 's', expected: 3, tolerance: 1e-6, method: ['Running time in 3 s after pushing the crown in', 'Marcia in 3 s dopo aver premuto la corona'], why: EXACT }, e.time - t);
  const d = new Eta2824Engine();
  crown(d, 1);
  d.applyCrown(-TAU * 4);
  record({ ...base, id: 'FUN-4', component: ['Date corrector', 'Correttore della data'], unit: 'dates', expected: 5, tolerance: 0, method: ['Dates advanced by 4 clockwise turns: 4 × 12/19 × 2 fingers = 5.05', 'Date avanzate da 4 giri orari: 4 × 12/19 × 2 dita = 5,05'], why: COUNT, limit: ['Two fingers are an estimate', 'Le due dita sono una stima'] }, d.calendar.date - 1);
  d.applyCrown(TAU * 4);
  record({ ...base, id: 'FUN-5', component: ['Date corrector', 'Correttore della data'], unit: 'dates', expected: 5, tolerance: 0, method: ['The same after 4 anticlockwise turns', 'Lo stesso dopo 4 giri antiorari'], why: ['The fingers slip and the ring stays', 'Le dita scivolano e il disco resta fermo'] }, d.calendar.date - 1);
  const m = new Eta2824Engine();
  m.setHandTime(12 * 3600);
  m.calendar.reset(30, m.state.handTime);
  m.advance(12 * 3600 - 5);
  const before = m.calendar.date;
  m.advance(10);
  record({ ...base, id: 'FUN-6', component: ['Date', 'Data'], unit: '1', expected: 1, tolerance: 0, method: ['Date 5 s after midnight of the 31st; it showed 31 five seconds before', 'Data 5 s dopo la mezzanotte del 31; cinque secondi prima mostrava 31'], why: COUNT }, before === 31 ? m.calendar.date : -1);
  let wrong = 0;
  for (let h = 0; h < 24; h += 0.25) {
    m.setHandTime(h * 3600);
    if (m.quickSetForbidden() !== (h >= 22 || h < 2)) wrong++;
  }
  record({ ...base, id: 'FUN-7', component: ['Quick correction', 'Correzione rapida'], unit: '1', expected: 0, tolerance: 0, method: ['Quarters of an hour in which the warning differs from 22:00-02:00', 'Quarti d’ora in cui l’avviso differisce da 22:00-02:00'], why: COUNT, limit: ['Interval from an owner’s manual; the simulator warns, it does not block', 'Intervallo da un manuale d’uso; il simulatore avvisa, non blocca'] }, wrong);
}

/** 2.9: the same commands at different frame rates. */
export function frames(): void {
  const makers = [[E, 'E', () => new Eta2824Engine() as CalibreEngine], ['ETA 7750', 'V', () => new Eta7750Engine() as CalibreEngine], ['TMI NH35A', 'N', () => new KinematicEngine() as unknown as CalibreEngine]] as const;
  // Frame lengths that vary like a loaded computer, always the same ones.
  let seed = 7;
  const uneven = (): number => { seed = (seed * 16807) % 2147483647; return 1 / 144 + (seed / 2147483647) * (1 / 24); };
  const rates = [['30', () => 1 / 30], ['60', () => 1 / 60], ['120', () => 1 / 120], ['var', uneven]] as const;
  for (const [calibre, code, make] of makers) {
    const play = (dt: () => number): { hand: number; escape: number; date: number; turns: number; beats: number } => {
      const e = make();
      e.setHandTime(86400 - 40);
      let t = 0;
      const until = (end: number): void => {
        while (t < end - 1e-12) {
          const d = Math.min(dt(), end - t);
          e.update(d);
          t += d;
        }
      };
      until(30);
      e.turnCrown(-9);
      until(60);
      e.rotor!.mode = 'inertial';
      e.rotor!.gravityDirection = 1;
      until(90);
      return { hand: e.state.handTime, escape: e.state.angles.escape, date: e.calendar!.date, turns: e.energy.turns, beats: e.state.beat };
    };
    const all = rates.map(([, dt]) => play(dt));
    const spread = (k: 'hand' | 'escape' | 'date' | 'turns' | 'beats'): number => Math.max(...all.map((v) => v[k])) - Math.min(...all.map((v) => v[k]));
    const method = ['90 s with winding, rotor and midnight at 30, 60, 120 and variable frames a second: spread of the results', '90 s con carica, rotore e mezzanotte a 30, 60, 120 e frequenza variabile di fotogrammi: dispersione dei risultati'] as const;
    record({ id: `FPS-${code}1`, calibre, component: ['Hands', 'Lancette'], unit: 's', expected: 0, tolerance: 1e-6, side: 'max', method, why: ['Sum of the roundings of 10,800 frames', 'Somma degli arrotondamenti di 10.800 fotogrammi'] }, spread('hand'));
    record({ id: `FPS-${code}2`, calibre, component: ['Vibrations and date', 'Alternanze e data'], unit: '1', expected: 0, tolerance: 0, method, why: COUNT }, spread('beats') + spread('date'));
    record({ id: `FPS-${code}3`, calibre, component: ['Mainspring', 'Molla motrice'], unit: 'turns', expected: 0, tolerance: 0.002, side: 'max', method, why: ['The swinging rotor is integrated in steps of at most 4 ms that depend on the frame: a few parts in a thousand of its turns', 'Il rotore oscillante è integrato a passi di al più 4 ms che dipendono dal fotogramma: pochi millesimi dei suoi giri'] }, spread('turns'));
  }
}

/** 2.10: chronograph of the 7750, and what this suite cannot run. */
export function regression(): void {
  const calibre = 'ETA 7750';
  const e = new Eta7750Engine();
  const chrono = ['Chronograph', 'Cronografo'] as const;
  const base = { calibre, component: chrono } as const;
  const c = e.chronograph;
  const push = (p: 'startStop' | 'reset'): void => { c.press(p); run(e, 1.5); };
  push('startStop');
  const from = c.readout.elapsed;
  run(e, 30);
  record({ ...base, id: 'CHR-1', unit: 's', expected: 30, tolerance: 0.13, method: ['Time measured in 30 s of running', 'Tempo misurato in 30 s di marcia'], why: ['One vibration, 0.125 s', 'Un’alternanza, 0,125 s'] }, c.readout.elapsed - from);
  const during = c.readout.elapsed;
  c.press('reset');
  run(e, 1);
  record({ ...base, id: 'CHR-2', unit: '1', expected: 1, tolerance: 0, method: ['Reset pushed while running: 1 if the chronograph goes on', 'Azzeramento premuto in marcia: 1 se il cronografo prosegue'], why: COUNT }, c.readout.state === 'RUNNING' && c.readout.elapsed > during ? 1 : 0);
  push('startStop');
  const stopped = c.readout.elapsed;
  run(e, 5);
  record({ ...base, id: 'CHR-3', unit: 's', expected: 0, tolerance: 0, method: ['Advance in 5 s after the stop', 'Avanzamento in 5 s dopo l’arresto'], why: ['The brake holds the wheel', 'Il freno tiene la ruota'] }, c.readout.elapsed - stopped);
  push('reset');
  record({ ...base, id: 'CHR-4', unit: 's', expected: 0, tolerance: 1e-9, method: ['Time shown after the reset', 'Tempo indicato dopo l’azzeramento'], why: EXACT }, c.readout.elapsed);
  notTested({ id: 'SAV-1', calibre: 'TMI NH35A', component: ['Screensaver', 'Screensaver'], unit: '1', expected: 7, tolerance: 0, method: ['Its seven tests on the shared engine', 'I suoi sette test sul motore condiviso'], why: COUNT, limit: ['The screensaver lives in another project: run there, see the page on assumptions and validation', 'Lo screensaver vive in un altro progetto: eseguito lì, vedi la pagina su ipotesi e validazione'] });
}
