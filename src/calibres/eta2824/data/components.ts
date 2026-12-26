import type { ComponentDef, Confidence, LocalizedText, MaterialName, Subsystem } from '../../../data/types';
import type { Pt } from '../../../geometry/PlanGeometry';
import { CLICK_PIVOT, STEM } from '../geometry/windingParts';
import { AXES, BALANCE, DATE_RING, DEPTHS, DIAL_SEAT, GEARS, HAND_HEIGHTS, KEYLESS, STEM_DEPTH, STEM_TRAVEL, type AxisId, type LevelId } from './layout';
import { HAIRSPRING, REGULATOR } from './regulator';
import { SCREWS } from './screws';

/**
 * Component register of the 2824-2. `code` is the GTIN of ETA's spare-parts list, `plate` its position and page in
 * the technical communication ESI 481825 rev. 25; the list gives no number for parts that exist in variants.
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
const round = (v: number): number => Math.round(v * 1000) / 1000;

function component(r: Row): ComponentDef {
  const [d0, d1] = typeof r.depth === 'string' ? DEPTHS[r.depth] : r.depth;
  const [identity, position, shape] = [...(r.k ?? 'VVR')] as Grade[];
  return {
    id: r.id, name: { en: r.en, it: r.it }, code: r.code ?? null, plate: r.plate, subsystem: r.sub,
    position: [round(r.at[0]), round(r.at[1]), round(DIAL_SEAT - (d0 + d1) / 2)], orientation: [0, 0, 0],
    dimensions: { ...(r.dim?.headDiameter ? {} : { thickness: round(d1 - d0) }), ...r.dim }, material: r.m, connected: [...r.link],
    teeth: r.teeth ?? (r.gear ? (GEARS.find((g) => g.id === r.gear)?.teeth ?? null) : null),
    function: r.what, order: r.order, side: r.side ?? -1, arbor: r.arbor ?? null,
    confidence: { identity: GRADE[identity], position: GRADE[position], shape: GRADE[shape] }, sources: [...(r.src ?? ['ct', 'ih'])],
    ...(r.jewels ? { jewels: r.jewels } : {}), ...(r.explode ? { explode: r.explode } : {}),
  };
}

const O: Pt = [0, 0];
const A = (id: AxisId): Pt => AXES[id];
const t = (en: string, it: string): LocalizedText => ({ en, it });
const pos = (n: string, page: number): string => `CT ESI pos. ${n}, p. ${page}`;
const ALONG: [number, number, number] = [1, 0, 0];

const frame: Row[] = [
  { id: 'mainPlate', sub: 'frame', en: 'Main plate', it: 'Platina', plate: pos('1', 8), at: O, depth: 'mainPlate', m: 'plate', dim: { diameter: 25.6, outerDiameter: 26 }, order: 40, link: ['barrelBridge', 'trainBridge', 'balanceBridge', 'palletBridge', 'centreTube', 'dialSupport', 'barrelDrum'],
    what: t('Base of the movement: barrel, train and escapement on one side, keyless works, motion works and date on the other. The flange rests on the case.', 'Base del movimento: bariletto, ruotismo e scappamento da un lato, corona, minuteria e data dall’altro. La flangia appoggia sulla cassa.') },
  { id: 'centreTube', sub: 'frame', en: 'Centre tube', it: 'Tubo centrale', plate: 'IH Z0091640', at: O, depth: [-0.8, 1.7], m: 'steel', dim: { length: HAND_HEIGHTS.centreTube, tubeDiameter: HAND_HEIGHTS.tubeDiameter }, order: 24, side: 1, k: 'VVV', src: ['ih'], link: ['mainPlate', 'cannonPinion', 'secondsWheel'],
    what: t('Tube fixed in the plate. The cannon pinion turns around it, the arbor of the seconds hand inside it.', 'Tubo fisso nella platina. All’esterno gira la calzante dei minuti, all’interno l’albero della lancetta dei secondi.') },
  { id: 'dialSupport', sub: 'frame', en: 'Dial support', it: 'Supporto del quadrante', plate: pos('42', 18), at: O, depth: 'dialSupport', m: 'nickelBrass', dim: { outerDiameter: 25.14 }, order: 5, side: 1, k: 'VVR', link: ['mainPlate', 'dial', 'dateRing'],
    what: t('Ring on the flange of the plate: the dial rests on it, clear of the date ring.', 'Anello sulla flangia della platina: il quadrante vi appoggia, senza toccare il disco della data.') },
  { id: 'barrelBridge', sub: 'frame', en: 'Barrel bridge', it: 'Ponte del bariletto', plate: pos('16', 12), at: O, depth: 'barrelBridge', m: 'rhodium', order: 27, link: ['mainPlate', 'barrelArbor', 'crownWheel', 'click', 'clickSpring', 'barrelBridgeScrew1', 'barrelBridgeScrew2', 'barrelBridgeScrew3'],
    what: t('Holds the upper end of the barrel arbor and carries crown wheel, click and click spring.', 'Regge l’estremità superiore dell’albero del bariletto e porta ruota a corona, cricco e molla del cricco.') },
  { id: 'trainBridge', sub: 'frame', en: 'Train wheel bridge', it: 'Ponte del ruotismo', plate: pos('13', 10), at: O, depth: 'trainBridge', m: 'rhodium', order: 32, link: ['mainPlate', 'intermediateWheel', 'thirdWheel', 'secondsWheel', 'escapeWheel', 'trainBridgeScrew1', 'trainBridgeScrew2'],
    what: t('Holds the upper pivots of intermediate, third, seconds and escape wheels in four jewels.', 'Regge in quattro rubini i perni superiori di ruota intermedia, mediana, dei secondi e di scappamento.') },
  { id: 'balanceBridge', sub: 'frame', en: 'Balance bridge', it: 'Ponte del bilanciere', plate: pos('24-1', 14), at: O, depth: 'balanceBridge', m: 'rhodium', order: 18, link: ['mainPlate', 'balanceStaff', 'upperShock', 'studSupport', 'regulatorCorrector', 'balanceBridgeScrew'],
    what: t('Holds the upper end of the balance with its shock absorber and carries the ETACHRON regulator.', 'Regge l’estremità superiore del bilanciere con il suo ammortizzatore e porta il regolatore ETACHRON.') },
  { id: 'palletBridge', sub: 'frame', en: 'Pallet bridge', it: 'Ponte dell’ancora', plate: pos('22', 14), at: O, depth: 'palletBridge', m: 'rhodium', order: 22, k: 'VRR', link: ['mainPlate', 'palletFork', 'jewelPalletUpper', 'palletBridgeScrew1', 'palletBridgeScrew2'],
    what: t('Small pierced bridge under the balance: it guides the upper pivot of the pallet fork.', 'Piccolo ponte traforato sotto il bilanciere: guida il perno superiore dell’ancora.') },
  { id: 'minuteBridge', sub: 'frame', en: 'Minute train bridge', it: 'Ponte del ruotismo di minuteria', plate: pos('39', 18), at: O, depth: 'minuteBridge', m: 'steel', order: 8, side: 1, k: 'VVR', link: ['mainPlate', 'minuteWheel', 'hourWheel', 'corrector', 'minuteBridgeScrew'],
    what: t('Thin sheet that keeps minute wheel and setting parts in place; its tongue holds the date corrector.', 'Lamierino che trattiene la ruota di minuteria e i pezzi della corona; la sua linguetta tiene il correttore della data.') },
  { id: 'jumperPlate', sub: 'frame', en: 'Date jumper maintaining plate', it: 'Placca di guardia dello scatto-data', code: '7613226054462', plate: pos('41', 18), at: O, depth: 'jumperPlate', m: 'steel', order: 7, side: 1, k: 'VRR', link: ['mainPlate', 'dateJumper', 'dateRing', 'interDateWheel', 'jumperPlateScrew'],
    what: t('Covers the date jumper and holds the date ring down on this side.', 'Copre lo scatto-data e trattiene il disco della data da questo lato.') },
  { id: 'autoFramework', sub: 'frame', en: 'Automatic device framework', it: 'Gabbia del dispositivo automatico', plate: pos('25', 16), at: O, depth: [3.22, 4.18], m: 'rhodium', order: 5, k: 'VVR', link: ['trainBridge', 'barrelBridge', 'ballBearing', 'reversingWheel', 'auxReversingWheel', 'reductionWheel', 'ratchetDriverWheel', 'autoLowerBridge', 'autoFrameworkScrew1', 'autoFrameworkScrew2'],
    what: t('Carries the whole self-winding module, which comes off with two screws. The rotor bearing sits on its central post.', 'Porta tutto il modulo automatico, che si smonta con due viti. Il cuscinetto del rotore sta sul suo perno centrale.') },
  { id: 'autoLowerBridge', sub: 'frame', en: 'Automatic device lower bridge', it: 'Ponte inferiore del dispositivo automatico', code: '7613226025998', plate: pos('30', 16), at: O, depth: 'autoLowerBridge', m: 'rhodium', order: 10, link: ['autoFramework', 'reversingWheel', 'auxReversingWheel', 'reductionWheel', 'autoLowerBridgeScrew'],
    what: t('Closes the module towards the train and holds the other pivots of the winding wheels.', 'Chiude il modulo verso il ruotismo e regge gli altri perni delle ruote di carica.') },
  ...([[11.6, 3.78], [-11.6, -3.78]] as Pt[]).map((_, i): Row => ({ id: `dialFastener${i + 1}`, sub: 'frame', en: `Dial fastener ${i + 1}`, it: `Ferma-quadrante ${i + 1}`, code: '7613226044203', plate: pos('1-1', 8), at: O, depth: [1.68, 1.98], m: 'steel', order: 26, k: 'VRE', link: ['mainPlate', 'dial'],
    what: t('Clip that turns in its recess and grips one of the two dial feet.', 'Fermaglio che ruota nella sua sede e stringe uno dei due piedini del quadrante.') })),
];

interface JewelRow { id: string; en: string; it: string; at: AxisId; depth: readonly [number, number]; r: number; link: string; order: number; side?: 1 | -1; arbor?: string; k?: Row['k']; count?: number }
const jewel = (j: JewelRow): Row => ({
  id: j.id, sub: j.id.includes('Pallet') || j.id.includes('Escape') ? 'escapement' : /Reverser|Aux|Reduction/.test(j.id) ? 'automatic' : j.id === 'jewelBarrel' ? 'energy' : 'train',
  en: `Jewel: ${j.en}`, it: `Rubino: ${j.it}`, plate: j.k ? 'Declared assumption' : 'CT ESI pp. 10, 14, 16', at: A(j.at), depth: j.depth, m: 'ruby', dim: { outerDiameter: j.r * 2 }, order: j.order, side: j.side, arbor: j.arbor, k: j.k ?? 'VVR', jewels: 1, link: [j.link],
  what: j.k ? t('ETA’s drawings show 23 jewels. The other two are placed here, as inner bearings of the reversing wheels, to complete the 25 it declares.', 'I disegni ETA mostrano 23 rubini. Gli altri due sono messi qui, come cuscinetti interni delle invertitrici, per completare i 25 dichiarati.')
    : t(`Pierced ruby that guides a pivot with little friction: ${j.en}.`, `Rubino forato che guida un perno con poco attrito: ${j.it}.`),
});
const jewels: Row[] = [
  jewel({ id: 'jewelBarrel', en: 'barrel arbor, plate side', it: 'albero del bariletto, lato platina', at: 'barrel', depth: [0.52, 0.86], r: 0.6, link: 'barrelArbor', order: 38 }),
  jewel({ id: 'jewelIntermediateLower', en: 'intermediate wheel, lower', it: 'ruota intermedia, inferiore', at: 'intermediate', depth: [0.55, 0.85], r: 0.5, link: 'intermediateWheel', order: 38 }),
  jewel({ id: 'jewelIntermediateUpper', en: 'intermediate wheel, upper', it: 'ruota intermedia, superiore', at: 'intermediate', depth: [3.06, 3.32], r: 0.6, link: 'intermediateWheel', order: 31 }),
  jewel({ id: 'jewelThirdLower', en: 'third wheel, lower', it: 'ruota mediana, inferiore', at: 'third', depth: [0.35, 0.5], r: 0.4, link: 'thirdWheel', order: 25, side: 1 }),
  jewel({ id: 'jewelThirdUpper', en: 'third wheel, upper', it: 'ruota mediana, superiore', at: 'third', depth: [3.08, 3.32], r: 0.42, link: 'thirdWheel', order: 31 }),
  jewel({ id: 'jewelSeconds', en: 'seconds wheel, upper', it: 'ruota dei secondi, superiore', at: 'center', depth: [3.09, 3.33], r: 0.42, link: 'secondsWheel', order: 31 }),
  jewel({ id: 'jewelEscapeLower', en: 'escape wheel, lower', it: 'ruota di scappamento, inferiore', at: 'escape', depth: [1.18, 1.46], r: 0.42, link: 'escapeWheel', order: 38 }),
  jewel({ id: 'jewelEscapeUpper', en: 'escape wheel, upper', it: 'ruota di scappamento, superiore', at: 'escape', depth: [3.08, 3.32], r: 0.3, link: 'escapeWheel', order: 31 }),
  jewel({ id: 'jewelPalletLower', en: 'pallet fork, lower', it: 'ancora, inferiore', at: 'pallet', depth: [1.15, 1.4], r: 0.36, link: 'palletFork', order: 38 }),
  jewel({ id: 'jewelPalletUpper', en: 'pallet fork, upper', it: 'ancora, superiore', at: 'pallet', depth: [1.79, 1.98], r: 0.34, link: 'palletFork', order: 21 }),
  ...([['reverser', 'Reverser', 'reversing wheel', 'ruota d’inversione', 'reversingWheel'], ['auxReverser', 'Aux', 'auxiliary reversing wheel', 'ruota ausiliaria d’inversione', 'auxReversingWheel'], ['reduction', 'Reduction', 'reduction wheel', 'ruota di riduzione', 'reductionWheel']] as const).flatMap(([at, id, en, it, link]) => [
    jewel({ id: `jewel${id}Lower`, en: `${en}, lower`, it: `${it}, inferiore`, at, depth: [3.37, 3.45], r: 0.36, link, order: 11 }), jewel({ id: `jewel${id}Upper`, en: `${en}, upper`, it: `${it}, superiore`, at, depth: [4.06, 4.17], r: 0.36, link, order: 4 }),
  ]),
  jewel({ id: 'jewelReverserInner', en: 'free rim of the reversing wheel', it: 'corona libera della ruota d’inversione', at: 'reverser', depth: [3.905, 4.015], r: 0.43, link: 'reversingWheel', order: 7, arbor: 'reverserLower', k: 'EEE' }),
  jewel({ id: 'jewelAuxInner', en: 'free rim of the auxiliary reversing wheel', it: 'corona libera della ruota ausiliaria', at: 'auxReverser', depth: [3.905, 4.015], r: 0.43, link: 'auxReversingWheel', order: 7, arbor: 'auxLower', k: 'EEE' }),
];

const energy: Row[] = [
  { id: 'barrelDrum', sub: 'energy', en: 'Barrel', it: 'Bariletto', plate: pos('14', 12), at: A('barrel'), depth: 'barrel', m: 'brass', gear: 'barrel', order: 30, arbor: 'barrelDrum', src: ['ct', 'counts'], link: ['mainspring', 'barrelLid', 'intermediateWheel'],
    what: t('Drum pushed by the mainspring. With 101 teeth against 17 it makes one turn in 5 hours 52 minutes.', 'Tamburo spinto dalla molla. Con 101 denti contro 17 fa un giro in 5 ore e 52 minuti.') },
  { id: 'barrelLid', sub: 'energy', en: 'Barrel cover', it: 'Coperchio del bariletto', plate: pos('14', 12), at: A('barrel'), depth: [2.36, 2.51], m: 'brass', order: 28, arbor: 'barrelDrum', k: 'VVE', link: ['barrelDrum', 'barrelArbor'],
    what: t('Closes the barrel and keeps the spring flat.', 'Chiude il bariletto e tiene in piano la molla.') },
  { id: 'mainspring', sub: 'energy', en: 'Mainspring with slipping bridle', it: 'Molla motrice con brida slittante', plate: 'IH p. 3', at: A('barrel'), depth: [1.3, 2.32], m: 'spring', dim: { stripThickness: 0.1 }, order: 29, arbor: 'barrelArbor', k: 'VVE', src: ['ih'], link: ['barrelArbor', 'barrelDrum'],
    what: t('Nivaflex strip that stores the energy. When it is full its outer end slips on the wall of the drum, so the rotor can never overload it. ETA states a sliding moment of 12.2 to 16.6 Nmm, above the 11.9 Nmm of the wound spring.', 'Nastro di Nivaflex che accumula l’energia. A molla carica l’estremità esterna slitta sulla parete del tamburo: il rotore non può sovraccaricarla. ETA indica un momento di slittamento fra 12,2 e 16,6 Nmm, sopra gli 11,9 Nmm della molla carica.') },
  { id: 'barrelArbor', sub: 'energy', en: 'Barrel arbor', it: 'Albero del bariletto', plate: pos('14', 12), at: A('barrel'), depth: [0.5, 3.42], m: 'steel', order: 29, arbor: 'barrelArbor', k: 'VVE', link: ['ratchetWheel', 'mainspring', 'jewelBarrel'],
    what: t('Hooks the inner end of the spring. Its square receives the ratchet wheel.', 'Aggancia l’estremità interna della molla. Il suo quadro riceve il rocchetto.') },
  { id: 'ratchetWheel', sub: 'energy', en: 'Ratchet wheel', it: 'Rocchetto', plate: pos('20', 12), at: A('barrel'), depth: 'ratchetWheel', m: 'steel', gear: 'ratchet', order: 14, arbor: 'barrelArbor', src: ['ct'], link: ['barrelArbor', 'crownWheel', 'ratchetDriverWheel', 'ratchetScrew'],
    what: t('Winds the spring. Crown and rotor both arrive here: the crown wheel on one side, the driving wheel of the automatic device on the other.', 'Carica la molla. Qui arrivano sia la corona sia il rotore: la ruota a corona da un lato, la ruota conduttrice del dispositivo automatico dall’altro.') },
  { id: 'crownWheel', sub: 'energy', en: 'Crown wheel', it: 'Ruota a corona', code: '7613226057326', plate: pos('19', 12), at: A('crownWheel'), depth: 'crownWheel', m: 'steel', gear: 'crownWheel', order: 15, arbor: 'crownWheel', src: ['ct'], link: ['windingPinion', 'ratchetWheel', 'click', 'crownWheelScrew'],
    what: t('Turns the motion of the stem by 90 degrees. Its 26 widely spaced teeth engage every second gap of the ratchet wheel and leave room for the click. Its screw has a left-hand thread.', 'Gira di 90 gradi il moto dell’albero. I suoi 26 denti distanziati entrano in un vano sì e uno no del rocchetto e lasciano posto al cricco. La sua vite ha filettatura sinistra.') },
  { id: 'click', sub: 'energy', en: 'Click', it: 'Cricco', code: '7613226000254', plate: pos('17', 12), at: CLICK_PIVOT, depth: [2.79, 3.2], m: 'steel', order: 16, k: 'VVR', src: ['ct', 'lorenz'], link: ['crownWheel', 'clickSpring', 'barrelBridge'],
    what: t('Stops the spring from unwinding. In this calibre it works on the crown wheel, not on the ratchet wheel.', 'Impedisce alla molla di scaricarsi. In questo calibro lavora sulla ruota a corona, non sul rocchetto.') },
  { id: 'clickSpring', sub: 'energy', en: 'Click spring', it: 'Molla del cricco', code: '7613226028753', plate: pos('18', 12), at: O, depth: [2.79, 2.91], m: 'spring', order: 16, k: 'VVR', src: ['ct'], link: ['click', 'barrelBridge'], what: t('Pushes the click back between the teeth.', 'Rispinge il cricco fra i denti.') },
];

const train: Row[] = [
  { id: 'intermediateWheel', sub: 'train', en: 'Intermediate wheel', it: 'Ruota intermedia', code: '7613226041271', plate: pos('10', 10), at: A('intermediate'), depth: [0.52, 3.32], m: 'brass', gear: 'intermediateWheel', dim: { pinionTeeth: 17 }, order: 36, arbor: 'intermediate', src: ['ct', 'counts'], link: ['barrelDrum', 'thirdWheel', 'jewelIntermediateLower', 'jewelIntermediateUpper'],
    what: t('Second wheel of the train, off centre. It turns in about 59 minutes, not in an hour: the minute hand does not take its motion from here.', 'Seconda ruota del treno, fuori centro. Gira in circa 59 minuti, non in un’ora: la lancetta dei minuti non prende il moto da qui.') },
  { id: 'thirdWheel', sub: 'train', en: 'Third wheel', it: 'Ruota mediana', code: '7613226051010', plate: pos('11', 10), at: A('third'), depth: [0.35, 3.32], m: 'brass', gear: 'thirdWheel', dim: { pinionTeeth: 13 }, order: 35, arbor: 'third', src: ['ct', 'counts', 'lorenz'], link: ['intermediateWheel', 'secondsWheel', 'cannonDriver', 'jewelThirdLower', 'jewelThirdUpper'],
    what: t('One turn in ten minutes. Its pinion does two jobs: the intermediate wheel drives it, and it drives the cannon pinion on the dial side.', 'Un giro in dieci minuti. Il suo pignone fa due lavori: riceve il moto dalla ruota intermedia e muove la calzante sul lato quadrante.') },
  { id: 'secondsWheel', sub: 'train', en: 'Seconds wheel', it: 'Ruota dei secondi', plate: pos('12', 10), at: O, depth: [-HAND_HEIGHTS.secondsAbove, HAND_HEIGHTS.secondsLength - HAND_HEIGHTS.secondsAbove], m: 'brass', gear: 'secondsWheel', dim: { pinionTeeth: 9, length: HAND_HEIGHTS.secondsLength }, order: 34, arbor: 'seconds', k: 'VVV', src: ['ct', 'ih', 'counts'], link: ['thirdWheel', 'escapeWheel', 'secondHand', 'centreTube', 'jewelSeconds'],
    what: t('In the centre, one turn a minute. Its long arbor crosses the movement and carries the seconds hand, which advances eight times a second.', 'Al centro, un giro al minuto. Il suo lungo albero attraversa il movimento e porta la lancetta dei secondi, che avanza otto volte al secondo.') },
];

const escapement: Row[] = [
  { id: 'escapeWheel', sub: 'escapement', en: 'Escape wheel', it: 'Ruota di scappamento', code: '7613226056473', plate: pos('9', 10), at: A('escape'), depth: [1.2, 3.31], m: 'polished', teeth: 20, dim: { pinionTeeth: 9 }, order: 37, arbor: 'escape', src: ['ct', 'counts', 'lorenz'], link: ['secondsWheel', 'palletStoneEntry', 'palletStoneExit', 'jewelEscapeLower', 'jewelEscapeUpper'],
    what: t('Steel wheel with 20 club teeth: the lever lets it through by half a tooth, 9 degrees, at every vibration.', 'Ruota d’acciaio con 20 denti: l’ancora la lascia passare di mezzo dente, 9 gradi, a ogni alternanza.') },
  { id: 'palletFork', sub: 'escapement', en: 'Pallet fork', it: 'Ancora', code: '7613226023642', plate: pos('21', 14), at: A('pallet'), depth: 'palletFork', m: 'steel', order: 23, arbor: 'fork', k: 'VVR', link: ['palletStoneEntry', 'palletStoneExit', 'impulseJewel', 'jewelPalletLower', 'jewelPalletUpper'],
    what: t('Lever that locks and frees the escape wheel and passes its push on to the balance.', 'Leva che blocca e libera la ruota di scappamento e ne trasmette la spinta al bilanciere.') },
  ...(['Entry', 'Exit'] as const).map((n): Row => ({ id: `palletStone${n}`, sub: 'escapement', en: `${n} pallet stone`, it: `Levata di ${n === 'Entry' ? 'entrata' : 'uscita'}`, plate: pos('21', 14), at: A('pallet'), depth: [1.5, 1.7], m: 'ruby', order: 23, arbor: 'fork', k: 'VVR', jewels: 1, link: ['palletFork', 'escapeWheel'],
    what: t('Ruby on which the teeth of the escape wheel lock and then slide, giving the impulse.', 'Rubino su cui i denti della ruota si fermano e poi scivolano, dando l’impulso.') })),
  { id: 'rollerTable', sub: 'escapement', en: 'Roller', it: 'Disco d’impulso', plate: pos('23', 14), at: A('balance'), depth: [1.42, 1.79], m: 'steel', order: 20, arbor: 'balance', k: 'VVE', link: ['balanceStaff', 'impulseJewel', 'palletFork'], what: t('Carries the impulse jewel; the small disc under it prevents the lever from moving at the wrong time.', 'Porta l’ellisse; il piccolo disco sotto di esso impedisce all’ancora di muoversi fuori tempo.') },
  { id: 'impulseJewel', sub: 'escapement', en: 'Impulse jewel', it: 'Ellisse', plate: pos('23', 14), at: A('balance'), depth: [1.5, 1.78], m: 'ruby', order: 20, arbor: 'balance', k: 'VVR', jewels: 1, link: ['rollerTable', 'palletFork'],
    what: t('Enters the fork at every vibration: it unlocks the wheel and receives the impulse. Lift angle 50 degrees.', 'Entra nella forchetta a ogni alternanza: sblocca la ruota e riceve l’impulso. Angolo di levata 50 gradi.') },
];

const B = A('balance');
const regulator: Row[] = [
  { id: 'balanceWheel', sub: 'regulator', en: 'Balance', it: 'Bilanciere', plate: pos('23', 14), at: B, depth: 'balanceWheel', m: 'balanceAlloy', dim: { diameter: BALANCE.outerRadius * 2, arms: BALANCE.arms }, order: 20, arbor: 'balance', k: 'VVR', link: ['balanceStaff', 'hairspring', 'stopLever'],
    what: t('Annular gilt balance with three arms: it swings at 4 Hz and measures the time. ETA allows amplitudes from 200 to 315 degrees.', 'Bilanciere anulare dorato a tre bracci: oscilla a 4 Hz e misura il tempo. ETA ammette ampiezze da 200 a 315 gradi.') },
  { id: 'balanceStaff', sub: 'regulator', en: 'Balance staff', it: 'Asse del bilanciere', plate: pos('23', 14), at: B, depth: [1.04, 3.26], m: 'polished', order: 20, arbor: 'balance', k: 'VVE', link: ['balanceWheel', 'rollerTable', 'hairspring', 'upperShock', 'lowerShock'], what: t('Axis of the balance; its two thin pivots turn in the shock absorbers.', 'Asse del bilanciere; i suoi due perni sottili girano negli ammortizzatori.') },
  { id: 'hairspring', sub: 'regulator', en: 'Hairspring', it: 'Spirale', plate: 'IH p. 3', at: B, depth: 'hairspring', m: 'blued', dim: { coils: HAIRSPRING.turns, stripThickness: HAIRSPRING.thickness }, order: 19, k: 'VVE', src: ['ih', 'ct'], link: ['balanceStaff', 'stud', 'lowerIndex'],
    what: t('Flat spring that returns the balance to its dead point. Seen from the caseback it runs outwards anticlockwise; the last arc passes between the pins of the index and ends in the stud. Only the part inside the pins bends.', 'Molla piana che riporta il bilanciere al punto morto. Vista dal fondello corre verso l’esterno in senso antiorario; l’ultimo arco passa fra le spinette della racchetta e finisce nel pitone. Si flette solo la parte dentro le spinette.') },
  { id: 'stud', sub: 'regulator', en: 'Stud', it: 'Pitone', plate: pos('23', 14), at: B, depth: [2.5, 3.55], m: 'steel', order: 19, k: 'VVR', link: ['hairspring', 'studSupport'], what: t('Holds the outer end of the hairspring.', 'Trattiene l’estremità esterna della spirale.') },
  { id: 'studSupport', sub: 'regulator', en: 'Stud support', it: 'Porta-pitone', code: '7613226046092', plate: pos('24-2', 14), at: B, depth: [3.35, 3.43], m: 'steel', order: 16, k: 'VVR', link: ['stud', 'balanceBridge', 'lowerIndex'], what: t('Slit ring clipped on the neck of the bridge. Moving it would turn the whole spring and centre the beat: another adjustment from the rate, kept at its nominal place in this model.', 'Anello elastico agganciato al collo del ponte. Spostandolo ruoterebbe tutta la spirale e si centrerebbe il punto morto: è una regolazione diversa dalla marcia, qui tenuta al valore nominale.') },
  { id: 'lowerIndex', sub: 'regulator', en: 'Lower index, ETACHRON', it: 'Racchetta inferiore, ETACHRON', code: '7613226048713', plate: pos('24-3', 14), at: B, depth: [2.55, 3.65], m: 'steel', order: 15, k: 'VVR', link: ['hairspring', 'studSupport', 'upperIndex'],
    what: t('Its two pins hold the terminal arc of the hairspring. Away from the stud the spring that works is shorter and the watch gains. Turning the block of the pins would change their play, a third adjustment that this model keeps fixed.', 'Le sue due spinette tengono l’arco terminale della spirale. Allontanandosi dal pitone la molla che lavora si accorcia e l’orologio anticipa. Ruotando il blocchetto cambierebbe il gioco delle spinette, una terza regolazione che qui resta fissa.') },
  { id: 'upperIndex', sub: 'regulator', en: 'Upper index for fine timing', it: 'Racchetta superiore per la regolazione fine', code: '7613226033832', plate: pos('24-4', 14), at: B, depth: [3.55, 3.625], m: 'polished', order: 14, k: 'VVR', link: ['lowerIndex', 'regulatorCorrector', 'upperShock'], what: t('Its fork embraces the head of the eccentric screw and turns the lower index with it, by less than one degree.', 'La sua forcella abbraccia la testa della vite eccentrica e trascina la racchetta inferiore, di meno di un grado.') },
  { id: 'regulatorCorrector', sub: 'regulator', en: 'Regulator corrector', it: 'Correttore della racchetta', plate: pos('24-5', 14), at: [B[0] + REGULATOR.screw[0], B[1] + REGULATOR.screw[1]], depth: [3, 3.76], m: 'polished', order: 13, k: 'VVR', src: ['ct', 'portal'], link: ['upperIndex', 'balanceBridge'], what: t('Screw with its head out of centre, between the engraved signs. Towards + the watch gains, towards - it loses.', 'Vite con la testa fuori centro, fra i segni incisi. Verso + l’orologio anticipa, verso - ritarda.') },
  ...([['upperShock', 'Upper', 'superiore', [2.96, 3.73], 12, -1, '24-6'], ['lowerShock', 'Lower', 'inferiore', [0.42, 1.4], 25, 1, '1-2']] as const).map(([id, en, it, d, order, side, p]): Row => ({
    id, sub: 'regulator', en: `${en} shock absorber`, it: `Ammortizzatore ${it}`, plate: pos(p, 14), at: B, depth: d, m: 'polished', order, side, k: 'VVE', jewels: 2, link: ['balanceStaff', side === 1 ? 'mainPlate' : 'balanceBridge'],
    what: t('Pierced jewel and cap jewel held by a spring: they give way in a shock and come back into place.', 'Rubino forato e controperno tenuti da una molla: in un urto cedono e poi tornano al loro posto.') })),
];

const automatic: Row[] = [
  { id: 'rotor', sub: 'automatic', en: 'Oscillating weight', it: 'Massa oscillante', plate: pos('31-1', 16), at: O, depth: [3.24, 4.6], m: 'rhodium', dim: { diameter: 25.28 }, order: 2, arbor: 'rotor', k: 'VVR', src: ['ct', 'ih', 'portal'], link: ['ballBearing', 'rotorScrew'],
    what: t('Half disc with a rim of heavy metal. Gravity keeps it down while the wrist turns the movement under it.', 'Mezzo disco con l’orlo di metallo pesante. La gravità lo tiene in basso mentre il polso gli fa girare sotto il movimento.') },
  { id: 'ballBearing', sub: 'automatic', en: 'Ball bearing with gear', it: 'Cuscinetto a sfere con dentatura', code: '7613226038509', plate: pos('31-2', 16), at: O, depth: [3.88, 4.5], m: 'polished', gear: 'rotorGear', dim: { balls: 7 }, order: 3, arbor: 'rotor', k: 'VVR', src: ['ct', 'portal'], link: ['rotor', 'autoFramework', 'reversingWheel', 'auxReversingWheel'],
    what: t('Carries the rotor on seven balls. The teeth of its outer race drive both reversing wheels.', 'Porta il rotore su sette sfere. I denti dell’anello esterno muovono entrambe le ruote d’inversione.') },
  { id: 'reversingWheel', sub: 'automatic', en: 'Reversing wheel', it: 'Ruota d’inversione', code: '7613226044098', plate: pos('28', 16), at: A('reverser'), depth: [3.37, 4.17], m: 'brass', gear: 'reverserUpper', dim: { lowerTeeth: 30, pinionTeeth: 11 }, order: 8, arbor: 'reverser', k: 'VVR', src: ['ct', 'lorenz'], link: ['ballBearing', 'auxReversingWheel', 'reductionWheel', 'jewelReverserLower', 'jewelReverserUpper', 'jewelReverserInner'],
    what: t('Two toothed rims with clicks between them. The rotor turns one rim; the clicks carry the other along in one direction only, and that one drives the reduction wheel.', 'Due corone dentate con cricchetti in mezzo. Il rotore gira una corona; i cricchetti trascinano l’altra in un solo verso, ed è questa che muove la ruota di riduzione.') },
  { id: 'auxReversingWheel', sub: 'automatic', en: 'Auxiliary reversing wheel', it: 'Ruota ausiliaria d’inversione', code: '7613226023543', plate: pos('27', 16), at: A('auxReverser'), depth: [3.37, 4.17], m: 'brass', gear: 'auxUpper', dim: { lowerTeeth: 30 }, order: 8, arbor: 'auxReverser', k: 'VVR', src: ['ct', 'lorenz'], link: ['ballBearing', 'reversingWheel', 'jewelAuxLower', 'jewelAuxUpper', 'jewelAuxInner'],
    what: t('Couples when the rotor turns the other way and drives the reversing wheel through their upper rims, which mesh. The direction of the reversing wheel is therefore always the same.', 'Si accoppia quando il rotore gira nell’altro verso e muove la ruota d’inversione tramite le corone superiori, che ingranano fra loro. Così la ruota d’inversione gira sempre nello stesso verso.') },
  { id: 'reductionWheel', sub: 'automatic', en: 'Reduction wheel', it: 'Ruota di riduzione', code: '7613226012943', plate: pos('29', 16), at: A('reduction'), depth: [3.37, 4.17], m: 'brass', gear: 'reductionWheel', dim: { pinionTeeth: 9 }, order: 9, arbor: 'reduction', k: 'VVR', src: ['ct'], link: ['reversingWheel', 'ratchetDriverWheel', 'jewelReductionLower', 'jewelReductionUpper'], what: t('First step of the reduction: it turns fast motion with little force into slower motion with more force.', 'Primo passo della riduzione: trasforma un moto veloce con poca forza in un moto più lento con più forza.') },
  { id: 'ratchetDriverWheel', sub: 'automatic', en: 'Ratchet wheel driving wheel', it: 'Ruota conduttrice del rocchetto', code: '7613226054400', plate: pos('26', 16), at: A('ratchetDriver'), depth: [3.2, 3.6], m: 'brass', gear: 'ratchetDriverWheel', dim: { pinionTeeth: 9 }, order: 11, arbor: 'ratchetDriver', k: 'VVR', src: ['ct'], link: ['reductionWheel', 'ratchetWheel', 'autoFramework'], what: t('Last wheel of the module: its pinion of nine leaves turns the ratchet wheel.', 'Ultima ruota del modulo: il suo pignone da nove ali gira il rocchetto.') },
];

const keyless: Row[] = [
  { id: 'stem', sub: 'keyless', en: 'Winding stem', it: 'Albero di carica', plate: pos('4', 8), at: [10, 0], depth: [STEM_DEPTH - 0.52, STEM_DEPTH + 0.52], m: 'steel', dim: { diameter: 0.9, length: STEM.cut - STEM.inner, strokeOne: STEM_TRAVEL[1], strokeTwo: STEM_TRAVEL[2] - STEM_TRAVEL[1] }, order: 24, arbor: 'stem', k: 'VVR', explode: ALONG, link: ['crown', 'slidingPinion', 'windingPinion', 'settingLever'],
    what: t('Joins crown and movement. Pulled by 0.30 mm it corrects the date, by 0.80 mm it sets the hands.', 'Unisce corona e movimento. Estratto di 0,30 mm corregge la data, di 0,80 mm regola le lancette.') },
  { id: 'slidingPinion', sub: 'keyless', en: 'Sliding pinion', it: 'Pignone scorrevole', code: '7613226053519', plate: pos('2', 8), at: [9, 0], depth: [STEM_DEPTH - 0.89, STEM_DEPTH + 0.89], m: 'steel', dim: { diameter: 1.78 }, order: 24, arbor: 'slidingPinion', k: 'VVE', explode: ALONG, link: ['stem', 'windingPinion', 'yoke', 'stopLever', 'settingWheel'],
    what: t('Slides on the square of the stem. Outwards its ratchet teeth wind; inwards its crown teeth drive the setting wheel.', 'Scorre sul quadro dell’albero. Verso l’esterno i denti a sega caricano; verso l’interno i denti a corona muovono il rinvio.') },
  { id: 'windingPinion', sub: 'keyless', en: 'Winding pinion', it: 'Pignone di carica', code: '7613226057111', plate: pos('3', 8), at: [9.93, 0], depth: [0.4, 3.2], m: 'steel', gear: 'windingPinion', dim: { diameter: 2.8 }, order: 24, arbor: 'windingPinion', k: 'VVR', explode: ALONG, link: ['stem', 'slidingPinion', 'crownWheel'], what: t('Loose on the stem: the sliding pinion turns it only clockwise. It drives the crown wheel.', 'Libero sull’albero: il pignone scorrevole lo gira solo in senso orario. Muove la ruota a corona.') },
  { id: 'settingLever', sub: 'keyless', en: 'Setting lever', it: 'Leva del tiretto', code: '7613226048171', plate: pos('6', 8), at: KEYLESS.settingLever, depth: [0.41, 1.62], m: 'steel', order: 15, side: 1, k: 'VRR', src: ['ct'], link: ['stem', 'yoke', 'correctorLever', 'settingLeverJumper'], what: t('Its pin lies in the groove of the stem: pulling the crown turns it, and it commands yoke and corrector lever.', 'Il suo perno sta nella gola dell’albero: tirando la corona ruota, e comanda bascula e leva del correttore.') },
  { id: 'settingLeverJumper', sub: 'keyless', en: 'Setting lever jumper', it: 'Scatto del tiretto', plate: pos('8', 8), at: O, depth: 'settingLeverJumper', m: 'spring', order: 13, side: 1, k: 'VVR', src: ['ct'], link: ['settingLever', 'yoke', 'mainPlate', 'settingLeverJumperScrew'], what: t('Spring plate that covers the levers, gives the three clicks of the crown and pushes the yoke.', 'Piastrina elastica che copre le leve, dà i tre scatti della corona e spinge la bascula.') },
  { id: 'yoke', sub: 'keyless', en: 'Yoke', it: 'Bascula del pignone scorrevole', code: '7613226032965', plate: pos('7', 8), at: KEYLESS.yoke, depth: 'yoke', m: 'steel', order: 16, side: 1, k: 'VVR', src: ['ct'], link: ['slidingPinion', 'settingLever', 'settingLeverJumper'], what: t('Lies in the groove of the sliding pinion and moves it along the stem.', 'Sta nella gola del pignone scorrevole e lo sposta lungo l’albero.') },
  { id: 'correctorLever', sub: 'keyless', en: 'Corrector lever', it: 'Leva del correttore', code: '7613226016064', plate: pos('5', 8), at: KEYLESS.correctorLever, depth: [0.42, 1.32], m: 'steel', order: 17, side: 1, k: 'VVR', src: ['ct'], link: ['settingLever', 'settingWheel'], what: t('Carries the setting wheel on a post and swings it to the date corrector or to the minute wheel.', 'Porta il rinvio su un perno e lo accosta al correttore della data o alla ruota di minuteria.') },
  { id: 'settingWheel', sub: 'keyless', en: 'Setting wheel', it: 'Rinvio', code: '7613226074163', plate: pos('32', 18), at: KEYLESS.settingWheel, depth: 'settingWheel', m: 'steel', teeth: KEYLESS.settingTeeth, order: 14, side: 1, arbor: 'settingWheel', k: 'VVR', src: ['ct'], link: ['correctorLever', 'slidingPinion', 'minuteWheel', 'corrector'], what: t('One small wheel for two jobs: at the first position it turns the date corrector, at the second the minute wheel.', 'Una sola ruotina per due lavori: nella prima posizione gira il correttore della data, nella seconda la ruota di minuteria.') },
  { id: 'stopLever', sub: 'keyless', en: 'Stop lever', it: 'Leva stop', code: '7613226043121', plate: pos('15', 12), at: KEYLESS.stopLever, depth: 'stopLever', m: 'spring', order: 28, k: 'VVR', src: ['ct'], link: ['slidingPinion', 'balanceWheel'], what: t('Its fork follows the groove of the sliding pinion. With the crown fully out its tip touches the rim of the balance and stops the seconds.', 'La sua forcella segue la gola del pignone scorrevole. A corona tutta estratta la punta tocca l’orlo del bilanciere e ferma i secondi.') },
];

const motion: Row[] = [
  { id: 'cannonDriver', sub: 'motion', en: 'Cannon pinion driving wheel', it: 'Conduttore della calzante', plate: pos('33', 18), at: O, depth: 'cannonDriver', m: 'nickelBrass', gear: 'cannonDriver', order: 11, side: 1, arbor: 'cannonDriver', k: 'VVR', src: ['ct', 'counts', 'lorenz'], link: ['thirdWheel', 'cannonPinion'], what: t('Driven by the third pinion, one turn an hour. Its two bars grip the cannon pinion: this is the friction that slips while the hands are set.', 'Mosso dal pignone della ruota mediana, un giro all’ora. Le sue due barre stringono la calzante: è la frizione che slitta quando si regolano le lancette.') },
  { id: 'cannonPinion', sub: 'motion', en: 'Cannon pinion', it: 'Pignone calzante', plate: pos('33', 18), at: O, depth: [-HAND_HEIGHTS.cannonAbove, HAND_HEIGHTS.cannonLength - HAND_HEIGHTS.cannonAbove], m: 'steel', gear: 'cannonPinion', dim: { length: HAND_HEIGHTS.cannonLength, tubeDiameter: HAND_HEIGHTS.minuteFit }, order: 11, side: 1, arbor: 'cannon', k: 'VVV', src: ['ih', 'counts'], link: ['cannonDriver', 'minuteWheel', 'minuteHand', 'centreTube'], what: t('Carries the minute hand and drives the minute wheel.', 'Porta la lancetta dei minuti e muove la ruota di minuteria.') },
  { id: 'minuteWheel', sub: 'motion', en: 'Minute wheel', it: 'Ruota della minuteria', code: '7613226031128', plate: pos('34', 18), at: A('minuteWheel'), depth: [0.1, 0.55], m: 'nickelBrass', gear: 'minuteWheel', dim: { pinionTeeth: 12 }, order: 10, side: 1, arbor: 'minuteWheel', k: 'VVR', src: ['ct'], link: ['cannonPinion', 'hourWheel', 'settingWheel'], what: t('Slows the motion down by twelve between minutes and hours, and lets the crown reach the hands.', 'Riduce di dodici volte il moto fra minuti e ore, e permette alla corona di arrivare alle lancette.') },
  { id: 'hourWheel', sub: 'motion', en: 'Hour wheel', it: 'Ruota delle ore', plate: pos('37', 18), at: O, depth: [-HAND_HEIGHTS.hourAbove, HAND_HEIGHTS.hourLength - HAND_HEIGHTS.hourAbove], m: 'nickelBrass', gear: 'hourWheel', dim: { length: HAND_HEIGHTS.hourLength, tubeDiameter: HAND_HEIGHTS.hourFit }, order: 9, side: 1, arbor: 'hour', k: 'VVV', src: ['ct', 'ih'], link: ['minuteWheel', 'hourHand', 'interDateWheel'], what: t('One turn in twelve hours. It carries the hour hand and starts the date train.', 'Un giro in dodici ore. Porta la lancetta delle ore e avvia il ruotismo della data.') },
];

const calendar: Row[] = [
  { id: 'interDateWheel', sub: 'calendar', en: 'Intermediate date wheel', it: 'Ruota intermedia della data', plate: pos('41', 18), at: A('interDate'), depth: [0.09, 0.56], m: 'nickelBrass', gear: 'interDateWheel', dim: { pinionTeeth: 12 }, order: 8, side: 1, arbor: 'interDate', k: 'VVR', src: ['ct'], link: ['hourWheel', 'dateDriver', 'jumperPlate'], what: t('Halves the speed of the hour wheel: 24 teeth on it, 12 on its pinion.', 'Dimezza la velocità della ruota delle ore: 24 denti, 12 sul suo pignone.') },
  { id: 'dateDriver', sub: 'calendar', en: 'Date indicator driving wheel', it: 'Ruota conduttrice della data', code: '7613226014053', plate: pos('38', 18), at: A('dateDriver'), depth: [0.17, 0.54], m: 'nickelBrass', gear: 'dateDriver', order: 9, side: 1, arbor: 'dateDriver', k: 'VVR', src: ['ct'], link: ['interDateWheel', 'dateRing'], what: t('One turn a day. Its finger pushes the ring slowly before midnight; then the jumper completes the change with a snap. ETA calls it semi-instantaneous.', 'Un giro al giorno. Il suo dito spinge piano il disco prima di mezzanotte; poi lo scatto completa il cambio di colpo. ETA lo chiama semi-istantaneo.') },
  { id: 'dateRing', sub: 'calendar', en: 'Date indicator', it: 'Indicatore della data', plate: `${pos('36', 18)}; IH Z0465620`, at: O, depth: 'dateRing', m: 'dateWhite', teeth: DATE_RING.teeth, dim: { outerDiameter: DATE_RING.outer * 2, innerDiameter: DATE_RING.inner * 2 }, order: 9, side: 1, arbor: 'dateRing', k: 'VVV', src: ['ih', 'ct'], link: ['dateDriver', 'dateJumper', 'corrector', 'dialSupport'], what: t('Printed ring with 31 inner teeth, one for each day.', 'Disco stampato con 31 denti interni, uno per giorno.') },
  { id: 'dateJumper', sub: 'calendar', en: 'Date jumper', it: 'Scatta-data', code: '7613226036208', plate: pos('40', 18), at: O, depth: 'dateJumper', m: 'spring', order: 8, side: 1, k: 'VRR', src: ['ct'], link: ['dateRing', 'jumperPlate'], what: t('Bent spring blade: its beak holds the ring between two teeth and makes it snap forward.', 'Lamina elastica piegata: il suo becco tiene il disco fra due denti e lo fa scattare in avanti.') },
  { id: 'corrector', sub: 'calendar', en: 'Date corrector', it: 'Correttore della data', code: '7613226033115', plate: pos('35', 18), at: A('corrector'), depth: [0.17, 0.95], m: 'steel', teeth: KEYLESS.correctorTeeth, order: 10, side: 1, arbor: 'corrector', k: 'VVE', src: ['ct', 'lorenz', 'rodania'], link: ['settingWheel', 'dateRing', 'minuteBridge'], what: t('Pushes the date ring when the crown, at the first position, is turned clockwise. The other way its fingers slip behind the teeth.', 'Spinge il disco della data quando la corona, nella prima posizione, gira in senso orario. Nell’altro verso le sue dita scivolano dietro i denti.') },
];

const DEMO = t(' It belongs to a watch, not to the movement.', ' Appartiene a un orologio, non al movimento.');
const hand = (id: string, en: string, it: string, d: number, thickness: number, order: number, arbor: string, link: string, length: number, whatEn: string, whatIt: string): Row =>
  ({ id, sub: 'hands', en, it, plate: 'Demonstration', at: O, depth: [d - thickness, d], m: 'handBlue', dim: { length }, order, side: 1, arbor, k: 'EVE', src: ['ih'], link: [link], what: t(whatEn + DEMO.en, whatIt + DEMO.it) });
const hands: Row[] = [
  { id: 'dial', sub: 'hands', en: 'Dial', it: 'Quadrante', plate: 'Demonstration; IH Z0091446', at: O, depth: [-0.4, 0], m: 'dialSilver', dim: { diameter: 28.2 }, order: 4, side: 1, k: 'EVE', src: ['ih'], link: ['dialSupport', 'dialFastener1', 'dialFastener2'], what: t(`Original dial of this model. Date window at 3 o’clock and feet follow ETA’s drawing.${DEMO.en}`, `Quadrante originale di questo modello. Finestra della data a ore 3 e piedini seguono il disegno ETA.${DEMO.it}`) },
  hand('hourHand', 'Hour hand', 'Lancetta delle ore', -0.72, 0.13, 3, 'hour', 'hourWheel', 8, 'Shows the hours.', 'Indica le ore.'),
  hand('minuteHand', 'Minute hand', 'Lancetta dei minuti', -1.13, 0.13, 2, 'cannon', 'cannonPinion', 12.4, 'Shows the minutes.', 'Indica i minuti.'),
  hand('secondHand', 'Seconds hand', 'Lancetta dei secondi', -1.55, 0.09, 1, 'seconds', 'secondsWheel', 13, 'Eight small steps a second, one for each vibration.', 'Otto piccoli passi al secondo, uno per alternanza.'),
  { id: 'crown', sub: 'hands', en: 'Crown', it: 'Corona', plate: 'Demonstration', at: [STEM.crown, 0], depth: [STEM_DEPTH - 2.6, STEM_DEPTH + 2.6], m: 'polished', dim: { diameter: 5.2 }, order: 24, side: 1, arbor: 'stem', k: 'EVE', src: ['ih'], explode: ALONG, link: ['stem'], what: t(`Winds the watch, corrects the date and sets the time.${DEMO.en}`, `Carica l’orologio, corregge la data e regola l’ora.${DEMO.it}`) },
];

/** Removal order of the screws, next to the part they fix. */
const SCREW_ORDER: Record<string, number> = {
  rotorScrew: 1, autoFrameworkScrew: 4, autoLowerBridgeScrew: 11, balanceBridgeScrew: 12, crownWheelScrew: 14, ratchetScrew: 13, palletBridgeScrew: 21, barrelBridgeScrew: 25, trainBridgeScrew: 31, minuteBridgeScrew: 7, jumperPlateScrew: 6, settingLeverJumperScrew: 12,
};
const all: Row[] = [...frame, ...jewels, ...energy, ...train, ...escapement, ...regulator, ...automatic, ...keyless, ...motion, ...calendar, ...hands];
const byId = new Map(all.map((r) => [r.id, r]));
const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
const screws: Row[] = SCREWS.map((s): Row => {
  const fixed = byId.get(s.fixes) as Row;
  const base = s.id.replace(/\d$/, '');
  const n = s.id.slice(base.length);
  const { headRadius, headHeight, shankRadius, shankLength } = s.shape;
  return {
    id: s.id, sub: fixed.sub, en: `Screw: ${lower(fixed.en)}${n ? ` ${n}` : ''}`, it: `Vite: ${lower(fixed.it)}${n ? ` ${n}` : ''}`, plate: pos(s.position, 4), at: s.at, depth: [s.depth, s.depth], m: s.side === -1 && s.id !== 'crownWheelScrew' ? 'handBlue' : 'polished',
    dim: { headDiameter: headRadius * 2, headHeight, shankDiameter: shankRadius * 2, shankLength }, order: SCREW_ORDER[base], side: s.side, k: 'VVE', src: ['ct'], link: [s.fixes],
    what: t(`Fixes this part: ${lower(fixed.en)}. Head and length are estimates.`, `Fissa questo pezzo: ${lower(fixed.it)}. Testa e lunghezza sono stime.`),
  };
});

export const components: readonly ComponentDef[] = [...all, ...screws].map(component);
