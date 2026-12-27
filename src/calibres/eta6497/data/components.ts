import type { ComponentDef, Confidence, LocalizedText, MaterialName, Subsystem } from '../../../data/types';
import type { Pt } from '../../../geometry/PlanGeometry';
import { COUNTER, HAND_LENGTHS, HAND_LEVELS } from '../geometry/dialParts';
import { AXES, BALANCE, CASING_RADIUS, DEPTHS, DIAL, DIAL_SEAT, ESCAPEMENT, FLANGE_RADIUS, GEARS, HAND_HEIGHTS, JEWELS, KEYLESS, STEM_DEPTH, STEM_TRAVEL, TIP_RADII, type AxisId, type LevelId } from './layout';
import { HAIRSPRING } from './regulator';
import { SCREWS, type ScrewDef } from './screws';

/**
 * Component register of the 6497-1. `code` is the position in ETA's spare-parts list and `plate` the page of the order
 * of assembly, both from the technical communication FDE 482160 rev. 13. Parts that ETA lists only inside an assembly
 * have no code. `order` runs through the stages of assembly.ts. Positions are the pivot or axis of each part in millimetres.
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
  /** Gear of the layout whose tooth count is shown, and the pinion on the same arbor. */
  gear?: string;
  pinion?: string;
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
const round = (v: number): number => Math.round(v * 1000) / 1000;
const teethOf = (id: string): number | null => GEARS.find((g) => g.id === id)?.teeth ?? null;

function component(r: Row): ComponentDef {
  const [d0, d1] = typeof r.depth === 'string' ? DEPTHS[r.depth] : r.depth;
  const [identity, position, shape] = [...(r.k ?? 'VVR')] as Grade[];
  const pinionTeeth = r.pinion ? teethOf(r.pinion) : null;
  return {
    id: r.id, name: { en: r.en, it: r.it }, code: r.code ?? null, plate: r.plate, subsystem: r.sub,
    position: [round(r.at[0]), round(r.at[1]), round(DIAL_SEAT - (d0 + d1) / 2)], orientation: [0, 0, 0],
    dimensions: { ...(r.dim?.headDiameter ? {} : { thickness: round(d1 - d0) }), ...(pinionTeeth === null ? {} : { pinionTeeth }), ...r.dim }, material: r.m, connected: [...r.link],
    teeth: r.teeth ?? (r.gear ? teethOf(r.gear) : null),
    function: r.what, order: r.order, side: r.side ?? -1, arbor: r.arbor ?? null,
    confidence: { identity: GRADE[identity], position: GRADE[position], shape: GRADE[shape] }, sources: [...(r.src ?? ['ct', 'ih'])],
    ...(r.jewels ? { jewels: r.jewels } : {}), ...(r.explode ? { explode: r.explode } : {}),
  };
}

const O: Pt = [0, 0];
/** The click turns on its screw. */
const CLICK_PIVOT = (SCREWS.find((s) => s.id === 'clickScrew') as ScrewDef).at;
const FASTENERS: readonly Pt[] = DIAL.keys;
/** Pivots of a wheel, from the jewel in the plate to the one in the bridge. */
const between = (lower: keyof typeof JEWELS, upper: keyof typeof JEWELS): [number, number] => [JEWELS[lower].depth[0], JEWELS[upper].depth[1]];
const around = (radius: number): [number, number] => [STEM_DEPTH - radius, STEM_DEPTH + radius];
const middle = ([a, b]: Pt): Pt => [(a + b) / 2, 0];
const A = (id: AxisId): Pt => AXES[id];
const t = (en: string, it: string): LocalizedText => ({ en, it });
const page = (n: number): string => `CT FDE p. ${n}`;
const ALONG: [number, number, number] = [1, 0, 0];

const frame: Row[] = [
  { id: 'mainPlate', sub: 'frame', en: 'Main plate', it: 'Platina', code: '1', plate: page(6), at: O, depth: 'mainPlate', m: 'plate', dim: { diameter: CASING_RADIUS * 2, outerDiameter: FLANGE_RADIUS * 2 }, order: 60, link: ['barrelBridge', 'trainBridge', 'balanceBridge', 'palletBridge', 'barrelDrum', 'dial'],
    what: t('Base of the movement, in nickel-plated brass: barrel, train and escapement on one side, setting parts and motion works on the other. Its flange rests on the case.', 'Base del movimento, in ottone nichelato: bariletto, ruotismo e scappamento da un lato, rimessa all’ora e minuteria dall’altro. La sua flangia appoggia sulla cassa.') },
  { id: 'barrelBridge', sub: 'frame', en: 'Barrel bridge', it: 'Ponte del bariletto', code: '18', plate: page(14), at: O, depth: 'barrelBridge', m: 'bridge', order: 29, link: ['mainPlate', 'barrelArbor', 'jewelCentreUpper', 'crownWheel', 'click', 'clickSpring', 'barrelBridgeScrew1', 'barrelBridgeScrew2', 'barrelBridgeScrew3'],
    what: t('Largest of the bridges. It holds the barrel arbor and the upper pivot of the centre wheel, and carries ratchet wheel, crown wheel and click on its outer face.', 'Il più grande dei ponti. Regge l’albero del bariletto e il perno superiore della ruota di centro, e porta sulla faccia esterna rocchetto, ruota a corona e cricco.') },
  { id: 'trainBridge', sub: 'frame', en: 'Train wheel bridge', it: 'Ponte del ruotismo', code: '16', plate: page(12), at: O, depth: 'trainBridge', m: 'bridge', order: 35, link: ['mainPlate', 'thirdWheel', 'secondsWheel', 'escapeWheel', 'jewelThirdUpper', 'jewelSecondsUpper', 'jewelEscapeUpper', 'trainBridgeScrew1', 'trainBridgeScrew2'],
    what: t('Holds the upper pivots of third, seconds and escape wheels in three jewels.', 'Regge in tre rubini i perni superiori di ruota mediana, dei secondi e di scappamento.') },
  { id: 'balanceBridge', sub: 'frame', en: 'Balance bridge', it: 'Ponte del bilanciere', code: '28-1', plate: page(20), at: O, depth: 'balanceBridge', m: 'bridge', order: 11, link: ['mainPlate', 'upperShock', 'studSupport', 'lowerIndex', 'regulatorPointer', 'balanceBridgeScrew'],
    what: t('Arm fixed at one end only. It holds the upper end of the balance with its shock absorber and carries the ETACHRON regulator.', 'Braccio fissato a una sola estremità. Regge il capo superiore del bilanciere con il suo ammortizzatore e porta il regolatore ETACHRON.') },
  { id: 'palletBridge', sub: 'frame', en: 'Pallet bridge', it: 'Ponte dell’ancora', code: '26', plate: page(18), at: O, depth: 'palletBridge', m: 'bridge', order: 16, link: ['mainPlate', 'palletFork', 'jewelPalletUpper', 'palletBridgeScrew1', 'palletBridgeScrew2'],
    what: t('Small bridge under the balance: it guides the upper pivot of the pallet fork.', 'Piccolo ponte sotto il bilanciere: guida il perno superiore dell’ancora.') },
  ...FASTENERS.map((p, i): Row => ({ id: `dialFastener${i + 1}`, sub: 'frame', en: `Dial fastener ${i + 1}`, it: `Ferma-quadrante ${i + 1}`, code: '1-2', plate: page(6), at: p, depth: [1.55, 2.25], m: 'brass', order: 51, link: ['mainPlate', 'dial'],
    what: t('Gold-plated key, turned from the caseback side by about half a turn: its edge grips one of the two feet of the dial.', 'Chiavetta dorata, che si gira di circa mezzo giro dal lato fondello: il suo bordo stringe uno dei due piedini del quadrante.') })),
];

/** Two pierced jewels for each arbor of train and fork: ten in all. */
const jewels: Row[] = ([
  ['centre', 'Centre', 'centre wheel', 'ruota di centro', 'centreWheel', 'barrelBridge', 28, 14], ['third', 'Third', 'third wheel', 'ruota mediana', 'thirdWheel', 'trainBridge', 34, 12],
  ['seconds', 'Seconds', 'seconds wheel', 'ruota dei secondi', 'secondsWheel', 'trainBridge', 34, 12], ['escape', 'Escape', 'escape wheel', 'ruota di scappamento', 'escapeWheel', 'trainBridge', 34, 12],
  ['pallet', 'Pallet', 'pallet fork', 'ancora', 'palletFork', 'palletBridge', 15, 18],
] as const).flatMap(([axis, name, en, it, wheel, bridge, order, p]) => (['Lower', 'Upper'] as const).map((end): Row => {
  const low = end === 'Lower';
  const j = JEWELS[`${axis}${end}`];
  const [nameEn, nameIt] = [`${en}, ${low ? 'lower' : 'upper'}`, `${it}, ${low ? 'inferiore' : 'superiore'}`];
  return {
    id: `jewel${name}${end}`, sub: axis === 'pallet' || axis === 'escape' ? 'escapement' : 'train', en: `Jewel: ${nameEn}`, it: `Rubino: ${nameIt}`, plate: page(low ? 6 : p), at: A(axis), depth: j.depth, m: 'ruby',
    dim: { outerDiameter: j.radius * 2 }, order: low ? 52 : order, jewels: 1, link: [wheel, low ? 'mainPlate' : bridge],
    what: t(`Pierced ruby that guides a pivot with little friction: ${nameEn}.`, `Rubino forato che guida un perno con poco attrito: ${nameIt}.`),
  };
}));

const energy: Row[] = [
  { id: 'barrelDrum', sub: 'energy', en: 'Barrel', it: 'Bariletto', code: '17', plate: page(14), at: A('barrel'), depth: 'barrel', m: 'brass', gear: 'barrel', order: 32, arbor: 'barrelDrum', src: ['ct', 'ct2'], link: ['mainspring', 'barrelLid', 'centreWheel'],
    what: t('Drum pushed by the mainspring. Its teeth drive the pinion of the centre wheel. ETA supplies the whole barrel already lubricated.', 'Tamburo spinto dalla molla. I suoi denti muovono il pignone della ruota di centro. ETA fornisce il bariletto completo già lubrificato.') },
  { id: 'barrelLid', sub: 'energy', en: 'Barrel cover', it: 'Coperchio del bariletto', plate: 'CT 6497-2 p. 3', at: A('barrel'), depth: [2.75, 2.9], m: 'brass', order: 30, arbor: 'barrelDrum', k: 'VVE', src: ['ct2'], link: ['barrelDrum', 'barrelArbor'],
    what: t('Closes the barrel and keeps the spring flat.', 'Chiude il bariletto e tiene in piano la molla.') },
  { id: 'mainspring', sub: 'energy', en: 'Mainspring with hooked end', it: 'Molla motrice con estremità agganciata', plate: 'IH p. 3', at: A('barrel'), depth: [1, 2.7], m: 'spring', order: 31, arbor: 'barrelArbor', k: 'VVE', src: ['ih'], link: ['barrelArbor', 'barrelDrum'],
    what: t('Stainless steel strip that stores the energy. Its outer end is hooked to the drum, so at full wind it stops the crown. ETA states at least 21 turns of the crown and a moment of 21.08 Nmm at most; it does not describe the hook, which is reconstructed.', 'Nastro di acciaio inossidabile che accumula l’energia. L’estremità esterna è agganciata al tamburo, perciò a carica completa ferma la corona. ETA indica almeno 21 giri di corona e un momento di 21,08 Nmm al massimo; non descrive l’aggancio, che è ricostruito.') },
  { id: 'barrelArbor', sub: 'energy', en: 'Barrel arbor', it: 'Albero del bariletto', plate: 'CT 6497-2 p. 3', at: A('barrel'), depth: [0.4, 4], m: 'steel', order: 31, arbor: 'barrelArbor', k: 'VVE', src: ['ct', 'ct2'], link: ['ratchetWheel', 'mainspring', 'mainPlate', 'barrelBridge'],
    what: t('Hooks the inner end of the spring. Its square receives the ratchet wheel. It turns in plate and bridge without jewels.', 'Aggancia l’estremità interna della molla. Il suo quadro riceve il rocchetto. Gira nella platina e nel ponte senza rubini.') },
  { id: 'ratchetWheel', sub: 'energy', en: 'Ratchet wheel', it: 'Rocchetto', code: '23', plate: page(16), at: A('barrel'), depth: 'ratchetWheel', m: 'steel', gear: 'ratchet', order: 20, arbor: 'barrelArbor', src: ['ct'], link: ['barrelArbor', 'crownWheel', 'click', 'ratchetScrew'],
    what: t('Sits on the square of the barrel arbor and winds the spring. The click works directly on its teeth.', 'Sta sul quadro dell’albero del bariletto e carica la molla. Il cricco lavora direttamente sui suoi denti.') },
  { id: 'crownWheel', sub: 'energy', en: 'Crown wheel', it: 'Ruota a corona', code: '20', plate: page(16), at: A('crownWheel'), depth: 'crownWheel', m: 'steel', gear: 'crownWheel', order: 25, arbor: 'crownWheel', src: ['ct'], link: ['windingPinion', 'ratchetWheel', 'crownWheelRing', 'crownWheelScrew'],
    what: t('Turns the motion of the stem by 90 degrees and passes it to the ratchet wheel. Its screw has a left-hand thread, so that winding cannot loosen it.', 'Gira di 90 gradi il moto dell’albero e lo passa al rocchetto. La sua vite ha filettatura sinistra, così caricando non si allenta.') },
  { id: 'crownWheelRing', sub: 'energy', en: 'Crown wheel ring', it: 'Anello della ruota a corona', code: '19', plate: page(16), at: A('crownWheel'), depth: [3.45, 4], m: 'steel', order: 26, src: ['ct'], link: ['crownWheel', 'barrelBridge'],
    what: t('Bearing on which the crown wheel turns. ETA asks for plenty of oil here.', 'Cuscinetto su cui gira la ruota a corona. Qui ETA prescrive molto olio.') },
  { id: 'click', sub: 'energy', en: 'Click', it: 'Cricco', code: '22', plate: page(16), at: CLICK_PIVOT, depth: 'click', m: 'steel', order: 22, src: ['ct'], link: ['ratchetWheel', 'clickSpring', 'barrelBridge', 'clickScrew'],
    what: t('Lets the ratchet wheel turn while winding and holds it afterwards, so that the spring cannot run back through the crown.', 'Lascia girare il rocchetto durante la carica e poi lo trattiene, così la molla non può scaricarsi attraverso la corona.') },
  { id: 'clickSpring', sub: 'energy', en: 'Click spring', it: 'Molla del cricco', code: '21', plate: page(16), at: CLICK_PIVOT, depth: 'clickSpring', m: 'spring', order: 23, src: ['ct'], link: ['click', 'barrelBridge'], what: t('Bent wire under the click: it pushes it back between the teeth. One end stands in a hole of the bridge.', 'Filo piegato sotto il cricco: lo rispinge fra i denti. Un capo sta in un foro del ponte.') },
];

const train: Row[] = [
  { id: 'centreWheel', sub: 'train', en: 'Centre wheel', it: 'Ruota di centro', code: '15', plate: page(12), at: A('centre'), depth: [-1.2, 4.31], m: 'brass', gear: 'centreWheel', pinion: 'centrePinion', order: 36, arbor: 'centre', link: ['barrelDrum', 'thirdWheel', 'cannonPinion', 'jewelCentreLower', 'jewelCentreUpper'],
    what: t('In the middle of the movement, one turn an hour. Its arbor crosses the plate and carries the cannon pinion with the minute hand.', 'In mezzo al movimento, un giro all’ora. Il suo albero attraversa la platina e porta il pignone calzante con la lancetta dei minuti.') },
  { id: 'thirdWheel', sub: 'train', en: 'Third wheel', it: 'Ruota mediana', code: '13', plate: page(12), at: A('third'), depth: between('thirdLower', 'thirdUpper'), m: 'brass', gear: 'thirdWheel', pinion: 'thirdPinion', order: 38, arbor: 'third', src: ['ct'], link: ['centreWheel', 'secondsWheel', 'jewelThirdLower', 'jewelThirdUpper'],
    what: t('Link between the wheel of the minutes and that of the seconds: with them it multiplies the speed by sixty.', 'Anello fra la ruota dei minuti e quella dei secondi: insieme moltiplicano la velocità per sessanta.') },
  { id: 'secondsWheel', sub: 'train', en: 'Seconds wheel', it: 'Ruota dei secondi', code: '14', plate: page(12), at: A('seconds'), depth: [-HAND_HEIGHTS.secondsAbove, JEWELS.secondsUpper.depth[1]], m: 'brass', gear: 'secondsWheel', pinion: 'secondsPinion', order: 37, arbor: 'seconds', link: ['thirdWheel', 'escapeWheel', 'secondHand', 'jewelSecondsLower', 'jewelSecondsUpper'],
    what: t('One turn a minute, 10.25 mm from the centre. Its long pivot crosses the plate and carries the small seconds hand. ETA also makes this wheel without the long pivot, for watches without seconds.', 'Un giro al minuto, a 10,25 mm dal centro. Il suo lungo perno attraversa la platina e porta la lancetta dei piccoli secondi. ETA produce questa ruota anche senza il perno lungo, per orologi senza secondi.') },
];

const escapement: Row[] = [
  { id: 'escapeWheel', sub: 'escapement', en: 'Escape wheel', it: 'Ruota di scappamento', code: '12', plate: page(12), at: A('escape'), depth: between('escapeLower', 'escapeUpper'), m: 'polished', teeth: ESCAPEMENT.teeth, pinion: 'escapePinion', order: 39, arbor: 'escape', link: ['secondsWheel', 'palletStoneEntry', 'palletStoneExit', 'jewelEscapeLower', 'jewelEscapeUpper'],
    what: t('Steel wheel: the lever lets it through by half a tooth, 12 degrees, at every vibration. It has 15 teeth, as train, frequency and a visual count agree; the 18 of ETA’s part drawing would give 21,600 vibrations.', 'Ruota d’acciaio: l’ancora la lascia passare di mezzo dente, 12 gradi, a ogni alternanza. Ha 15 denti, come concordano ruotismo, frequenza e un conteggio visivo; i 18 del disegno ETA del pezzo darebbero 21.600 alternanze.') },
  { id: 'palletFork', sub: 'escapement', en: 'Pallet fork', it: 'Ancora', code: '25', plate: page(18), at: A('pallet'), depth: 'palletFork', m: 'nickelBrass', order: 17, arbor: 'fork', link: ['palletStoneEntry', 'palletStoneExit', 'impulseJewel', 'jewelPalletLower', 'jewelPalletUpper'],
    what: t('Lever of nickel-plated brass that locks and frees the escape wheel and passes its push on to the balance.', 'Leva di ottone nichelato che blocca e libera la ruota di scappamento e ne trasmette la spinta al bilanciere.') },
  ...(['Entry', 'Exit'] as const).map((n): Row => ({ id: `palletStone${n}`, sub: 'escapement', en: `${n} pallet stone`, it: `Levata di ${n === 'Entry' ? 'entrata' : 'uscita'}`, plate: page(18), at: A('pallet'), depth: 'palletStones', m: 'ruby', order: 17, arbor: 'fork', jewels: 1, link: ['palletFork', 'escapeWheel'],
    what: t('Ruby on which the teeth of the escape wheel lock and then slide, giving the impulse.', 'Rubino su cui i denti della ruota si fermano e poi scivolano, dando l’impulso.') })),
  { id: 'rollerTable', sub: 'escapement', en: 'Roller', it: 'Disco d’impulso', plate: page(20), at: A('balance'), depth: 'roller', m: 'steel', order: 13, arbor: 'balance', k: 'VVE', link: ['balanceStaff', 'impulseJewel', 'palletFork'], what: t('Carries the impulse jewel; its small disc prevents the lever from moving at the wrong time.', 'Porta l’ellisse; il suo piccolo disco impedisce all’ancora di muoversi fuori tempo.') },
  { id: 'impulseJewel', sub: 'escapement', en: 'Impulse jewel', it: 'Ellisse', plate: page(20), at: A('balance'), depth: [1.09, DEPTHS.roller[1] - 0.02], m: 'ruby', order: 13, arbor: 'balance', jewels: 1, link: ['rollerTable', 'palletFork'],
    what: t('Enters the fork at every vibration: it unlocks the wheel and receives the impulse. Lift angle 44 degrees.', 'Entra nella forchetta a ogni alternanza: sblocca la ruota e riceve l’impulso. Angolo di levata 44 gradi.') },
];

const B = A('balance');
const regulator: Row[] = [
  { id: 'balanceWheel', sub: 'regulator', en: 'Balance', it: 'Bilanciere', code: '27', plate: page(20), at: B, depth: 'balanceWheel', m: 'balanceAlloy', dim: { diameter: BALANCE.outerRadius * 2, arms: BALANCE.arms }, order: 13, arbor: 'balance', link: ['balanceStaff', 'hairspring'],
    what: t('Large balance of gilded brass: it swings at 2.5 Hz and measures the time. ETA allows amplitudes from 180 to 320 degrees.', 'Grande bilanciere di ottone dorato: oscilla a 2,5 Hz e misura il tempo. ETA ammette ampiezze da 180 a 320 gradi.') },
  { id: 'balanceStaff', sub: 'regulator', en: 'Balance staff', it: 'Asse del bilanciere', plate: page(20), at: B, depth: [0.52, 3.92], m: 'polished', order: 13, arbor: 'balance', k: 'VVE', link: ['balanceWheel', 'rollerTable', 'hairspring', 'upperShock', 'lowerShock'], what: t('Axis of the balance; its two thin pivots turn in the shock absorbers.', 'Asse del bilanciere; i suoi due perni sottili girano negli ammortizzatori.') },
  { id: 'hairspring', sub: 'regulator', en: 'Hairspring', it: 'Spirale', plate: `IH p. 3; ${page(20)}`, at: B, depth: 'hairspring', m: 'blued', dim: { coils: HAIRSPRING.turns, stripThickness: HAIRSPRING.thickness }, order: 12, link: ['balanceStaff', 'stud', 'lowerIndex'],
    what: t('Flat spring of Nivarox that returns the balance to its dead point. Its last arc passes between the pins of the index and ends in the stud. Only the part inside the pins bends. Coils and thickness are measured on ETA’s drawing; the height of the strip is an estimate.', 'Molla piana di Nivarox che riporta il bilanciere al punto morto. Il suo ultimo arco passa fra le spinette della racchetta e finisce nel pitone. Si flette solo la parte dentro le spinette. Spire e spessore sono misurati sul disegno ETA; l’altezza del nastro è una stima.') },
  { id: 'stud', sub: 'regulator', en: 'Stud', it: 'Pitone', plate: page(20), at: B, depth: [3.1, 4.3], m: 'steel', order: 12, link: ['hairspring', 'studSupport'], what: t('ETACHRON block that holds the outer end of the hairspring.', 'Blocchetto ETACHRON che trattiene l’estremità esterna della spirale.') },
  { id: 'studSupport', sub: 'regulator', en: 'Stud support', it: 'Porta-pitone', code: '28-2', plate: page(20), at: B, depth: 'studSupport', m: 'steel', order: 10, link: ['stud', 'balanceBridge', 'lowerIndex'], what: t('Ring on the neck of the bridge. Moving it would turn the whole spring and centre the beat: another adjustment from the rate, kept at its nominal place in this model.', 'Anello sul collo del ponte. Spostandolo ruoterebbe tutta la spirale e si centrerebbe il punto morto: è una regolazione diversa dalla marcia, qui tenuta al valore nominale.') },
  { id: 'lowerIndex', sub: 'regulator', en: 'Lower index, ETACHRON', it: 'Racchetta inferiore, ETACHRON', code: '28-3', plate: page(20), at: B, depth: 'lowerIndex', m: 'steel', order: 9, link: ['hairspring', 'studSupport', 'regulatorPointer'],
    what: t('Its two pins hold the terminal arc of the hairspring. Away from the stud the spring that works is shorter and the watch gains.', 'Le sue due spinette tengono l’arco terminale della spirale. Allontanandosi dal pitone la molla che lavora si accorcia e l’orologio anticipa.') },
  { id: 'regulatorPointer', sub: 'regulator', en: 'Regulator pointer', it: 'Freccia della racchetta', code: '28-4', plate: page(20), at: B, depth: 'regulatorPointer', m: 'polished', order: 8, link: ['lowerIndex', 'upperShock', 'balanceBridge'], what: t('Long lever with which the watchmaker turns the index by hand. This version has no eccentric screw for fine timing.', 'Lunga leva con cui l’orologiaio sposta a mano la racchetta. Questa versione non ha la vite eccentrica per la regolazione fine.') },
  ...([['upperShock', 'Upper', 'superiore', [3.5, 4.5], 7, -1, '28-5', 20], ['lowerShock', 'Lower', 'inferiore', [0.03, 0.88], 51, 1, '1-1', 6]] as const).map(([id, en, it, depth, order, side, code, p]): Row => ({
    id, sub: 'regulator', en: `${en} shock absorber, Incabloc`, it: `Ammortizzatore ${it}, Incabloc`, code, plate: page(p), at: B, depth, m: 'polished', order, side, k: 'VVE', jewels: 2, link: ['balanceStaff', side === 1 ? 'mainPlate' : 'balanceBridge'],
    what: t('Pierced jewel and cap jewel held by a spring: they give way in a shock and come back into place.', 'Rubino forato e controperno tenuti da una molla: in un urto cedono e poi tornano al loro posto.') })),
];

const keyless: Row[] = [
  { id: 'stem', sub: 'keyless', en: 'Winding stem', it: 'Albero di carica', code: '5', plate: `${page(8)}; IH p. 11`, at: [17, 0], depth: around(0.6), m: 'steel', dim: { diameter: 1.2, length: 27.97, strokeOne: STEM_TRAVEL[1] }, order: 47, arbor: 'stem', explode: ALONG, link: ['crown', 'slidingPinion', 'windingPinion', 'settingLever'],
    what: t('Joins crown and movement. Pushed in it winds; pulled out by 0.90 mm it sets the hands. ETA delivers it 27.97 mm long, to be cut to the case.', 'Unisce corona e movimento. Premuto carica; estratto di 0,90 mm regola le lancette. ETA lo fornisce lungo 27,97 mm, da tagliare secondo la cassa.') },
  { id: 'windingPinion', sub: 'keyless', en: 'Winding pinion', it: 'Pignone di carica', code: '3', plate: page(8), at: middle(KEYLESS.windingPinion), depth: around(TIP_RADII.windingPinion), m: 'steel', gear: 'windingPinion', order: 48, arbor: 'windingPinion', src: ['ct'], explode: ALONG, link: ['stem', 'slidingPinion', 'crownWheel'], what: t('Loose on the stem: the sliding pinion turns it only clockwise. It drives the crown wheel.', 'Libero sull’albero: il pignone scorrevole lo gira solo in senso orario. Muove la ruota a corona.') },
  { id: 'slidingPinion', sub: 'keyless', en: 'Sliding pinion', it: 'Pignone scorrevole', code: '4', plate: page(8), at: middle(KEYLESS.slidingPinion), depth: around(TIP_RADII.slidingPinion), m: 'steel', teeth: KEYLESS.slidingTeeth, order: 49, arbor: 'slidingPinion', src: ['ct'], explode: ALONG, link: ['stem', 'windingPinion', 'yoke', 'settingWheel'],
    what: t('Slides on the square of the stem. Outwards its ratchet teeth wind; inwards its other end drives the first setting wheel.', 'Scorre sul quadro dell’albero. Verso l’esterno i denti a sega caricano; verso l’interno l’altro capo muove il primo rinvio.') },
  { id: 'settingLever', sub: 'keyless', en: 'Setting lever', it: 'Tiretto', code: '2', plate: page(6), at: KEYLESS.settingLever, depth: 'settingLever', m: 'steel', order: 50, side: 1, src: ['ct'], link: ['stem', 'yoke', 'settingLeverJumper', 'settingLeverScrew'], what: t('Its pin lies in the groove of the stem: pulling the crown turns it, and it moves the yoke. Loosening its screw frees the stem.', 'Il suo perno sta nella gola dell’albero: tirando la corona ruota e muove la bascula. Allentando la sua vite si libera l’albero.') },
  { id: 'settingLeverJumper', sub: 'keyless', en: 'Setting lever jumper', it: 'Scatto del tiretto', code: '11', plate: page(10), at: KEYLESS.settingLeverJumper, depth: 'settingLeverJumper', m: 'spring', order: 41, side: 1, src: ['ct'], link: ['settingLever', 'yoke', 'minuteWheel', 'mainPlate', 'settingLeverJumperScrew'], what: t('Spring plate that covers the setting parts. Its arm has two notches: they give the two clicks of the crown.', 'Piastrina elastica che copre i pezzi della rimessa all’ora. Il suo braccio ha due tacche: danno i due scatti della corona.') },
  { id: 'yoke', sub: 'keyless', en: 'Yoke', it: 'Bascula del pignone scorrevole', code: '6', plate: page(10), at: KEYLESS.yoke, depth: 'yoke', m: 'steel', order: 45, side: 1, src: ['ct'], link: ['slidingPinion', 'settingLever', 'yokeSpring'], what: t('Lies in the groove of the sliding pinion and moves it along the stem.', 'Sta nella gola del pignone scorrevole e lo sposta lungo l’albero.') },
  { id: 'yokeSpring', sub: 'keyless', en: 'Yoke spring', it: 'Molla della bascula', code: '7', plate: page(10), at: KEYLESS.yoke, depth: 'yokeSpring', m: 'spring', order: 44, side: 1, src: ['ct'], link: ['yoke', 'mainPlate'], what: t('Wire bent into a V: it presses the yoke outwards and brings the sliding pinion back to the winding position.', 'Filo piegato a V: spinge la bascula verso l’esterno e riporta il pignone scorrevole nella posizione di carica.') },
  { id: 'settingWheel', sub: 'keyless', en: 'First setting wheel', it: 'Primo rinvio', code: '9', plate: page(10), at: A('settingWheel'), depth: 'settingWheel', m: 'steel', gear: 'settingWheel', order: 43, side: 1, arbor: 'settingWheel', src: ['ct'], link: ['slidingPinion', 'settingIntermediate'], what: t('On the line of the stem. When the crown is pulled out, the sliding pinion turns it.', 'Sulla linea dell’albero. A corona estratta il pignone scorrevole lo fa girare.') },
  { id: 'settingIntermediate', sub: 'keyless', en: 'Second setting wheel', it: 'Secondo rinvio', code: '8', plate: page(10), at: A('settingIntermediate'), depth: 'settingWheel', m: 'steel', gear: 'settingIntermediate', order: 43, side: 1, arbor: 'settingIntermediate', src: ['ct'], link: ['settingWheel', 'minuteWheel'], what: t('Same part as the first setting wheel. It passes the motion on to the minute wheel, and both turn with it all the time.', 'Stesso pezzo del primo rinvio. Passa il moto alla ruota di minuteria, ed entrambi girano sempre con lei.') },
];

const motion: Row[] = [
  { id: 'cannonPinion', sub: 'motion', en: 'Cannon pinion', it: 'Pignone calzante', code: '24', plate: `${page(18)}; IH p. 10`, at: O, depth: [-HAND_HEIGHTS.cannonAbove, HAND_HEIGHTS.cannonLength - HAND_HEIGHTS.cannonAbove], m: 'steel', gear: 'cannonPinion', dim: { length: HAND_HEIGHTS.cannonLength, outerDiameter: TIP_RADII.cannonPinion * 2, tubeDiameter: HAND_HEIGHTS.minuteFit }, order: 18, side: 1, arbor: 'cannon', k: 'VVV', link: ['centreWheel', 'minuteWheel', 'minuteHand', 'hourWheel'], what: t('Pressed on the arbor of the centre wheel. It carries the minute hand and drives the minute wheel; while the hands are set it slips on the arbor and the train goes on.', 'Calzato a pressione sull’albero della ruota di centro. Porta la lancetta dei minuti e muove la ruota di minuteria; durante la rimessa all’ora slitta sull’albero e il ruotismo prosegue.') },
  { id: 'minuteWheel', sub: 'motion', en: 'Minute wheel', it: 'Ruota della minuteria', code: '10', plate: page(10), at: A('minuteWheel'), depth: [DEPTHS.minutePinion[0], DEPTHS.minuteWheel[1]], m: 'brass', gear: 'minuteWheel', pinion: 'minutePinion', order: 42, side: 1, arbor: 'minuteWheel', src: ['ct'], link: ['cannonPinion', 'hourWheel', 'settingIntermediate', 'settingLeverJumper'], what: t('With its pinion it slows the motion down by twelve between minutes and hours, and lets the crown reach the hands.', 'Con il suo pignone riduce di dodici volte il moto fra minuti e ore, e permette alla corona di arrivare alle lancette.') },
  { id: 'hourWheel', sub: 'motion', en: 'Hour wheel', it: 'Ruota delle ore', code: '29', plate: `${page(22)}; IH p. 10`, at: O, depth: [-HAND_HEIGHTS.hourAbove, HAND_HEIGHTS.hourLength - HAND_HEIGHTS.hourAbove], m: 'nickelBrass', gear: 'hourWheel', dim: { length: HAND_HEIGHTS.hourLength, tubeDiameter: HAND_HEIGHTS.hourFit }, order: 5, side: 1, arbor: 'hour', k: 'VVV', link: ['minuteWheel', 'cannonPinion', 'hourHand'], what: t('One turn in twelve hours. It turns freely on the cannon pinion and carries the hour hand.', 'Un giro in dodici ore. Gira libera sul pignone calzante e porta la lancetta delle ore.') },
];

const DEMO = t(' It belongs to a watch, not to the movement.', ' Appartiene a un orologio, non al movimento.');
const hand = (id: string, en: string, it: string, axis: AxisId, d: number, thickness: number, order: number, arbor: string, link: string, length: number, whatEn: string, whatIt: string): Row =>
  ({ id, sub: 'hands', en, it, plate: 'Demonstration', at: A(axis), depth: [d - thickness, d], m: 'handGold', dim: { length }, order, side: 1, arbor, k: 'EVE', src: ['ih'], link: [link], what: t(whatEn + DEMO.en, whatIt + DEMO.it) });
const hands: Row[] = [
  { id: 'dial', sub: 'hands', en: 'Dial', it: 'Quadrante', plate: 'Demonstration; IH p. 8', at: O, depth: [-HAND_HEIGHTS.dialThickness, 0], m: 'dialPearl', dim: { diameter: DIAL.radius * 2 }, order: 4, side: 1, k: 'EVE', src: ['ih'], link: ['mainPlate', 'dialFastener1', 'dialFastener2'],
    what: t(`Original dial of this model, in aged mother-of-pearl, with a counter of ${(COUNTER.radius * 2).toFixed(1)} mm for the seconds at 9 o’clock. Holes and feet follow ETA’s drawing.${DEMO.en}`, `Quadrante originale di questo modello, in madreperla invecchiata, con un contatore di ${(COUNTER.radius * 2).toFixed(1).replace('.', ',')} mm per i secondi a ore 9. Fori e piedini seguono il disegno ETA.${DEMO.it}`) },
  hand('hourHand', 'Hour hand', 'Lancetta delle ore', 'centre', HAND_LEVELS.hour, 0.26, 3, 'hour', 'hourWheel', HAND_LENGTHS.hour, 'Shows the hours.', 'Indica le ore.'),
  hand('minuteHand', 'Minute hand', 'Lancetta dei minuti', 'centre', HAND_LEVELS.minute, 0.24, 2, 'cannon', 'cannonPinion', HAND_LENGTHS.minute, 'Shows the minutes.', 'Indica i minuti.'),
  hand('secondHand', 'Small seconds hand', 'Lancetta dei piccoli secondi', 'seconds', HAND_LEVELS.seconds, 0.1, 1, 'seconds', 'secondsWheel', HAND_LENGTHS.seconds, 'Five small steps a second, one for each vibration.', 'Cinque piccoli passi al secondo, uno per alternanza.'),
  { id: 'crown', sub: 'hands', en: 'Crown', it: 'Corona', plate: 'Demonstration', at: [21.5, 0], depth: around(3), m: 'polished', order: 47, arbor: 'stem', k: 'EVE', src: ['ih'], explode: ALONG, link: ['stem'], what: t(`Winds the watch and sets the time.${DEMO.en}`, `Carica l’orologio e regola l’ora.${DEMO.it}`) },
];

/** Removal order of the screws, just before the part they fix. */
const SCREW_ORDER: Record<string, number> = {
  balanceBridgeScrew: 6, palletBridgeScrew: 14, ratchetScrew: 19, clickScrew: 21, crownWheelScrew: 24, barrelBridgeScrew: 27, trainBridgeScrew: 33, settingLeverJumperScrew: 40, settingLeverScrew: 46,
};
const all: Row[] = [...frame, ...jewels, ...energy, ...train, ...escapement, ...regulator, ...keyless, ...motion, ...hands];
const byId = new Map(all.map((r) => [r.id, r]));
const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
const LEFT_HAND = t(' It has a left-hand thread: it opens clockwise.', ' Ha filettatura sinistra: si svita in senso orario.');
const screws: Row[] = SCREWS.map((s): Row => {
  const fixed = byId.get(s.fixes) as Row;
  const base = s.id.replace(/\d$/, '');
  const n = s.id.slice(base.length);
  const extra = s.leftHand ? LEFT_HAND : t('', '');
  const { headRadius, headHeight, shankRadius, shankLength } = s.shape;
  return {
    id: s.id, sub: fixed.sub, en: `Screw: ${lower(fixed.en)}${n ? ` ${n}` : ''}`, it: `Vite: ${lower(fixed.it)}${n ? ` ${n}` : ''}`, code: s.position, plate: fixed.plate, at: s.at, depth: [s.depth, s.depth], m: 'polished',
    dim: { headDiameter: headRadius * 2, headHeight, shankDiameter: shankRadius * 2, shankLength }, order: SCREW_ORDER[base], side: s.side, k: 'VVR', src: ['ct'], link: [s.fixes],
    what: t(`Fixes this part: ${lower(fixed.en)}. Its depth is an estimate.${extra.en}`, `Fissa questo pezzo: ${lower(fixed.it)}. La sua profondità è una stima.${extra.it}`),
  };
});

export const components: readonly ComponentDef[] = [...all, ...screws].map(component);
