import type { ComponentDef, Confidence, LocalizedText, MaterialName, Subsystem } from '../../../data/types';
import type { Pt } from '../../../geometry/PlanGeometry';
import { HAMMER_SPRING_FOOT, CLUTCH_SPRING_ANCHOR, OPERATING_SPRING_ANCHOR, OSCILLATING } from '../geometry/chronographParts';
import { PLACES } from '../geometry/places';
import { STOP_CLICK, YOKE_SPRING_SCREW } from '../geometry/windingParts';
import { AXES, BALANCE, DIAL_SEAT, DOCUMENTED, GEARS, HAND_HEIGHTS, level, type AxisId, type LevelId } from './layout';
import { HOUR_SPRING, LEVERS, MINUTE_JUMPER, PUSHER_TABS, SWING_JOINT, type LeverId } from './levers';
import { HAIRSPRING, REGULATOR } from './regulator';
import { SCREWS } from './screws';

/**
 * Component register of the 7750. `code` is the historic part number of ETA's 2003 table (7750 column),
 * `plate` the position and page of the technical communication rev. 19; null or "–" when a source lists none.
 * Positions are the pivot or axis of each part in millimetres.
 */
type Grade = 'V' | 'R' | 'E';
const GRADE: Record<Grade, Confidence> = { V: 'VERIFIED', R: 'RECONSTRUCTED', E: 'ESTIMATED' };

interface Row {
  id: string;
  sub: Subsystem;
  en: string;
  it: string;
  code?: string;
  plate: string;
  at: Pt;
  /** Depth range below the dial seat, or the layer that defines it. */
  depth: LevelId | readonly [number, number];
  m: MaterialName;
  dim?: Record<string, number>;
  /** Gear of the layout whose tooth count is shown. */
  gear?: string;
  teeth?: number;
  order: number;
  side?: 1 | -1;
  arbor?: string;
  /** Confidence of identity, position and shape. */
  k?: `${Grade}${Grade}${Grade}`;
  src?: readonly string[];
  jewels?: number;
  explode?: [number, number, number];
  link: readonly string[];
  what: LocalizedText;
}

const range = (d: Row['depth']): readonly [number, number] => {
  if (typeof d !== 'string') return d;
  const [a, b] = level(d);
  return [DIAL_SEAT - b, DIAL_SEAT - a];
};
const round = (v: number): number => Math.round(v * 1000) / 1000;

function component(r: Row): ComponentDef {
  const [d0, d1] = range(r.depth);
  const [identity, position, shape] = [...(r.k ?? 'VRR')] as Grade[];
  return {
    id: r.id, name: { en: r.en, it: r.it }, code: r.code ?? null, plate: r.plate, subsystem: r.sub,
    position: [round(r.at[0]), round(r.at[1]), round(DIAL_SEAT - (d0 + d1) / 2)], orientation: [0, 0, 0],
    dimensions: { thickness: round(d1 - d0), ...r.dim }, material: r.m, connected: [...r.link],
    teeth: r.teeth ?? (r.gear ? (GEARS.find((g) => g.id === r.gear)?.teeth ?? null) : null),
    function: r.what, order: r.order, side: r.side ?? -1, arbor: r.arbor ?? null,
    confidence: { identity: GRADE[identity], position: GRADE[position], shape: GRADE[shape] }, sources: [...(r.src ?? ['ct19', 'ct09'])],
    ...(r.jewels ? { jewels: r.jewels } : {}), ...(r.explode ? { explode: r.explode } : {}),
  };
}

const O: Pt = [0, 0];
const A = (id: AxisId): Pt => AXES[id];
const L = (id: LeverId): Pt => LEVERS[id].pivot;
const t = (en: string, it: string): LocalizedText => ({ en, it });
const CT = 'CT rev. 19';
const unit = (p: Pt): [number, number, number] => { const r = Math.hypot(p[0], p[1]); return [p[0] / r, p[1] / r, 0]; };
const PATENT = ['ct19', 'ct09', 'patent'] as const;

const frame: Row[] = [
  { id: 'mainPlate', sub: 'frame', en: 'Main plate', it: 'Platina', code: '100', plate: `${CT} pos. 1, p. 6`, at: O, depth: 'mainPlate', m: 'plate', dim: { diameter: 29.76 }, order: 45, k: 'VRR',
    link: ['barrelBridge', 'balanceBridge', 'palletBridge', 'calendarPlate', 'centreTube', 'barrelDrum', 'settingLever'],
    what: t('Base of the movement: it carries the lower pivots, the barrel and the escapement on one side, the keyless and motion works on the other.', 'Base del movimento: porta i perni inferiori, il bariletto e lo scappamento da un lato, corona e minuteria dall’altro.') },
  { id: 'centreTube', sub: 'frame', en: 'Centre tube', it: 'Tubo centrale', code: '161', plate: 'CT rev. 09 p. 23', at: O, depth: [-0.82, 3.28], m: 'steel', dim: { length: HAND_HEIGHTS.centreTube, tubeDiameter: 0.8 }, order: 31, side: 1, k: 'VVR', src: ['ct09', 'ct2003'],
    link: ['mainPlate', 'cannonPinion', 'chronoWheel'],
    what: t('Fixed tube in the centre of the plate. The cannon pinion turns around it, the chronograph arbor turns inside it.', 'Tubo fisso al centro della platina. All’esterno gira la calzante dei minuti, all’interno l’albero del cronografo.') },
  { id: 'barrelBridge', sub: 'frame', en: 'Barrel and train bridge', it: 'Ponte del bariletto e del treno', code: '106', plate: `${CT} pos. 18, p. 10`, at: O, depth: 'barrelBridge', m: 'rhodium', order: 35, link: ['mainPlate', 'barrelDrum', 'crownWheelCore', 'chronoBridge', 'resetLever', 'barrelBridgeScrew1', 'barrelBridgeScrew2', 'barrelBridgeScrew3'],
    what: t('Holds the upper pivots of barrel, great, third, seconds and escape wheels. The chronograph is built on top of it.', 'Regge i perni superiori di bariletto, grande ruota, terza, secondi e scappamento. Sopra di esso è costruito il cronografo.') },
  { id: 'chronoBridge', sub: 'frame', en: 'Chronograph bridge', it: 'Ponte del cronografo', code: '8500', plate: `${CT} pos. 34, p. 18`, at: O, depth: 'chronoBridge', m: 'rhodium', order: 19, link: ['barrelBridge', 'autoBridge', 'hammer', 'clutchLever', 'ratchetDriverWheel', 'reductionWheel', 'chronoBridgeScrew1', 'chronoBridgeScrew2'],
    what: t('Second storey of the movement: it carries the pivots of the hammer and of the clutch lever and part of the automatic winding.', 'Secondo piano del movimento: porta i perni del martello e della leva di innesto e parte della carica automatica.') },
  { id: 'autoBridge', sub: 'frame', en: 'Automatic device bridge', it: 'Ponte della carica automatica', code: '1142', plate: `${CT} pos. 44, p. 20`, at: O, depth: [6.33, 7.02], m: 'rhodium', order: 8, link: ['chronoBridge', 'ballBearing', 'reverserWheel', 'reductionWheel', 'minuteCounterWheel', 'autoBridgeScrew1', 'autoBridgeScrew2', 'autoBridgeScrew3'],
    what: t('Top bridge. It supports the rotor bearing and the upper pivots of the winding wheels, of the chronograph wheel and of the minute counter.', 'Ponte più esterno. Sostiene il cuscinetto del rotore e i perni superiori delle ruote di carica, della ruota cronografica e del contatore dei minuti.') },
  { id: 'balanceBridge', sub: 'frame', en: 'Balance bridge', it: 'Ponte del bilanciere', code: '121/4', plate: `${CT} pos. 27-1, p. 14`, at: O, depth: 'balanceBridge', m: 'rhodium', order: 27, link: ['mainPlate', 'balanceStaff', 'upperShock', 'studSupport', 'regulator', 'balanceBridgeScrew'],
    what: t('Holds the upper end of the balance with its shock absorber and carries the regulator.', 'Regge l’estremità superiore del bilanciere con il suo antiurto e porta la racchetta.') },
  { id: 'palletBridge', sub: 'frame', en: 'Pallet bridge', it: 'Ponte dell’ancora', code: '125', plate: `${CT} pos. 25, p. 14`, at: O, depth: 'palletBridge', m: 'rhodium', order: 30, link: ['mainPlate', 'palletFork', 'jewelPalletUpper', 'palletBridgeScrew1', 'palletBridgeScrew2'],
    what: t('Small bridge under the balance: it guides the upper pivot of the pallet fork.', 'Piccolo ponte sotto il bilanciere: guida il perno superiore dell’ancora.') },
  { id: 'calendarPlate', sub: 'frame', en: 'Calendar platform', it: 'Piastra del calendario', code: '2551/1', plate: `${CT} pos. 61, p. 28`, at: O, depth: 'calendarPlate', m: 'plate', dim: { diameter: 29.84 }, order: 14, side: 1, link: ['mainPlate', 'dateDisc', 'jumperPlate', 'dateMaintainingPlate', 'doubleCorrector', 'calendarPlateScrew1', 'calendarPlateScrew2', 'calendarPlateScrew3'],
    what: t('Covers motion works and hour counter, carries the calendar and gives the dial its seat.', 'Copre minuteria e contatore delle ore, porta il calendario e fa da appoggio al quadrante.') },
  { id: 'jumperPlate', sub: 'frame', en: 'Date jumper maintaining plate', it: 'Piastrina dei saltarelli', code: '2595', plate: `${CT} pos. 66, p. 30`, at: O, depth: 'keepers', m: 'steel', order: 10, side: 1, link: ['calendarPlate', 'dateJumper', 'dayJumper', 'jumperSpring', 'jumperPlateScrew1', 'jumperPlateScrew2'],
    what: t('Keeps the two calendar jumpers and their spring in place.', 'Trattiene i due saltarelli del calendario e la loro molla.') },
  { id: 'dateMaintainingPlate', sub: 'frame', en: 'Date indicator maintaining plate', it: 'Piastrina del disco data', code: '2535', plate: `${CT} pos. 68, p. 32`, at: O, depth: 'keepers', m: 'steel', order: 7, side: 1, link: ['calendarPlate', 'dateDisc', 'doubleCorrector', 'dateMaintainingPlateScrew'],
    what: t('Holds the date ring and the double corrector from above.', 'Trattiene dall’alto il disco della data e il correttore doppio.') },
  ...[1, 2].map((n): Row => ({ id: `dialFastener${n}`, sub: 'frame', en: `Dial fastener ${n}`, it: `Fermaquadrante ${n}`, code: '144', plate: `${CT} pos. 1-1, p. 6`, at: n === 1 ? PLACES.dialFoot1 : PLACES.dialFoot2, depth: [1.36, 1.7], m: 'spring', order: 29, side: 1, link: ['mainPlate', 'dial'],
    what: t('Spring clip that grips one of the two feet of the dial.', 'Molletta che blocca uno dei due piedini del quadrante.') })),
  { id: 'minuteJumperEccentric', sub: 'chronograph', en: 'Minute jumper eccentric', it: 'Eccentrico del saltarello dei minuti', code: '8407', plate: `${CT} pos. 18-1, p. 10`, at: PLACES.minuteJumperEccentric, depth: [5.12, 5.32], m: 'steel', order: 34, link: ['minuteJumper', 'barrelBridge'],
    what: t('Slotted stud that sets how deep the minute jumper enters the teeth.', 'Perno a intaglio che regola la profondità del saltarello dei minuti fra i denti.') },
  { id: 'clutchEccentric', sub: 'chronograph', en: 'Clutch banking eccentric', it: 'Eccentrico della leva di innesto', code: '8401', plate: `${CT} pos. 34-1, p. 18 and p. 39`, at: PLACES.clutchEccentric, depth: [5.86, 6.12], m: 'steel', order: 18, link: ['clutchLever', 'chronoBridge'],
    what: t('Adjustable stop of the clutch lever: it sets how deeply the oscillating pinion meshes with the chronograph wheel.', 'Arresto regolabile della leva di innesto: stabilisce quanto il pignone oscillante entra nei denti della ruota cronografica.') },
];

const JEWEL_NOTE = { en: ' The place of each jewel is a reconstruction from the holes of the plan views; the total of 25 is ETA’s.', it: ' La posizione di ogni rubino è ricostruita dai fori delle viste in pianta; il totale di 25 è di ETA.' };
const jewel = (id: string, en: string, it: string, at: Pt, depth: readonly [number, number], d: number, order: number, side: 1 | -1, link: readonly string[]): Row => ({
  id, sub: 'frame', en, it, plate: `${CT} p. 6-20`, at, depth, m: 'ruby', dim: { outerDiameter: d }, order, side, k: 'RRE', jewels: 1, link,
  what: t(`Synthetic ruby bearing: it lowers friction and wear of a pivot.${JEWEL_NOTE.en}`, `Cuscinetto di rubino sintetico: riduce attrito e usura di un perno.${JEWEL_NOTE.it}`),
});
const jewels: Row[] = [
  jewel('jewelGreatLower', 'Great wheel lower jewel', 'Rubino inferiore della grande ruota', A('great'), [1.93, 2.08], 1.4, 30, 1, ['mainPlate', 'greatWheel']),
  jewel('jewelGreatUpper', 'Great wheel upper jewel', 'Rubino superiore della grande ruota', A('great'), [4.76, 5.08], 0.98, 36, -1, ['barrelBridge', 'greatWheel']),
  jewel('jewelThirdLower', 'Third wheel lower jewel', 'Rubino inferiore della terza ruota', A('third'), [1.6, 1.9], 0.98, 30, 1, ['mainPlate', 'thirdWheel']),
  jewel('jewelThirdUpper', 'Third wheel upper jewel', 'Rubino superiore della terza ruota', A('third'), [4.76, 5.08], 0.9, 36, -1, ['barrelBridge', 'thirdWheel']),
  jewel('jewelSecondsLower', 'Seconds wheel lower jewel', 'Rubino inferiore della ruota dei secondi', A('seconds'), [1.6, 1.9], 0.98, 30, 1, ['mainPlate', 'secondsWheel']),
  jewel('jewelSecondsUpper', 'Seconds wheel upper jewel', 'Rubino superiore della ruota dei secondi', A('seconds'), [4.76, 5.08], 0.9, 36, -1, ['barrelBridge', 'secondsWheel']),
  jewel('jewelEscapeLower', 'Escape wheel lower jewel', 'Rubino inferiore della ruota di scappamento', A('escape'), [1.6, 1.85], 0.98, 30, 1, ['mainPlate', 'escapeWheel']),
  jewel('jewelEscapeUpper', 'Escape wheel upper jewel', 'Rubino superiore della ruota di scappamento', A('escape'), [4.76, 5.08], 0.9, 36, -1, ['barrelBridge', 'escapeWheel']),
  jewel('jewelPalletLower', 'Pallet lower jewel', 'Rubino inferiore dell’ancora', A('pallet'), [1.62, 1.85], 0.82, 30, 1, ['mainPlate', 'palletFork']),
  jewel('jewelPalletUpper', 'Pallet upper jewel', 'Rubino superiore dell’ancora', A('pallet'), [2.75, 3.05], 0.82, 31, -1, ['palletBridge', 'palletFork']),
  jewel('jewelOscillating', 'Oscillating pinion lower jewel', 'Rubino inferiore del pignone oscillante', A('oscillating'), [2, 2.3], 0.82, 30, 1, ['mainPlate', 'oscillatingPinion']),
  jewel('jewelRatchetDriverLower', 'Ratchet driver lower jewel', 'Rubino inferiore del trasmettitore di carica', A('ratchetDriver'), [4.57, 4.77], 0.9, 36, -1, ['barrelBridge', 'ratchetDriverWheel']),
  jewel('jewelRatchetDriverUpper', 'Ratchet driver upper jewel', 'Rubino superiore del trasmettitore di carica', A('ratchetDriver'), [5.6, 5.83], 0.86, 20, -1, ['chronoBridge', 'ratchetDriverWheel']),
  jewel('jewelReverserLower', 'Reversing wheel lower jewel', 'Rubino inferiore della ruota di inversione', A('reverser'), [5.22, 5.46], 0.86, 20, -1, ['chronoBridge', 'reverserWheel']),
  jewel('jewelReverserUpper', 'Reversing wheel upper jewel', 'Rubino superiore della ruota di inversione', A('reverser'), [6.8, 7], 0.82, 9, -1, ['autoBridge', 'reverserWheel']),
  jewel('jewelMinuteCounter', 'Minute counter upper jewel', 'Rubino superiore del contatore dei minuti', A('minuteCounter'), [6.62, 6.84], 0.82, 9, -1, ['autoBridge', 'minuteCounterWheel']),
  jewel('jewelChrono', 'Chronograph wheel upper jewel', 'Rubino superiore della ruota cronografica', O, [6.38, 6.62], 1.02, 9, -1, ['autoBridge', 'chronoWheel']),
];

const energy: Row[] = [
  { id: 'barrelDrum', sub: 'energy', en: 'Barrel drum', it: 'Tamburo del bariletto', code: '182', plate: `${CT} pos. 12, p. 10`, at: A('barrel'), depth: [1.55, 4.5], m: 'steel', gear: 'barrel', dim: { outerDiameter: 13.52, height: 2.08, pinionTeeth: 20 }, order: 44, arbor: 'barrelDrum', link: ['mainspring', 'barrelLid', 'greatWheel', 'hourClutchWheel'],
    what: t('Box of the mainspring with 102 teeth: one turn in five hours drives the train. The small pinion on its dial side drives the hour counter.', 'Scatola della molla con 102 denti: un giro in cinque ore muove il treno. Il pignoncino sul lato quadrante muove il contatore delle ore.') },
  { id: 'barrelLid', sub: 'energy', en: 'Barrel lid', it: 'Coperchio del bariletto', code: '182', plate: `${CT} pos. 12, p. 10`, at: A('barrel'), depth: [4.38, 4.49], m: 'steel', dim: { diameter: 12.64 }, order: 42, arbor: 'barrelDrum', link: ['barrelDrum'],
    what: t('Closes the barrel and guides the arbor.', 'Chiude il bariletto e guida l’albero.') },
  { id: 'mainspring', sub: 'energy', en: 'Mainspring', it: 'Molla motrice', code: '771', plate: `${CT} pos. 12, p. 10`, at: A('barrel'), depth: [2.62, 4.32], m: 'spring', dim: { stripThickness: 0.1 }, order: 43, k: 'VRE', link: ['barrelDrum', 'barrelArbor'],
    what: t('Stores the energy: 48 hours guaranteed, 54 typical. Its outer end slips along the wall when it is fully wound. Thickness and number of coils of the model are estimates.', 'Accumula l’energia: 48 ore garantite, 54 tipiche. A carica completa l’estremità esterna slitta lungo la parete. Spessore e numero di spire del modello sono stime.') },
  { id: 'barrelArbor', sub: 'energy', en: 'Barrel arbor', it: 'Albero del bariletto', code: '195', plate: `${CT} pos. 12, p. 10`, at: A('barrel'), depth: [1.32, 5.11], m: 'steel', dim: { diameter: 2.4 }, order: 43, arbor: 'barrelArbor', link: ['mainspring', 'ratchetWheel'],
    what: t('Hooks the inner end of the mainspring. It turns only while the watch is being wound.', 'Aggancia l’estremità interna della molla. Gira solo durante la carica.') },
  { id: 'ratchetWheel', sub: 'energy', en: 'Ratchet wheel', it: 'Rocchetto', code: '415', plate: `${CT} pos. 23, p. 12`, at: A('barrel'), depth: 'ratchetWheel', m: 'satin', gear: 'ratchet', order: 30, arbor: 'barrelArbor', k: 'VVR', link: ['barrelArbor', 'crownWheel', 'ratchetDriverWheel', 'clickSpring', 'ratchetScrew'],
    what: t('Square-holed wheel on the barrel arbor: crown and rotor both wind the spring through it.', 'Ruota con foro quadro sull’albero del bariletto: corona e rotore caricano la molla passando da qui.') },
  { id: 'clickSpring', sub: 'energy', en: 'Click spring', it: 'Cricco a molla', code: '434', plate: `${CT} pos. 20, p. 12`, at: PLACES.clickSpring, depth: [4.86, 5.06], m: 'spring', order: 33, k: 'VRE', link: ['ratchetWheel', 'barrelBridge'],
    what: t('Click and spring in one bent strip: its tip lets the ratchet wheel turn when winding and stops it from turning back.', 'Cricco e molla in un’unica lamina piegata: la punta lascia girare il rocchetto durante la carica e gli impedisce di tornare indietro.') },
  { id: 'crownWheel', sub: 'energy', en: 'Crown wheel', it: 'Ruota di corona', code: '420', plate: `${CT} pos. 21, p. 12`, at: A('crownWheel'), depth: 'crownWheel', m: 'satin', gear: 'crownWheel', order: 32, arbor: 'crownWheel', k: 'VVR', link: ['windingPinion', 'ratchetWheel', 'crownWheelCore'],
    what: t('Turns the movement of the crown by 90 degrees and passes it to the ratchet wheel.', 'Trasforma la rotazione della corona di 90 gradi e la passa al rocchetto.') },
  { id: 'crownWheelCore', sub: 'energy', en: 'Crown wheel core', it: 'Nucleo della ruota di corona', code: '423', plate: `${CT} pos. 22, p. 12`, at: A('crownWheel'), depth: [4.67, 6.5], m: 'steel', dim: { diameter: 6.04 }, order: 31, link: ['crownWheel', 'camAssembly', 'camScrew', 'crownWheelCoreScrew1', 'crownWheelCoreScrew2'],
    what: t('Fixed disc on which the crown wheel turns. Its central post is also the axis of the chronograph cam.', 'Disco fisso su cui gira la ruota di corona. Il suo perno centrale è anche l’asse della camma del cronografo.') },
];

const train: Row[] = [
  { id: 'greatWheel', sub: 'train', en: 'Great wheel', it: 'Grande ruota', code: '201/1', plate: `${CT} pos. 16, p. 10`, at: A('great'), depth: [1.33, 5.05], m: 'brass', gear: 'greatWheel', dim: { pinionTeeth: 17 }, order: 38, arbor: 'great', k: 'VVR', link: ['barrelDrum', 'thirdWheel', 'drivingPinion'],
    what: t('First wheel after the barrel. It is off-centre and turns 1.2 times an hour, not once. Its height between plate and barrel is a reconstruction.', 'Prima ruota dopo il bariletto. È fuori centro e fa 1,2 giri all’ora, non uno. La sua quota fra platina e bariletto è una ricostruzione.') },
  { id: 'thirdWheel', sub: 'train', en: 'Third wheel', it: 'Terza ruota', code: '210', plate: `${CT} pos. 15, p. 10`, at: A('third'), depth: [1.58, 5.05], m: 'brass', gear: 'thirdWheel', dim: { pinionTeeth: 12 }, order: 39, arbor: 'third', k: 'VVR', link: ['greatWheel', 'secondsWheel'],
    what: t('Raises the speed between the great wheel and the seconds wheel.', 'Aumenta la velocità fra la grande ruota e la ruota dei secondi.') },
  { id: 'secondsWheel', sub: 'train', en: 'Seconds wheel', it: 'Ruota dei secondi', code: '224', plate: `${CT} pos. 14, p. 10`, at: A('seconds'), depth: [-HAND_HEIGHTS.counterAbove, 5.11], m: 'brass', gear: 'secondsWheel', dim: { pinionTeeth: 9, length: HAND_HEIGHTS.secondsLength }, order: 40, arbor: 'seconds', k: 'VVR', link: ['thirdWheel', 'escapeWheel', 'oscillatingPinion', 'smallSecondHand'],
    what: t('One turn a minute. Its long arbor reaches the dial at 9 o’clock; its teeth also drive the oscillating pinion of the chronograph.', 'Un giro al minuto. Il suo lungo albero arriva al quadrante a ore 9; i suoi denti muovono anche il pignone oscillante del cronografo.') },
  { id: 'stopLever', sub: 'keyless', en: 'Stop lever', it: 'Leva di arresto', code: '9433', plate: `${CT} pos. 17, p. 10`, at: PLACES.stopLever, depth: 'stopLever', m: 'steel', dim: { length: 11.6 }, order: 37, k: 'VEE', link: ['balanceWheel', 'yoke'],
    what: t('With the crown pulled fully out it touches the balance rim and stops the watch, so the time can be set to the second. Path and pivot are estimates.', 'Con la corona tutta estratta tocca la corona del bilanciere e ferma l’orologio, per regolare l’ora al secondo. Percorso e perno sono stime.') },
];

const escapement: Row[] = [
  { id: 'escapeWheel', sub: 'escapement', en: 'Escape wheel', it: 'Ruota di scappamento', code: '705', plate: `${CT} pos. 13, p. 10`, at: A('escape'), depth: [1.58, 5.05], m: 'steel', teeth: 20, dim: { pinionTeeth: 10 }, order: 41, arbor: 'escape', k: 'VVR', link: ['secondsWheel', 'palletStoneEntry', 'palletStoneExit'],
    what: t('Twenty club-shaped teeth: at each beat one of them gives a push to the pallet fork.', 'Venti denti a mazza: a ogni battito uno di essi dà una spinta all’ancora.') },
  { id: 'palletFork', sub: 'escapement', en: 'Pallet fork', it: 'Ancora', code: '710', plate: `${CT} pos. 24, p. 14`, at: A('pallet'), depth: [1.62, 3.05], m: 'steel', order: 32, arbor: 'fork', k: 'VVR', link: ['palletStoneEntry', 'palletStoneExit', 'impulseJewel', 'palletBridge'],
    what: t('Locks and frees the escape wheel eight times a second and passes its push to the balance.', 'Blocca e libera la ruota di scappamento otto volte al secondo e ne passa la spinta al bilanciere.') },
  ...(['Entry', 'Exit'] as const).map((n): Row => ({ id: `palletStone${n}`, sub: 'escapement', en: `${n} pallet stone`, it: n === 'Entry' ? 'Paletta di entrata' : 'Paletta di uscita', plate: `${CT} pos. 24, p. 14`, at: A('pallet'), depth: [2.18, 2.44], m: 'ruby', dim: { length: 0.85 }, order: 32, arbor: 'fork', k: 'VRR', jewels: 1, link: ['palletFork', 'escapeWheel'],
    what: t('Ruby block on which the teeth of the escape wheel lock and slide.', 'Blocchetto di rubino su cui i denti della ruota di scappamento si fermano e scivolano.') })),
];

const regulator: Row[] = [
  { id: 'balanceWheel', sub: 'regulator', en: 'Balance wheel', it: 'Bilanciere', code: '721', plate: `${CT} pos. 26, p. 14`, at: A('balance'), depth: 'balanceWheel', m: 'balanceAlloy', dim: { outerDiameter: BALANCE.outerRadius * 2, arms: BALANCE.arms }, order: 28, arbor: 'balance', k: 'VVR', link: ['balanceStaff', 'hairspring', 'stopLever'],
    what: t(`Smooth ring with three arms: it swings ${DOCUMENTED.vph.toLocaleString('en')} times an hour and measures the time.`, `Anello liscio a tre razze: compie ${DOCUMENTED.vph.toLocaleString('it')} oscillazioni semplici all’ora e misura il tempo.`) },
  { id: 'balanceStaff', sub: 'regulator', en: 'Balance staff', it: 'Asse del bilanciere', code: '728', plate: `${CT} pos. 26, p. 14`, at: A('balance'), depth: [1.62, 4.62], m: 'steel', dim: { pivotDiameter: 0.1 }, order: 28, arbor: 'balance', k: 'VVE', link: ['balanceWheel', 'rollerTable', 'upperShock', 'lowerShock'],
    what: t('Axis of the balance; its two thin pivots run in the shock absorbers.', 'Asse del bilanciere; i suoi due perni sottili girano negli antiurto.') },
  { id: 'rollerTable', sub: 'regulator', en: 'Double roller', it: 'Doppio disco', code: '730', plate: `${CT} pos. 26, p. 14`, at: A('balance'), depth: [2.03, 2.64], m: 'polished', dim: { diameter: 1.64 }, order: 28, arbor: 'balance', k: 'VVE', link: ['balanceStaff', 'impulseJewel', 'palletFork'],
    what: t('Large disc for the impulse jewel, small notched disc for safety: the fork cannot cross at the wrong moment.', 'Disco grande per l’ellisse, disco piccolo con intaglio per la sicurezza: l’ancora non può scavalcare al momento sbagliato.') },
  { id: 'impulseJewel', sub: 'regulator', en: 'Impulse jewel', it: 'Ellisse', plate: `${CT} pos. 26, p. 14`, at: A('balance'), depth: [2.17, 2.55], m: 'ruby', dim: { width: 0.24 }, order: 28, arbor: 'balance', k: 'VRE', jewels: 1, link: ['rollerTable', 'palletFork'],
    what: t('Ruby pin that enters the fork, frees it and receives the push.', 'Perno di rubino che entra nella forchetta, la libera e ne riceve la spinta.') },
  { id: 'hairspring', sub: 'regulator', en: 'Hairspring', it: 'Spirale', code: '721', plate: `${CT} pos. 26, p. 14`, at: A('balance'), depth: 'hairspring', m: 'blued', dim: { outerDiameter: HAIRSPRING.outerRadius * 2, coils: HAIRSPRING.turns }, order: 28, k: 'VVE', link: ['balanceStaff', 'stud', 'regulator'],
    what: t('Thin spiral spring that brings the balance back at each swing. From the stud it winds inwards clockwise, seen from the caseback. The number of coils is an estimate.', 'Sottile molla a spirale che riporta indietro il bilanciere a ogni oscillazione. Dal pitone si avvolge verso l’interno in senso orario, vista dal fondello. Il numero di spire è una stima.') },
  { id: 'stud', sub: 'regulator', en: 'Hairspring stud', it: 'Pitone', plate: `${CT} pos. 26, p. 14`, at: A('balance'), depth: [3.9, 5], m: 'steel', dim: { diameter: 0.42 }, order: 28, k: 'VRE', link: ['hairspring', 'studSupport'],
    what: t('Fixes the outer end of the hairspring.', 'Fissa l’estremità esterna della spirale.') },
  { id: 'studSupport', sub: 'regulator', en: 'Stud support', it: 'Porta-pitone', code: '375', plate: `${CT} pos. 27-2, p. 14`, at: A('balance'), depth: [4.79, 4.87], m: 'steel', order: 26, k: 'VVR', link: ['stud', 'balanceBridge'],
    what: t('Mobile ring that carries the stud: turning it puts the balance in beat.', 'Anello mobile che porta il pitone: ruotandolo si mette in battuta il bilanciere.') },
  { id: 'regulator', sub: 'regulator', en: 'Regulator', it: 'Racchetta', code: '303/5', plate: `${CT} pos. 27-3, p. 14`, at: A('balance'), depth: [3.93, 5.05], m: 'steel', order: 25, k: 'VVR', link: ['hairspring', 'regulatorPointer'],
    what: t('Ring with a brass block and two pins around the last arc of the hairspring: turning it changes the length that works, hence the rate.', 'Anello con un blocchetto di ottone e due spine attorno all’ultimo arco della spirale: ruotandolo cambia la lunghezza che lavora, quindi la marcia.') },
  { id: 'regulatorPointer', sub: 'regulator', en: 'Regulator pointer', it: 'Indice della racchetta', code: '303/5', plate: `${CT} pos. 27-4, p. 14`, at: A('balance'), depth: [4.97, 5.05], m: 'steel', order: 24, k: 'VVR', link: ['regulator', 'regulatorCorrector'],
    what: t('Ring with the plus and minus scale and a slotted arm: the pin of the index lever moves it, and it turns the regulator.', 'Anello con la scala + e − e un braccio a forcella: lo muove il perno dell’asta, e fa ruotare la racchetta.') },
  { id: 'regulatorCorrector', sub: 'regulator', en: 'Regulator corrector (index lever)', it: 'Correttore della racchetta (asta)', code: '358', plate: `${CT} pos. 27-5, p. 14`, at: [AXES.balance[0] + REGULATOR.axis[0], AXES.balance[1] + REGULATOR.axis[1]], depth: [4.5, 5.16], m: 'polished', order: 23, k: 'VVR', link: ['regulatorPointer', 'balanceBridge'],
    what: t('Small lever for the fine adjustment of the rate: it is pushed along the scale with a tool. It has no screw; its pin, off its axis, moves the regulator by a very small angle.', 'Piccola asta per la regolazione fine della marcia: si spinge lungo la scala con un utensile. Non ha viti; il suo perno, fuori dal centro, sposta la racchetta di un angolo piccolissimo.') },
  { id: 'upperShock', sub: 'regulator', en: 'Upper shock absorber', it: 'Antiurto superiore', code: '3024', plate: `${CT} pos. 27-6, p. 14`, at: A('balance'), depth: [4.32, 5.0], m: 'polished', dim: { outerDiameter: 1.94 }, order: 22, k: 'VVE', jewels: 2, link: ['balanceBridge', 'balanceStaff'],
    what: t(`Incabloc setting with a pierced jewel, a cap jewel and a spring: in a shock the jewels move and the pivot does not break.${JEWEL_NOTE.en}`, `Castone Incabloc con rubino forato, controperno e molla: in caso di urto i rubini cedono e il perno non si rompe.${JEWEL_NOTE.it}`) },
  { id: 'lowerShock', sub: 'regulator', en: 'Lower shock absorber', it: 'Antiurto inferiore', code: '3025', plate: `${CT} pos. 1-2, p. 6`, at: A('balance'), depth: [1.31, 1.92], m: 'polished', dim: { outerDiameter: 1.8 }, order: 30, side: 1, k: 'VVE', jewels: 2, link: ['mainPlate', 'balanceStaff'],
    what: t(`Same device for the dial-side pivot of the balance.${JEWEL_NOTE.en}`, `Lo stesso dispositivo per il perno del bilanciere sul lato quadrante.${JEWEL_NOTE.it}`) },
];

const automatic: Row[] = [
  { id: 'rotor', sub: 'automatic', en: 'Oscillating weight', it: 'Massa oscillante', code: '1143/1', plate: `${CT} pos. 48-1, p. 24`, at: O, depth: [6.12, 7.86], m: 'satin', dim: { outerDiameter: 29.6 }, order: 3, arbor: 'rotor', k: 'VVR', link: ['ballBearing', 'rotorBolt', 'rotorScrew'],
    what: t('Heavy half ring that turns as the wrist moves. Only one direction winds the spring; in the other it spins freely.', 'Mezzo anello pesante che gira con i movimenti del polso. Solo un verso carica la molla; nell’altro gira a vuoto.') },
  { id: 'ballBearing', sub: 'automatic', en: 'Ball bearing with rotor gear', it: 'Cuscinetto a sfere con ruota dentata', code: '1497', plate: `${CT} pos. 48-2, p. 24`, at: O, depth: [6.54, 7.6], m: 'steel', gear: 'rotorGear', dim: { outerDiameter: 5.24, balls: 7 }, order: 4, arbor: 'rotor', k: 'VVE', link: ['rotor', 'reverserWheel', 'autoBridge', 'rotorScrew'],
    what: t('The outer race turns with the rotor and carries the first gear of the winding train. The number of balls is an estimate.', 'L’anello esterno gira con il rotore e porta il primo ingranaggio della carica. Il numero di sfere è una stima.') },
  { id: 'rotorBolt', sub: 'automatic', en: 'Oscillating weight bolt', it: 'Ghiera del rotore', code: '1491', plate: `${CT} pos. 48-3, p. 24`, at: O, depth: [7.36, 7.5], m: 'polished', dim: { outerDiameter: 7.1 }, order: 2, arbor: 'rotor', k: 'VVR', link: ['rotor', 'ballBearing'],
    what: t('Notched ring that locks the weight on its bearing.', 'Anello con intagli che blocca la massa sul cuscinetto.') },
  { id: 'reverserWheel', sub: 'automatic', en: 'Reversing wheel', it: 'Ruota di inversione', code: '1535', plate: `${CT} pos. 43, p. 20`, at: A('reverser'), depth: [5.24, 6.98], m: 'nickelBrass', gear: 'reverserGear', dim: { pinionTeeth: 11 }, order: 10, arbor: 'reverserPinion', k: 'VVE', link: ['ballBearing', 'reductionWheel', 'stopClick'],
    what: t('Gear and pinion joined by small clicks: they turn together in the winding direction and separate in the other one.', 'Ruota e pignone uniti da piccoli cricchi: girano insieme nel verso di carica e si separano nell’altro.') },
  { id: 'reductionWheel', sub: 'automatic', en: 'Reduction wheel', it: 'Ruota di riduzione', code: '1481', plate: `${CT} pos. 41, p. 20`, at: A('reduction'), depth: [5.29, 7], m: 'nickelBrass', gear: 'reductionWheel', dim: { pinionTeeth: 10 }, order: 12, arbor: 'reduction', k: 'VVR', link: ['reverserWheel', 'ratchetDriverWheel'],
    what: t('Slows the motion down: less speed, more force on the mainspring.', 'Rallenta il moto: meno velocità, più forza sulla molla.') },
  { id: 'ratchetDriverWheel', sub: 'automatic', en: 'Ratchet driving wheel', it: 'Ruota conduttrice del rocchetto', code: '1482', plate: `${CT} pos. 31, p. 16`, at: A('ratchetDriver'), depth: [4.55, 5.82], m: 'redAnodised', gear: 'ratchetDriverWheel', dim: { pinionTeeth: 7 }, order: 22, arbor: 'ratchetDriver', k: 'VVR', link: ['reductionWheel', 'ratchetWheel'],
    what: t('Last wheel of the automatic winding; the red colour is the one of ETA’s drawing.', 'Ultima ruota della carica automatica; il colore rosso è quello del disegno di ETA.') },
  { id: 'stopClick', sub: 'automatic', en: 'Stop click', it: 'Cricco d’arresto', code: '1428', plate: `${CT} pos. 34-2, p. 18`, at: STOP_CLICK, depth: [6.25, 6.42], m: 'spring', order: 18, k: 'VRE', link: ['reverserWheel', 'chronoBridge'],
    what: t('Thin blade that stops the reversing wheel from turning back.', 'Lamina sottile che impedisce alla ruota di inversione di tornare indietro.') },
];

const STEM: [number, number, number] = [1, 0, 0];
const keyless: Row[] = [
  { id: 'stem', sub: 'keyless', en: 'Winding stem', it: 'Albero di carica', code: '401', plate: `${CT} pos. 4, p. 6`, at: [12, 0], depth: [2.4, 3.6], m: 'steel', dim: { diameter: 1.2, length: 9.9 }, order: 29, arbor: 'stem', k: 'VVR', explode: STEM, link: ['crown', 'slidingPinion', 'windingPinion', 'settingLever'],
    what: t('Axis of the crown. Three positions: winding, quick correction of day and date, time setting.', 'Asse della corona. Tre posizioni: carica, correzione rapida di giorno e data, regolazione dell’ora.') },
  { id: 'slidingPinion', sub: 'keyless', en: 'Sliding pinion', it: 'Pignone scorrevole', code: '407', plate: `${CT} pos. 3, p. 6`, at: [10, 0], depth: [2, 4], m: 'steel', dim: { diameter: 2 }, order: 28, arbor: 'slidingPinion', k: 'VRR', explode: STEM, link: ['stem', 'windingPinion', 'yoke', 'settingIntermediate'],
    what: t('Slides along the square of the stem: outwards it winds, inwards it drives the setting wheels.', 'Scorre sul quadro dell’albero: verso l’esterno carica, verso l’interno muove le ruote di regolazione.') },
  { id: 'windingPinion', sub: 'keyless', en: 'Winding pinion', it: 'Pignone di carica', code: '410', plate: `${CT} pos. 2, p. 6`, at: [12, 0], depth: [1.18, 4.82], m: 'steel', gear: 'windingPinion', order: 28, arbor: 'windingPinion', k: 'VRE', explode: STEM, link: ['slidingPinion', 'crownWheel', 'stem'],
    what: t('Turns freely on the stem and drives the crown wheel when the sliding pinion holds it.', 'Gira libero sull’albero e muove la ruota di corona quando il pignone scorrevole lo aggancia.') },
  { id: 'settingLever', sub: 'keyless', en: 'Setting lever', it: 'Tiretto', code: '443/1', plate: `${CT} pos. 5, p. 8`, at: PLACES.settingLever, depth: [1.34, 5.1], m: 'steel', order: 28, side: 1, k: 'VRE', link: ['stem', 'yoke', 'settingLeverJumper'],
    what: t('Follows the crown when it is pulled: its pin sits in the groove of the stem. Pressing its long post from the caseback frees the stem.', 'Segue la corona quando viene estratta: il suo perno sta nella gola dell’albero. Premendo il lungo perno dal lato fondello si libera l’albero.') },
  { id: 'yoke', sub: 'keyless', en: 'Yoke', it: 'Bascula', code: '435', plate: `${CT} pos. 6, p. 8`, at: PLACES.yoke, depth: 'yoke', m: 'steel', order: 27, side: 1, k: 'VRE', link: ['slidingPinion', 'settingLever', 'yokeSpring'],
    what: t('Moves the sliding pinion between the winding and the setting position.', 'Sposta il pignone scorrevole fra la posizione di carica e quella di regolazione.') },
  { id: 'yokeSpring', sub: 'keyless', en: 'Yoke spring', it: 'Molla della bascula', code: '440', plate: `${CT} pos. 7, p. 8`, at: YOKE_SPRING_SCREW, depth: [2.2, 2.34], m: 'spring', order: 27, side: 1, k: 'VRR', link: ['yoke', 'rockingBar', 'yokeSpringScrew'],
    what: t('Two elastic arms: one brings back the yoke, the other the rocking bar.', 'Due bracci elastici: uno riporta la bascula, l’altro la leva dei rinvii.') },
  { id: 'rockingBar', sub: 'keyless', en: 'Rocking bar', it: 'Bilico dei rinvii', code: '437', plate: `${CT} pos. 8, p. 8`, at: PLACES.rockingBar, depth: 'rockingBar', m: 'steel', order: 26, side: 1, k: 'VEE', link: ['settingIntermediate', 'yokeSpring'],
    what: t('Carries the intermediate wheel and tips it towards the corrector or towards the setting wheel. Its pivot is an estimate.', 'Porta la ruota intermedia e la inclina verso il correttore o verso la ruota di regolazione. La posizione del perno è una stima.') },
  { id: 'settingWheel', sub: 'keyless', en: 'Setting wheel', it: 'Rinvio', code: '450', plate: `${CT} pos. 9, p. 8`, at: A('settingWheel'), depth: 'settingWheel', m: 'steel', gear: 'settingWheel', order: 25, side: 1, arbor: 'settingWheel', k: 'VRR', link: ['settingIntermediate', 'cannonPinion'],
    what: t('Always in mesh with the cannon pinion: it sets the hands.', 'Sempre in presa con la calzante: regola le lancette.') },
  { id: 'settingIntermediate', sub: 'keyless', en: 'Intermediate setting wheel', it: 'Rinvio intermedio', code: '453', plate: `${CT} pos. 10, p. 8`, at: A('settingIntermediate'), depth: [1.7, 2.15], m: 'steel', gear: 'settingIntermediate', order: 25, side: 1, arbor: 'settingIntermediate', k: 'VRR', link: ['slidingPinion', 'settingWheel', 'rockingBar', 'doubleCorrector'],
    what: t('Receives the rotation of the crown and passes it to the setting wheel or to the calendar corrector.', 'Riceve la rotazione della corona e la passa alla ruota di regolazione o al correttore del calendario.') },
  { id: 'settingLeverJumper', sub: 'keyless', en: 'Setting lever jumper', it: 'Saltarello del tiretto', code: '445', plate: `${CT} pos. 11, p. 8`, at: O, depth: 'settingLeverJumper', m: 'steel', order: 24, side: 1, k: 'VRE', link: ['settingLever', 'settingWheel', 'settingLeverJumperScrew1', 'settingLeverJumperScrew2'],
    what: t('Cover of the keyless works; its long elastic arm gives the three clicks of the crown.', 'Coperchio del meccanismo di corona; il suo lungo braccio elastico dà i tre scatti della corona.') },
];

const motion: Row[] = [
  { id: 'drivingPinion', sub: 'motion', en: 'Driving pinion', it: 'Calzante conduttrice', code: '240', plate: `${CT} pos. 49, p. 26`, at: A('great'), depth: 'drivingPinion', m: 'steel', gear: 'drivingPinion', order: 22, side: 1, arbor: 'drivingPinion', k: 'VVR', link: ['greatWheel', 'minuteWheel'],
    what: t('Held by friction on the great wheel arbor: it drives the hands, but slips when they are set.', 'Montata a frizione sull’albero della grande ruota: muove le lancette, ma slitta quando si regolano.') },
  { id: 'cannonPinion', sub: 'motion', en: 'Free cannon pinion', it: 'Calzante libera', code: '243', plate: `${CT} pos. 50, p. 26`, at: O, depth: [-HAND_HEIGHTS.cannonAbove, 2.1], m: 'steel', gear: 'cannonPinion', dim: { length: HAND_HEIGHTS.cannonLength, tubeDiameter: HAND_HEIGHTS.minuteFit }, order: 22, side: 1, arbor: 'cannon', k: 'VVR', link: ['minuteWheel', 'minuteHand', 'settingWheel'],
    what: t('One turn an hour: it carries the minute hand and turns loose around the centre tube.', 'Un giro all’ora: porta la lancetta dei minuti e gira libera attorno al tubo centrale.') },
  { id: 'minuteWheel', sub: 'motion', en: 'Minute wheel', it: 'Ruota di minuteria', code: '260', plate: `${CT} pos. 51, p. 26`, at: A('minuteWheel'), depth: [1.36, 1.85], m: 'nickelBrass', gear: 'minuteWheel', dim: { pinionTeeth: 10 }, order: 21, side: 1, arbor: 'minuteWheel', k: 'VVR', link: ['drivingPinion', 'cannonPinion', 'hourWheel'],
    what: t('Joins the driving pinion to the hands: it turns the cannon pinion and, through its small pinion, the hour wheel.', 'Collega la calzante conduttrice alle lancette: muove la calzante dei minuti e, col suo pignoncino, la ruota delle ore.') },
  { id: 'hourWheel', sub: 'motion', en: 'Hour wheel', it: 'Ruota delle ore', code: '255', plate: `${CT} pos. 53, p. 26`, at: O, depth: [-HAND_HEIGHTS.hourAbove, 1.6], m: 'nickelBrass', gear: 'hourWheel', dim: { length: HAND_HEIGHTS.hourLength, tubeDiameter: HAND_HEIGHTS.hourFit }, order: 20, side: 1, arbor: 'hour', k: 'VVR', link: ['minuteWheel', 'hourHand', 'interDateWheel'],
    what: t('One turn in twelve hours: it carries the hour hand and drives the calendar.', 'Un giro in dodici ore: porta la lancetta delle ore e muove il calendario.') },
];

const calendar: Row[] = [
  { id: 'interDateWheel', sub: 'calendar', en: 'Intermediate date wheel', it: 'Ruota intermedia del calendario', code: '2543', plate: `${CT} pos. 52, p. 26`, at: A('interDate'), depth: [1.02, 1.6], m: 'brass', gear: 'interDateWheel', dim: { pinionTeeth: 12 }, order: 21, side: 1, arbor: 'interDate', k: 'VVR', link: ['hourWheel', 'dateDriveWheel', 'dayDriveWheel'],
    what: t('Passes the motion of the hour wheel to both calendar wheels.', 'Passa il moto della ruota delle ore alle due ruote del calendario.') },
  { id: 'dateDriveWheel', sub: 'calendar', en: 'Date driving wheel', it: 'Ruota conduttrice della data', code: '2556', plate: `${CT} pos. 55, p. 26`, at: A('dateWheel'), depth: [0.52, 1.25], m: 'brass', gear: 'dateWheel', order: 19, side: 1, arbor: 'dateWheel', k: 'VVR', link: ['interDateWheel', 'dateDisc'],
    what: t('One turn a day: around midnight its finger pushes the date ring by one tooth.', 'Un giro al giorno: verso mezzanotte il suo dito spinge il disco della data di un dente.') },
  { id: 'dayDriveWheel', sub: 'calendar', en: 'Day driving wheel', it: 'Ruota conduttrice del giorno', code: '2560', plate: `${CT} pos. 54, p. 26`, at: A('dayWheel'), depth: [0.52, 1.25], m: 'brass', gear: 'dayWheel', order: 19, side: 1, arbor: 'dayWheel', k: 'VVR', link: ['interDateWheel', 'dayDisc'],
    what: t('One turn a day: its finger pushes the star of the day disc.', 'Un giro al giorno: il suo dito spinge la stella del disco dei giorni.') },
  { id: 'dateDisc', sub: 'calendar', en: 'Date indicator', it: 'Disco della data', code: '2557/1', plate: `${CT} pos. 62, p. 30`, at: O, depth: [0.34, 0.78], m: 'dateWhite', teeth: 31, dim: { outerDiameter: 22.7, innerDiameter: 16.64 }, order: 12, side: 1, arbor: 'dateRing', k: 'VVR', link: ['dateDriveWheel', 'dateJumper', 'doubleCorrector', 'calendarPlate'],
    what: t('Ring with 31 internal teeth and the numerals from 1 to 31. It turns clockwise, one step a day.', 'Anello con 31 denti interni e i numeri da 1 a 31. Gira in senso orario, un passo al giorno.') },
  { id: 'dayDisc', sub: 'calendar', en: 'Day indicator', it: 'Disco dei giorni', code: '2561/1', plate: `${CT} pos. 69, p. 32`, at: O, depth: [0.02, 0.78], m: 'dateWhite', teeth: 7, dim: { outerDiameter: 15.44 }, order: 5, side: 1, arbor: 'dayDisc', k: 'VRR', link: ['dayDriveWheel', 'dayJumper', 'doubleCorrector'],
    what: t('Disc with the days of the week over a seven-pointed star. It turns anticlockwise. The real one carries two languages; the model shows English only.', 'Disco con i giorni della settimana sopra una stella a sette punte. Gira in senso antiorario. Quello reale porta due lingue; il modello mostra solo l’inglese.') },
  { id: 'dateJumper', sub: 'calendar', en: 'Date jumper', it: 'Saltarello della data', code: '2576', plate: `${CT} pos. 63, p. 30`, at: PLACES.dateJumper, depth: 'jumpers', m: 'steel', order: 11, side: 1, k: 'VRE', link: ['dateDisc', 'jumperSpring', 'jumperPlate'],
    what: t('Falls between two teeth of the ring and centres the number in the window.', 'Cade fra due denti del disco e centra il numero nella finestrella.') },
  { id: 'dayJumper', sub: 'calendar', en: 'Day jumper', it: 'Saltarello dei giorni', code: '2577', plate: `${CT} pos. 64, p. 30`, at: PLACES.dayJumper, depth: 'jumpers', m: 'steel', order: 11, side: 1, k: 'VRE', link: ['dayDisc', 'jumperSpring', 'jumperPlate'],
    what: t('Does the same for the day disc.', 'Fa lo stesso per il disco dei giorni.') },
  { id: 'jumperSpring', sub: 'calendar', en: 'Jumpers spring', it: 'Molla dei saltarelli', code: '2611', plate: `${CT} pos. 65, p. 30`, at: PLACES.jumperSpring, depth: [0.6, 0.72], m: 'spring', dim: { wireDiameter: 0.1 }, order: 11, side: 1, k: 'VRE', link: ['dateJumper', 'dayJumper'],
    what: t('One bent wire that presses both jumpers.', 'Un solo filo piegato che preme entrambi i saltarelli.') },
  { id: 'doubleCorrector', sub: 'calendar', en: 'Double corrector', it: 'Correttore doppio', code: '2569', plate: `${CT} pos. 67, p. 32`, at: PLACES.corrector, depth: [0.36, 1.96], m: 'steel', teeth: 5, order: 8, side: 1, k: 'VRE', link: ['settingIntermediate', 'dateDisc', 'dayDisc', 'calendarPlate'],
    what: t('With the crown in the second position it tips one way for the date and the other way for the day. How far it tips is an estimate.', 'Con la corona nella seconda posizione si inclina da un lato per la data e dall’altro per il giorno. L’ampiezza del movimento è una stima.') },
];

const chronograph: Row[] = [
  { id: 'chronoWheel', sub: 'chronograph', en: 'Chronograph wheel', it: 'Ruota cronografica', code: '8000', plate: `${CT} pos. 37, p. 20`, at: O, depth: [-HAND_HEIGHTS.chronoAbove, HAND_HEIGHTS.chronoLength - HAND_HEIGHTS.chronoAbove], m: 'nickelBrass', gear: 'chronoWheel', dim: { length: HAND_HEIGHTS.chronoLength }, order: 15, arbor: 'chrono', k: 'VVR', link: ['oscillatingPinion', 'swingHammer', 'brakeLever', 'frictionSpring', 'minuteDriver', 'chronoSecondHand'], src: PATENT,
    what: t('Turns once a minute while the chronograph runs. Its arbor crosses the whole movement and carries the central seconds hand, a heart cam and the finger of the minute counter.', 'Fa un giro al minuto quando il cronografo è in marcia. Il suo albero attraversa tutto il movimento e porta la lancetta centrale, una camma a cuore e il dito del contatore dei minuti.') },
  { id: 'frictionSpring', sub: 'chronograph', en: 'Chronograph friction spring', it: 'Molla di frizione', code: '8290', plate: `${CT} pos. 32, p. 16`, at: O, depth: 'frictionSpring', m: 'spring', order: 22, k: 'VRR', link: ['chronoWheel'],
    what: t('Light brake under the chronograph wheel: it takes up the play of the teeth, so the hand does not tremble.', 'Freno leggero sotto la ruota cronografica: recupera il gioco dei denti, così la lancetta non trema.') },
  { id: 'oscillatingPinion', sub: 'chronograph', en: 'Oscillating pinion', it: 'Pignone oscillante', code: '8086', plate: `${CT} pos. 39, p. 20`, at: A('oscillating'), depth: [OSCILLATING.lowerPivot, OSCILLATING.lowerPivot], m: 'steel', gear: 'oscillatingUpper', dim: { lowerTeeth: 15, height: 3.96 }, order: 14, arbor: 'oscillating', k: 'VVR', link: ['secondsWheel', 'chronoWheel', 'clutchLever'], src: PATENT,
    what: t('Always turned by the seconds wheel. Its upper end leans a few tenths of a millimetre to mesh with the chronograph wheel: this is the coupling.', 'È sempre mosso dalla ruota dei secondi. L’estremità superiore si inclina di pochi decimi di millimetro per ingranare con la ruota cronografica: è questo l’innesto.') },
  { id: 'clutchLever', sub: 'chronograph', en: 'Clutch lever', it: 'Leva di innesto', code: '8080', plate: `${CT} pos. 40, p. 20`, at: L('clutchLever'), depth: 'clutchLever', m: 'steel', order: 13, k: 'VRR', link: ['oscillatingPinion', 'camAssembly', 'clutchSpring', 'clutchEccentric'], src: PATENT,
    what: t('Holds the upper pivot of the oscillating pinion and moves it in and out of mesh, following the middle level of the cam.', 'Regge il perno superiore del pignone oscillante e lo porta in presa o fuori presa, seguendo il livello intermedio della camma.') },
  { id: 'clutchSpring', sub: 'chronograph', en: 'Clutch spring', it: 'Molla di innesto', code: '8320', plate: `${CT} pos. 47, p. 22`, at: CLUTCH_SPRING_ANCHOR, depth: [5.95, 6.07], m: 'spring', dim: { wireDiameter: 0.12 }, order: 5, k: 'VRE', link: ['clutchLever', 'chronoBridge'],
    what: t('Bent wire that pushes the clutch lever towards the meshed position.', 'Filo piegato che spinge la leva di innesto verso la posizione di presa.') },
  { id: 'camAssembly', sub: 'chronograph', en: 'Chronograph cam', it: 'Camma del cronografo', code: '8171', plate: `${CT} pos. 29, p. 16`, at: LEVERS.camLower.pivot, depth: [5.42, 6.52], m: 'steel', order: 23, k: 'VVR', link: ['reverserLever', 'resetLever', 'camJumper', 'clutchLever', 'brakeLever', 'hammer', 'detentLever', 'camScrew'], src: PATENT,
    what: t('The memory of the chronograph: three plates riveted together that stop in three positions, reset, stopped and running. Every other lever reads its edge.', 'La memoria del cronografo: tre piastre rivettate che si fermano in tre posizioni, azzerato, fermo e in marcia. Tutte le altre leve ne leggono il bordo.') },
  { id: 'camJumper', sub: 'chronograph', en: 'Cam jumper', it: 'Saltarello della camma', code: '8356', plate: `${CT} pos. 28, p. 16`, at: L('camJumper'), depth: 'camJumper', m: 'spring', order: 24, k: 'VRR', link: ['camAssembly', 'barrelBridge'], src: PATENT,
    what: t('Elastic arm that falls into one of three notches and keeps the cam in place.', 'Braccio elastico che cade in una delle tre tacche e tiene ferma la camma.') },
  { id: 'brakeLever', sub: 'chronograph', en: 'Brake lever', it: 'Leva del freno', code: '8200', plate: `${CT} pos. 33, p. 16`, at: L('brake'), depth: 'brake', m: 'steel', order: 21, k: 'VRR', link: ['chronoWheel', 'camAssembly', 'brakeScrew'], src: PATENT,
    what: t('Rests on the chronograph wheel when the chronograph is stopped and holds the hand still. ETA calls it "lock"; its wire arm is its own spring.', 'Si appoggia sulla ruota cronografica quando il cronografo è fermo e blocca la lancetta. ETA la chiama "bloccatore"; il braccio di filo è la sua molla.') },
  { id: 'detentLever', sub: 'chronograph', en: 'Detent', it: 'Leva di sgancio del martello ore', code: '8660', plate: `${CT} pos. 30, p. 16`, at: L('detentLever'), depth: [1.12, 5.8], m: 'steel', order: 21, k: 'VRR', link: ['camAssembly', 'hourHammer', 'hourLock'], src: PATENT,
    what: t('A shaft through the whole movement: it carries the position of the cam to the dial side, where an eccentric pin moves the pivot of the hour hammer.', 'Un albero che attraversa tutto il movimento: porta la posizione della camma sul lato quadrante, dove un perno eccentrico sposta il fulcro del martello delle ore.') },
  { id: 'operatingLever', sub: 'chronograph', en: 'Operating lever, start and stop', it: 'Leva di comando, avvio e arresto', code: '8139', plate: `${CT} pos. 36, p. 18`, at: L('operatingLever'), depth: [4.2, 5.9], m: 'steel', order: 17, k: 'VRR', link: ['pusherStart', 'reverserLever', 'operatingSpring', 'operatingLeverScrew'], src: PATENT,
    what: t('Moved by the upper pusher. ETA lists it as "operating lever, 2 functions": the two functions are start and stop, given by the two beaks of its reverser. The reset lever is a different part.', 'Mossa dal pulsante superiore. ETA la elenca come "leva di comando, 2 funzioni": le due funzioni sono avvio e arresto, date dai due becchi del suo invertitore. La leva di azzeramento è un pezzo diverso.') },
  { id: 'reverserLever', sub: 'chronograph', en: 'Reverser', it: 'Invertitore', plate: `${CT} pos. 36, p. 18`, at: L('reverser'), depth: 'reverser', m: 'steel', order: 16, k: 'VRR', link: ['operatingLever', 'camAssembly'], src: PATENT,
    what: t('Small two-beaked piece hinged on the operating lever: at each push it turns the cam the other way, first start, then stop. ETA supplies it with the lever.', 'Piccolo pezzo a due becchi incernierato sulla leva di comando: a ogni pressione gira la camma dall’altra parte, prima avvio, poi arresto. ETA lo fornisce con la leva.') },
  { id: 'operatingSpring', sub: 'chronograph', en: 'Operating lever spring', it: 'Molla della leva di comando', code: '8335', plate: `${CT} pos. 35, p. 18`, at: OPERATING_SPRING_ANCHOR, depth: [5.145, 5.225], m: 'spring', order: 18, k: 'VRE', link: ['operatingLever', 'barrelBridge'],
    what: t('Returns the operating lever after each push.', 'Riporta indietro la leva di comando dopo ogni pressione.') },
  { id: 'resetLever', sub: 'chronograph', en: 'Reset lever', it: 'Leva di azzeramento', plate: 'CT rev. 09 p. 6, on part 18', at: L('resetLever'), depth: [1.16, 5.62], m: 'steel', order: 24, k: 'RRR', link: ['pusherReset', 'camAssembly', 'hourResetLever', 'barrelBridge'], src: PATENT,
    what: t('Moved by the lower pusher. It turns the cam from stopped to reset. While the chronograph runs its arm passes in front of the cam without touching it, and nothing happens. ETA lists no separate number: its plan view shows it mounted on the barrel bridge. The outline comes from the patent.', 'Mossa dal pulsante inferiore. Porta la camma da fermo ad azzerato. Con il cronografo in marcia il suo braccio passa davanti alla camma senza toccarla, e non succede nulla. ETA non le dà un numero proprio: la vista in pianta la mostra montata sul ponte del bariletto. La forma viene dal brevetto.') },
  { id: 'hammer', sub: 'chronograph', en: 'Hammer', it: 'Martello', code: '8220', plate: `${CT} pos. 42, p. 20`, at: L('hammer'), depth: 'hammer', m: 'steel', order: 11, k: 'VRR', link: ['swingHammer', 'camAssembly', 'hammerSpring', 'chronoBridge'], src: PATENT,
    what: t('Arm held up by the top level of the cam. In the reset position the cam lets it fall.', 'Braccio tenuto sollevato dal livello superiore della camma. Nella posizione di azzeramento la camma lo lascia cadere.') },
  { id: 'swingHammer', sub: 'chronograph', en: 'Double hammer', it: 'Martello doppio', plate: `${CT} pos. 42, p. 20`, at: SWING_JOINT, depth: 'swingHammer', m: 'steel', order: 12, k: 'VRR', link: ['hammer', 'chronoWheel', 'minuteCounterWheel'], src: PATENT,
    what: t('Two flat faces on one piece that swings on the hammer: it settles by itself on both heart cams and brings seconds and minutes to zero together. ETA supplies it with the hammer.', 'Due facce piane su un solo pezzo che oscilla sul martello: si assesta da sé sulle due camme a cuore e riporta insieme a zero secondi e minuti. ETA lo fornisce con il martello.') },
  { id: 'hammerSpring', sub: 'chronograph', en: 'Hammer spring', it: 'Molla del martello', code: '8350', plate: `${CT} pos. 45, p. 22`, at: HAMMER_SPRING_FOOT, depth: 'hammerSpring', m: 'spring', order: 6, k: 'VEE', link: ['hammer', 'chronoBridge'], src: PATENT,
    what: t('Large curved blade that drives the hammer onto the heart cams. Its height in the movement is an estimate.', 'Grande lamina curva che spinge il martello contro le camme a cuore. La sua quota nel movimento è una stima.') },
  { id: 'minuteDriver', sub: 'chronograph', en: 'Minute counter driving wheel', it: 'Ruota conduttrice dei minuti', code: '8062', plate: `${CT} pos. 19, p. 12`, at: A('minuteDriver'), depth: 'minuteDriver', m: 'steel', gear: 'minuteDriver', order: 33, arbor: 'minuteDriver', k: 'VVR', jewels: 1, link: ['chronoWheel', 'minuteCounterWheel'],
    what: t('Idler with a ruby bearing: once a minute the finger of the chronograph arbor pushes it by one tooth.', 'Rinvio con cuscinetto di rubino: una volta al minuto il dito dell’albero cronografico lo spinge di un dente.') },
  { id: 'minuteCounterWheel', sub: 'chronograph', en: 'Minute counting wheel', it: 'Ruota contatrice dei minuti', code: '8020', plate: `${CT} pos. 38, p. 20`, at: A('minuteCounter'), depth: [-HAND_HEIGHTS.counterAbove, 6.81], m: 'brass', gear: 'minuteCounter', dim: { length: HAND_HEIGHTS.minuteCounterLength }, order: 14, arbor: 'minuteCounter', k: 'VVR', link: ['minuteDriver', 'minuteJumper', 'swingHammer', 'minuteCounterHand'], src: PATENT,
    what: t('Thirty teeth, one a minute: it carries the hand at 12 o’clock and its own heart cam.', 'Trenta denti, uno al minuto: porta la lancetta a ore 12 e la propria camma a cuore.') },
  { id: 'minuteJumper', sub: 'chronograph', en: 'Minute counter jumper', it: 'Saltarello del contatore dei minuti', code: '8270', plate: `${CT} pos. 46, p. 22`, at: MINUTE_JUMPER.screw, depth: 'minuteJumper', m: 'spring', order: 6, k: 'VRR', link: ['minuteCounterWheel', 'minuteJumperEccentric', 'minuteJumperScrew'], src: PATENT,
    what: t('Thin blade that makes the minute hand jump and keeps it on the mark.', 'Lamina sottile che fa scattare la lancetta dei minuti e la tiene sul segno.') },
  { id: 'hourClutchWheel', sub: 'chronograph', en: 'Hour counting wheel, driven part', it: 'Ruota contatrice delle ore, parte condotta', code: '8600', plate: `${CT} pos. 56, p. 28`, at: A('hourCounter'), depth: 'hourClutchWheel', m: 'brass', gear: 'hourClutch', order: 18, side: 1, arbor: 'hourClutch', k: 'VVR', link: ['barrelDrum', 'hourCounterArbor'], src: PATENT,
    what: t('Always turned by the barrel, once in twelve hours. A friction spring joins it to the arbor of the hand.', 'Sempre mossa dal bariletto, un giro in dodici ore. Una molla di frizione la unisce all’albero della lancetta.') },
  { id: 'hourCounterArbor', sub: 'chronograph', en: 'Hour counting wheel, arbor and heart', it: 'Ruota contatrice delle ore, albero e cuore', code: '8600', plate: `${CT} pos. 56, p. 28`, at: A('hourCounter'), depth: [-HAND_HEIGHTS.counterAbove, 2.08], m: 'steel', dim: { length: HAND_HEIGHTS.hourCounterLength, ratchetDiameter: 5.6 }, order: 17, side: 1, arbor: 'hourCounter', k: 'VVR', link: ['hourClutchWheel', 'hourLock', 'hourHammer', 'hourCounterHand'], src: PATENT,
    what: t('Carries the hand at 6 o’clock, a finely toothed disc for the lock and a heart cam. When the lock holds it, the driven wheel slips underneath.', 'Porta la lancetta a ore 6, un disco a dentatura fine per il bloccatore e una camma a cuore. Quando il bloccatore la tiene, la ruota condotta slitta sotto di essa.') },
  { id: 'hourHammer', sub: 'chronograph', en: 'Hour hammer', it: 'Martello delle ore', code: '8680', plate: `${CT} pos. 58, p. 28`, at: L('hourHammer'), depth: 'hourHammer', m: 'steel', order: 16, side: 1, k: 'VRR', link: ['hourCounterArbor', 'hourResetLever', 'hourLock', 'detentLever', 'hourSpring'], src: PATENT,
    what: t('Strikes the heart of the hour counter while the lower pusher is held, then its spring takes it away.', 'Colpisce il cuore del contatore delle ore finché il pulsante inferiore è premuto, poi la molla lo allontana.') },
  { id: 'hourLock', sub: 'chronograph', en: 'Hour counter lock', it: 'Bloccatore del contatore delle ore', code: '8690', plate: `${CT} pos. 59, p. 28`, at: L('hourLock'), depth: 'hourLock', m: 'steel', order: 15, side: 1, k: 'VRR', link: ['hourCounterArbor', 'hourHammer'], src: PATENT,
    what: t('Holds the hour hand still when the chronograph is stopped.', 'Tiene ferma la lancetta delle ore quando il cronografo è fermo.') },
  { id: 'hourResetLever', sub: 'chronograph', en: 'Hour hammer operating lever', it: 'Leva di comando del martello delle ore', code: '8670', plate: `${CT} pos. 57, p. 28`, at: L('hourResetLever'), depth: 'hourResetLever', m: 'steel', order: 16, side: 1, k: 'VRR', link: ['resetLever', 'hourHammer', 'hourSpring'], src: PATENT,
    what: t('Takes the push of the reset lever to the dial side. While running it misses the nose of the hammer.', 'Porta la spinta della leva di azzeramento sul lato quadrante. In marcia manca il naso del martello.') },
  { id: 'hourSpring', sub: 'chronograph', en: 'Hour hammer spring', it: 'Molla del martello delle ore', code: '8730', plate: `${CT} pos. 60, p. 28`, at: HOUR_SPRING.coil, depth: [1.17, 1.41], m: 'spring', dim: { wireDiameter: 0.14 }, order: 15, side: 1, k: 'VRR', link: ['hourHammer', 'hourResetLever'], src: PATENT,
    what: t('Coiled wire with two arms: one returns the hammer, the other its operating lever.', 'Filo avvolto con due bracci: uno riporta il martello, l’altro la sua leva di comando.') },
];

const DEMO = { en: ' It belongs to the watch, not to the movement: original design of this model.', it: ' Appartiene all’orologio, non al movimento: disegno originale di questo modello.' };
const hand = (id: string, en: string, it: string, at: Pt, depth: readonly [number, number], m: MaterialName, length: number, order: number, arbor: string, link: string, fnEn: string, fnIt: string): Row => ({
  id, sub: 'hands', en, it, plate: 'Demonstration', at, depth, m, dim: { length }, order, side: 1, arbor, k: 'EVE', link: [link, 'dial'], src: ['ct09'], what: t(fnEn + DEMO.en, fnIt + DEMO.it),
});
const hands: Row[] = [
  { id: 'dial', sub: 'hands', en: 'Dial', it: 'Quadrante', plate: 'Demonstration', at: O, depth: [-0.4, 0], m: 'dialBlue', dim: { diameter: 29.4 }, order: 4, side: 1, k: 'EVE', src: ['ct09'], link: ['calendarPlate', 'dialFastener1', 'dialFastener2'],
    what: t(`Three counters on the mechanical axes: small seconds at 9, thirty minutes at 12, twelve hours at 6; day and date at 3.${DEMO.en}`, `Tre contatori sugli assi meccanici: piccoli secondi a ore 9, trenta minuti a ore 12, dodici ore a ore 6; giorno e data a ore 3.${DEMO.it}`) },
  hand('hourHand', 'Hour hand', 'Lancetta delle ore', O, [-1.25, -1.08], 'hand', 8.1, 3, 'hour', 'hourWheel', 'Shows the hours.', 'Indica le ore.'),
  hand('minuteHand', 'Minute hand', 'Lancetta dei minuti', O, [-1.79, -1.62], 'hand', 12.7, 2, 'cannon', 'cannonPinion', 'Shows the minutes.', 'Indica i minuti.'),
  hand('chronoSecondHand', 'Chronograph seconds hand', 'Lancetta dei secondi cronografici', O, [-2.3, -2.04], 'handRed', 13.5, 1, 'chrono', 'chronoWheel', 'Counts the seconds of the chronograph; at rest it points to 12.', 'Conta i secondi del cronografo; a riposo indica le 12.'),
  hand('smallSecondHand', 'Small seconds hand', 'Lancetta dei piccoli secondi', A('seconds'), [-0.59, -0.4], 'hand', 2.85, 3, 'seconds', 'secondsWheel', 'Running seconds: it never stops while the watch works.', 'Secondi continui: non si ferma mai finché l’orologio funziona.'),
  hand('minuteCounterHand', 'Minute counter hand', 'Lancetta del contatore dei minuti', A('minuteCounter'), [-0.59, -0.4], 'handRed', 2.85, 3, 'minuteCounter', 'minuteCounterWheel', 'Counts up to thirty minutes of chronograph.', 'Conta fino a trenta minuti di cronografo.'),
  hand('hourCounterHand', 'Hour counter hand', 'Lancetta del contatore delle ore', A('hourCounter'), [-0.59, -0.4], 'handRed', 2.85, 3, 'hourCounter', 'hourCounterArbor', 'Counts up to twelve hours of chronograph.', 'Conta fino a dodici ore di cronografo.'),
  { id: 'crown', sub: 'hands', en: 'Crown', it: 'Corona', plate: 'Demonstration', at: [18, 0], depth: [0.1, 5.9], m: 'polished', dim: { diameter: 5.8 }, order: 29, side: 1, arbor: 'stem', k: 'EVE', explode: STEM, link: ['stem'],
    what: t(`Winds the watch and sets time, day and date.${DEMO.en}`, `Carica l’orologio e regola ora, giorno e data.${DEMO.it}`) },
  { id: 'pusherStart', sub: 'hands', en: 'Upper pusher, start and stop', it: 'Pulsante superiore, avvio e arresto', plate: 'Demonstration', at: PUSHER_TABS.startStop, depth: [4.3, 5.3], m: 'polished', dim: { length: 4.7, diameter: 3.4 }, order: 29, k: 'EVE', explode: unit(PUSHER_TABS.startStop), link: ['operatingLever'],
    what: t(`At 2 o’clock. It starts and stops the chronograph.${DEMO.en}`, `A ore 2. Avvia e ferma il cronografo.${DEMO.it}`) },
  { id: 'pusherReset', sub: 'hands', en: 'Lower pusher, reset', it: 'Pulsante inferiore, azzeramento', plate: 'Demonstration', at: PUSHER_TABS.reset, depth: [4.3, 5.3], m: 'polished', dim: { length: 4.7, diameter: 3.4 }, order: 29, k: 'EVE', explode: unit(PUSHER_TABS.reset), link: ['resetLever'],
    what: t(`At 4 o’clock. It resets the stopped chronograph; while running it has no effect.${DEMO.en}`, `A ore 4. Azzera il cronografo fermo; in marcia non ha effetto.${DEMO.it}`) },
];

/** Removal order of the screws, next to the part they fix. */
const SCREW_ORDER: Record<string, number> = {
  rotorScrew: 1, camScrew: 22, operatingLeverScrew: 16, yokeSpringScrew: 26, crownWheelCoreScrew: 30, ratchetScrew: 29, calendarPlateScrew: 13, barrelBridgeScrew: 34, palletBridgeScrew: 29, brakeScrew: 20,
  chronoBridgeScrew: 18, autoBridgeScrew: 7, minuteJumperScrew: 5, balanceBridgeScrew: 21, jumperPlateScrew: 9, dateMaintainingPlateScrew: 6, settingLeverJumperScrew: 23,
};
const all: Row[] = [...frame, ...jewels, ...energy, ...train, ...escapement, ...regulator, ...automatic, ...keyless, ...motion, ...calendar, ...chronograph, ...hands];
const byId = new Map(all.map((r) => [r.id, r]));
const screws: Row[] = SCREWS.map((s): Row => {
  const fixed = byId.get(s.fixes) as Row;
  const base = s.id.replace(/\d$/, '');
  const n = s.id.slice(base.length);
  const { headRadius, headHeight, shankRadius, shankLength } = s.shape;
  return {
    id: s.id, sub: fixed.sub, en: `Screw: ${fixed.en.charAt(0).toLowerCase()}${fixed.en.slice(1)}${n ? ` ${n}` : ''}`, it: `Vite: ${fixed.it.charAt(0).toLowerCase()}${fixed.it.slice(1)}${n ? ` ${n}` : ''}`, code: s.code, plate: `${CT} pos. ${s.position}, p. 4-5`,
    at: s.at, depth: [s.depth, s.depth], m: 'polished', dim: { headDiameter: headRadius * 2, headHeight, shankDiameter: shankRadius * 2, shankLength }, order: SCREW_ORDER[base], side: s.side, k: 'VRE', link: [s.fixes],
    what: t(`Fixes this part: ${fixed.en.toLowerCase()}. Head and length are estimates.`, `Fissa questo pezzo: ${fixed.it.toLowerCase()}. Testa e lunghezza sono stime.`),
  };
});

export const components: readonly ComponentDef[] = [...all, ...screws].map((r) => {
  const c = component(r);
  // Screws are described by head and shank, not by a thickness.
  if (r.dim?.headDiameter) delete c.dimensions.thickness;
  if (r.id === 'oscillatingPinion') delete c.dimensions.thickness;
  if (r.code && !c.sources.includes('ct2003')) c.sources.push('ct2003');
  return c;
});
