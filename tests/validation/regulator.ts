import { BALANCE, DEPTHS } from '../../src/calibres/eta2824/data/layout';
import { HAIRSPRING, REGULATOR } from '../../src/calibres/eta2824/data/regulator';
import { Eta2824Movement } from '../../src/calibres/eta2824/movement/Eta2824Movement';
import { Eta2824Engine } from '../../src/calibres/eta2824/simulation/Eta2824Engine';
import { Hairspring, STATIONS } from '../../src/calibres/eta2824/simulation/Hairspring';
import { headCentre, indexAngle } from '../../src/calibres/eta2824/simulation/Regulator';
import { overlap, rasterize, type Dexel } from '../helpers/dexel';
import { stubLibrary } from '../helpers/stubLibrary';
import { record, tables } from './record';

const DEG = Math.PI / 180;
const E = 'ETA 2824-2';
const STRIP = ['Hairspring', 'Spirale'] as const;
const INDEX = ['Index 24-3', 'Racchetta 24-3'] as const;
const NUMERIC = ['Rounding of double precision numbers', 'Arrotondamento dei numeri in doppia precisione'] as const;
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
export const SCREW_POSITIONS = [-90, -60, -30, -15, 0, 15, 30, 60, 90] as const;

/** 2.1: places, directions and fits. */
export function geometry(): void {
  const h = new Hairspring();
  let turned = 0;
  for (let i = 1; i <= STATIONS; i++) turned += wrap(Math.atan2(h.y[i], h.x[i]) - Math.atan2(h.y[i - 1], h.x[i - 1]));
  record({ id: 'GEO-01', calibre: E, component: STRIP, unit: 'turns', expected: -HAIRSPRING.turns, tolerance: 0.5,
    method: ['At rest: turns made from the collet outwards, + = anticlockwise from the dial', 'A riposo: giri dalla virola verso l’esterno, + = antiorario dal quadrante'],
    why: ['The terminal arc adds less than half a turn; the sign is what matters', 'L’arco terminale aggiunge meno di mezzo giro; conta il segno'], limit: ['Direction read on CT p. 14; the number of coils is reconstructed', 'Verso letto su CT p. 14; il numero di spire è ricostruito'] }, -turned / (2 * Math.PI));

  // Feet measured on CT p. 14, assembled bridge, after undoing the projection; radius on ETA's photograph.
  for (const [id, name, angle, seen] of [['GEO-02', ['Stud', 'Pitone'], REGULATOR.stud, Math.atan2(1.54, -2.4) / DEG], ['GEO-03', ['Pins of the index', 'Spinette'], REGULATOR.pins, Math.atan2(-1.4, -2.4) / DEG + 360]] as const) {
    record({ id, calibre: E, component: name, unit: '°', expected: seen, tolerance: 3, method: ['Angle about the balance axis against the drawing CT p. 14', 'Angolo attorno all’asse del bilanciere rispetto al disegno CT p. 14'],
      why: ['Reading error of 0.15 mm at 3 mm from the axis', 'Errore di lettura di 0,15 mm a 3 mm dall’asse'] }, angle);
  }
  record({ id: 'GEO-04', calibre: E, component: ['Terminal arc', 'Arco terminale'], unit: 'mm', expected: 3, tolerance: 0.1, method: ['Radius against the strip visible on ETA’s photograph of the caseback', 'Raggio rispetto alla lamina visibile nella fotografia ETA del fondello'],
    why: ['Three pixels of the photograph', 'Tre pixel della fotografia'] }, HAIRSPRING.terminalRadius);
  const p: [number, number, number] = [0, 0, 0];
  let off = 0;
  for (let a = REGULATOR.stud; a <= REGULATOR.pins + 2; a += 0.5) {
    h.rest(HAIRSPRING.terminalRadius * (a - REGULATOR.stud) * DEG, p);
    off = Math.max(off, Math.abs(Math.hypot(p[0], p[1]) - HAIRSPRING.terminalRadius));
  }
  record({ id: 'GEO-05', calibre: E, component: ['Terminal arc', 'Arco terminale'], unit: 'mm', expected: 0, tolerance: 1e-4, side: 'max', method: ['Largest distance from a circle about the balance axis, from the stud to 2° beyond the pins', 'Massima distanza da un cerchio attorno all’asse del bilanciere, dal pitone a 2° oltre le spinette'],
    why: ['The index can slide without moving the strip only if the arc is concentric; one tenth of a micron is below any effect', 'La racchetta scorre senza spostare la lamina solo se l’arco è concentrico; un decimo di micron non ha effetti'] }, off);
  record({ id: 'GEO-06', calibre: E, component: INDEX, unit: 'mm', expected: 0.018, tolerance: 1e-9, method: ['Play on each side between strip and pins', 'Gioco su ogni lato fra lamina e spinette'], why: NUMERIC,
    limit: ['Estimated value: ETA prescribes how to set it, not how much', 'Valore stimato: ETA prescrive come regolarlo, non quanto'] }, (REGULATOR.pinGap - HAIRSPRING.thickness) / 2);

  let slack = 0;
  for (const d of SCREW_POSITIONS) {
    const [x, y] = headCentre(d * DEG);
    const axis = indexAngle(d * DEG) + Math.atan2(REGULATOR.screw[1], REGULATOR.screw[0]);
    slack = Math.max(slack, Math.abs(-x * Math.sin(axis) + y * Math.cos(axis)));
  }
  record({ id: 'GEO-07', calibre: E, component: ['Eccentric and fork', 'Eccentrico e forcella'], unit: 'mm', expected: 0, tolerance: 1e-9, side: 'max', method: ['Distance of the head centre from the middle line of the fork, in 9 positions of the screw', 'Distanza del centro della testa dalla mezzeria della forcella, in 9 posizioni della vite'], why: NUMERIC }, slack);

  const d = DEPTHS;
  record({ id: 'GEO-08', calibre: E, component: ['Vertical order', 'Ordine verticale'], unit: 'mm', expected: 0.1, tolerance: 0, side: 'min', method: ['Smallest height between hairspring and balance arms or bridge', 'Minima altezza fra spirale e bracci del bilanciere o ponte'],
    why: ['Room for the end shake of the staff, a few hundredths of a millimetre', 'Spazio per il gioco assiale dell’asse, pochi centesimi di millimetro'], limit: ['Heights of these parts are estimated', 'Le altezze di questi pezzi sono stimate'] }, Math.min(d.hairspring[0] - d.balanceWheel[1], d.balanceBridge[0] - d.hairspring[1]));

  const engine = new Eta2824Engine();
  const movement = Eta2824Movement.create(engine, stubLibrary());
  const own = ['stud', 'studSupport', 'lowerIndex', 'upperIndex', 'regulatorCorrector', 'upperShock', 'balanceBridge', 'hairspring'];
  const moving = ['lowerIndex', 'upperIndex', 'regulatorCorrector', 'hairspring'];
  const fixed = new Map<string, Dexel>(movement.all.filter((v) => v.def.subsystem !== 'hands' && !moving.includes(v.id)).map((v) => [v.id, rasterize(v)]));
  let worst = 0;
  for (const turn of [-90, -45, 0, 45, 90]) {
    engine.regulator.set(turn);
    engine.advance(0);
    movement.update(engine.state);
    const now = new Map([...fixed, ...moving.map((id) => [id, rasterize(movement.part(id))] as const)]);
    for (const a of own) for (const [b, solid] of now) {
      // The strip is glued into the stud and fixed to the collet of the staff.
      if (a === b || (a === 'hairspring' && ['stud', 'balanceStaff'].includes(b)) || (b === 'hairspring' && a === 'stud')) continue;
      worst = Math.max(worst, overlap(now.get(a) as Dexel, solid).volume);
    }
  }
  record({ id: 'GEO-09', calibre: E, component: ['Regulator assembly', 'Gruppo di regolazione'], unit: 'mm³', expected: 0, tolerance: 0.005, side: 'max', method: ['Largest shared volume between the 8 parts of the regulator and every other part, in 5 positions of the screw', 'Massimo volume in comune fra gli 8 pezzi del regolatore e ogni altro pezzo, in 5 posizioni della vite'],
    why: ['Resolution of the solid model, cells of 0.08 mm', 'Risoluzione del modello solido, celle di 0,08 mm'] }, worst);
}

/** 2.2: whole oscillations of the spring, sampled by angle and not by frame. */
export function spring(): void {
  const h = new Hairspring();
  const SAMPLES = 360;
  const amplitudes = [90, 200, 290, 315];
  let [outer, inner, stretch, jump, passes, coils, pins, stud, couple, solves] = [0, 0, 0, 0, 0, Infinity, Infinity, Infinity, 0, 0];
  let reach = 0;
  for (const turn of [-90, 0, 90]) {
    const index = indexAngle(turn * DEG);
    const active = h.activeLength(index);
    const ds = active / STATIONS;
    h.solve(0, index);
    const rest = [h.x[0], h.y[0], h.x[STATIONS], h.y[STATIONS]];
    const pinAngle = REGULATOR.pins * DEG + index;
    const at = (r: number, a: number): [number, number] => [r * Math.cos(a), r * Math.sin(a)];
    const offset = REGULATOR.pinGap / 2 + REGULATOR.pinRadius;
    const posts = [-1, 1].map((s) => at(HAIRSPRING.terminalRadius + s * offset, pinAngle));
    const foot = at(HAIRSPRING.terminalRadius, REGULATOR.stud * DEG);
    for (const amplitude of amplitudes) {
      let previous: Float64Array | null = null;
      for (let k = 0; k <= SAMPLES; k++) {
        const theta = amplitude * DEG * Math.sin((2 * Math.PI * k) / SAMPLES);
        h.solve(theta, index);
        solves++;
        outer = Math.max(outer, Math.hypot(h.x[0] - rest[0], h.y[0] - rest[1]));
        const [c, s] = [Math.cos(theta), Math.sin(theta)];
        inner = Math.max(inner, Math.hypot(h.x[STATIONS] - (rest[2] * c - rest[3] * s), h.y[STATIONS] - (rest[2] * s + rest[3] * c)));
        // Radial place of the strip where it crosses the pins.
        passes = Math.max(passes, Math.abs(Math.hypot(h.x[0], h.y[0]) - HAIRSPRING.terminalRadius));
        let sum = 0;
        for (let i = 0; i < STATIONS; i++) {
          const half = (h.tangent[i + 1] - h.tangent[i]) / 2;
          sum += Math.hypot(h.x[i + 1] - h.x[i], h.y[i + 1] - h.y[i]) * (Math.abs(half) < 1e-9 ? 1 : half / Math.sin(half));
        }
        stretch = Math.max(stretch, Math.abs(sum - active));
        if (previous) for (let i = 0; i <= STATIONS; i += 4) jump = Math.max(jump, Math.hypot(h.x[i] - previous[2 * i], h.y[i] - previous[2 * i + 1]));
        previous = new Float64Array(2 * STATIONS + 2);
        for (let i = 0; i <= STATIONS; i++) {
          previous[2 * i] = h.x[i];
          previous[2 * i + 1] = h.y[i];
          reach = Math.max(reach, Math.hypot(h.x[i], h.y[i]));
        }
        if (Math.abs(theta) > 0.2) couple = Math.max(couple, Math.abs((h.couple * active) / theta - 1));
        for (let i = Math.round(4 / ds); i <= STATIONS; i++) {
          for (const [x, y] of posts) pins = Math.min(pins, Math.hypot(h.x[i] - x, h.y[i] - y) - REGULATOR.pinRadius - HAIRSPRING.thickness / 2);
          stud = Math.min(stud, Math.hypot(h.x[i] - foot[0], h.y[i] - foot[1]) - 0.15 - HAIRSPRING.thickness / 2);
        }
        // Neighbouring coils: distance between strip points at least a third of a turn apart, every fourth sample.
        if (k % 4 === 0) {
          for (let i = 0; i <= STATIONS; i += 3) {
            const r = Math.hypot(h.x[i], h.y[i]);
            const [from, to] = [i + Math.ceil((2.2 * r) / ds), Math.min(STATIONS, i + Math.ceil((7.4 * r) / ds))];
            for (let j = from; j < to; j++) {
              const [ux, uy] = [h.x[j + 1] - h.x[j], h.y[j + 1] - h.y[j]];
              const t = Math.max(0, Math.min(1, ((h.x[i] - h.x[j]) * ux + (h.y[i] - h.y[j]) * uy) / (ux * ux + uy * uy)));
              coils = Math.min(coils, Math.hypot(h.x[i] - h.x[j] - t * ux, h.y[i] - h.y[j] - t * uy) - HAIRSPRING.thickness);
            }
          }
        }
      }
    }
  }
  const method = (en: string, it: string): readonly [string, string] => [`${en}. ${solves} states: amplitudes 90, 200, 290, 315°, screw at -90, 0, +90°, 360 states an oscillation`, `${it}. ${solves} stati: ampiezze 90, 200, 290, 315°, vite a -90, 0, +90°, 360 stati per oscillazione`];
  const base = { calibre: E, component: STRIP } as const;
  const elastic = ['Massless elastic line clamped by the pins: contact with the two pins in turn is not simulated', 'Linea elastica senza massa bloccata dalle spinette: il contatto alterno con le due spinette non è simulato'] as const;
  record({ ...base, id: 'SPR-01', unit: 'mm', expected: 0, tolerance: 1e-9, side: 'max', method: method('Movement of the strip at the pins', 'Spostamento della lamina alle spinette'), why: NUMERIC, limit: elastic }, outer);
  record({ ...base, id: 'SPR-02', unit: 'mm', expected: 0, tolerance: 1e-6, side: 'max', method: method('Distance of the inner end from its place on the collet', 'Distanza dell’estremità interna dal suo posto sulla virola'), why: ['The solver stops at 1e-10; four orders of margin', 'Il calcolo si ferma a 1e-10; quattro ordini di margine'] }, inner);
  record({ ...base, id: 'SPR-03', unit: 'mm', expected: 0, tolerance: 1e-6, side: 'max', method: method('Change of the active length while bending', 'Variazione della lunghezza attiva durante la flessione'), why: ['A strip that only bends keeps its length', 'Una lamina che si flette soltanto conserva la lunghezza'] }, stretch);
  record({ ...base, id: 'SPR-04', unit: 'mm', expected: (HAIRSPRING.outerRadius * 315 * DEG * 2 * Math.PI) / SAMPLES, tolerance: 0, side: 'max', method: method('Largest movement of a point between two states', 'Massimo spostamento di un punto fra due stati'),
    why: ['No point can move faster than the outer coil would if it turned rigidly with the balance; a jump of the shape would exceed it', 'Nessun punto può muoversi più in fretta della spira esterna se girasse rigida con il bilanciere; un salto della forma lo supererebbe'] }, jump);
  record({ ...base, id: 'SPR-05', unit: 'mm', expected: 0, tolerance: 0.018, side: 'max', method: method('Distance of the strip from the middle of the pins', 'Distanza della lamina dal centro fra le spinette'), why: ['Beyond the play of 0.018 mm it would cross a pin', 'Oltre il gioco di 0,018 mm attraverserebbe una spinetta'], limit: elastic }, passes);
  record({ ...base, id: 'SPR-06', unit: 'mm', expected: 0, tolerance: 0, side: 'min', method: method('Free distance between the other coils and the pins', 'Distanza libera fra le altre spire e le spinette'), why: ['Any negative value is an intersection', 'Ogni valore negativo è un’intersezione'] }, pins);
  record({ ...base, id: 'SPR-07', unit: 'mm', expected: 0, tolerance: 0, side: 'min', method: method('Free distance between neighbouring coils', 'Distanza libera fra spire vicine'), why: ['Any negative value is an intersection', 'Ogni valore negativo è un’intersezione'] }, coils);
  record({ ...base, id: 'SPR-08', unit: 'mm', expected: 0, tolerance: 0, side: 'min', method: method('Free distance between the coils and the stud', 'Distanza libera fra le spire e il pitone'), why: ['Any negative value is an intersection', 'Ogni valore negativo è un’intersezione'] }, stud);
  record({ ...base, id: 'SPR-09', unit: 'mm', expected: BALANCE.innerRadius, tolerance: 0, side: 'max', method: method('Largest radius of the strip against the rim of the balance', 'Massimo raggio della lamina rispetto all’orlo del bilanciere'), why: ['The strip lies above the arms and inside the rim', 'La lamina sta sopra i bracci e dentro l’orlo'] }, reach);
  record({ ...base, id: 'SPR-10', unit: '1', expected: 0, tolerance: 0.05, side: 'max', method: method('Departure of the couple from proportionality with angle / active length', 'Scarto della coppia dalla proporzionalità con angolo / lunghezza attiva'),
    why: ['A flat spring without end curves departs by a few per cent; the frequency uses the ideal law', 'Una spirale piana senza curve terminali devia di qualche per cento; la frequenza usa la legge ideale'], limit: ['Isochronism is not simulated', 'L’isocronismo non è simulato'] }, couple);
  // The same state reached by two different histories.
  h.solve(2.7, 0.004);
  const first = [...h.x];
  for (const a of [-5, 3.3, 0, -1]) h.solve(a, -0.01);
  h.solve(2.7, 0.004);
  record({ ...base, id: 'SPR-11', unit: 'mm', expected: 0, tolerance: 0, side: 'max', method: ['The same angle solved again after other angles', 'Lo stesso angolo risolto di nuovo dopo altri angoli'], why: ['The shape is a function of the state, not of the frames before', 'La forma dipende dallo stato, non dai fotogrammi precedenti'] }, Math.max(...first.map((v, i) => Math.abs(v - h.x[i]))));
}

/** 2.4: eccentric -> index -> active length -> frequency -> rate. */
export function timing(): void {
  const e = new Eta2824Engine();
  const read = (): number[] => { const r = e.regulator.readout; return [r.turnDeg, r.indexDeg, r.activeLength, r.frequency, r.ratePerDay]; };
  const rows: number[][] = [];
  let [chain, geometric, counted] = [0, 0, 0];
  for (const turn of SCREW_POSITIONS) {
    e.reset();
    e.energy.energy = 1;
    e.regulator.set(turn);
    const r = read();
    const nominal = e.hairspring.activeLength(0);
    // Written here again: index from the triangle axis - screw - head, length from the arc, frequency from the square root.
    const [sx, sy] = REGULATOR.screw;
    const d = Math.hypot(sx, sy);
    const index = Math.atan2(REGULATOR.eccentricity * Math.sin(turn * DEG), d + REGULATOR.eccentricity * Math.cos(turn * DEG));
    geometric = Math.max(geometric, Math.abs(index / DEG - r[1]));
    const rate = 86400 * (Math.sqrt(nominal / (nominal - 3 * index)) - 1);
    chain = Math.max(chain, Math.abs(rate - r[4]));
    // Time shown by the train after a whole day, against the day.
    const start = e.state.handTime;
    for (let i = 0; i < 86400; i++) e.advance(1);
    const gained = e.state.handTime - start - 86400;
    counted = Math.max(counted, Math.abs(gained - r[4]));
    rows.push([...r, gained]);
  }
  const part = ['Eccentric, index, hairspring', 'Eccentrico, racchetta, spirale'] as const;
  const nine = ['in 9 positions of the screw', 'in 9 posizioni della vite'] as const;
  const base = { calibre: E, component: part } as const;
  record({ ...base, id: 'REG-01', unit: '°', expected: 0, tolerance: 1e-9, side: 'max', method: [`Index against the triangle balance axis - screw - head, ${nine[0]}`, `Racchetta rispetto al triangolo asse - vite - testa, ${nine[1]}`], why: NUMERIC }, geometric);
  record({ ...base, id: 'REG-02', unit: 's/d', expected: 0, tolerance: 1e-6, side: 'max', method: [`Rate against 86400 (f / f0 - 1) with f from the square root of the length, ${nine[0]}`, `Marcia rispetto a 86400 (f / f0 - 1) con f dalla radice della lunghezza, ${nine[1]}`], why: NUMERIC, limit: ['Range and eccentricity are estimates, not data of ETA', 'Intervallo ed eccentricità sono stime, non dati ETA'] }, chain);
  record({ ...base, id: 'REG-03', unit: 's/d', expected: 0, tolerance: 0.13, side: 'max', method: [`Gain of the hands in 24 simulated hours against the rate shown, ${nine[0]}`, `Anticipo delle lancette in 24 ore simulate rispetto alla marcia indicata, ${nine[1]}`],
    why: ['The hands move in steps of one vibration, 0.125 s', 'Le lancette avanzano a passi di un’alternanza, 0,125 s'] }, counted);
  const rising = rows.slice(1).filter((r, i) => r[1] > rows[i][1] && r[2] < rows[i][2] && r[3] > rows[i][3] && r[4] > rows[i][4]).length;
  record({ ...base, id: 'REG-04', unit: '1', expected: rows.length - 1, tolerance: 0, method: ['Steps towards + in which the index advances, the active length falls and frequency and rate rise', 'Passi verso + in cui la racchetta avanza, la lunghezza attiva cala e frequenza e marcia salgono'], why: ['Every step must agree', 'Ogni passo deve concordare'] }, rising);
  record({ ...base, id: 'REG-05', unit: 's/d', expected: 0, tolerance: 0, method: ['Rate with the screw back at the middle after +90, -90 and +30°', 'Marcia con la vite tornata al centro dopo +90, -90 e +30°'], why: ['The nominal state must come back exactly', 'Lo stato nominale deve tornare esatto'] }, (() => {
    for (const t of [90, -90, 30, 0]) e.regulator.set(t);
    return e.regulator.readout.ratePerDay;
  })());
  let step = 0;
  for (let t = -90; t < 90; t += 0.5) {
    e.regulator.set(t);
    const a = e.regulator.readout.ratePerDay;
    e.regulator.set(t + 0.5);
    step = Math.max(step, Math.abs(e.regulator.readout.ratePerDay - a));
  }
  record({ ...base, id: 'REG-06', unit: 's/d', expected: 0.2, tolerance: 0, side: 'max', method: ['Largest change of rate for half a degree of the screw', 'Massima variazione di marcia per mezzo grado della vite'], why: ['360 steps over about 37 s/d give 0.1 on average; a jump would exceed twice that', '360 passi su circa 37 s/d danno 0,1 in media; un salto supererebbe il doppio'] }, step);
  tables.push({ id: 'REG', title: ['Positions of the regulator', 'Posizioni del regolatore'], head: [['Eccentric, °', 'Eccentrico, °'], ['Index, °', 'Racchetta, °'], ['Active length, mm', 'Lunghezza attiva, mm'], ['Frequency, Hz', 'Frequenza, Hz'], ['Rate, s/d', 'Marcia, s/d'], ['Rate measured on the hands, s/d', 'Marcia misurata sulle lancette, s/d']],
    rows: rows.map((r) => [r[0], ...[4, 4, 6, 2, 2].map((n, i) => r[i + 1].toFixed(n))]) });
}
