import type { ComponentDef } from '../../../data/types';
import type { Pt } from '../../../geometry/PlanGeometry';
import type { CoaxialLayers } from '../../common/coaxial/build';
import { CoaxialGeometry } from '../../common/coaxial/CoaxialGeometry';
import { coaxialRows } from '../../common/coaxial/rows';
import { OF_A_WATCH, registrar, text as t, type Row as SharedRow } from '../../common/register';
import { CLICK_PIVOT, STEM } from '../geometry/windingParts';
import { AXES, BALANCE, DATE_RING, DEPTHS, DIAL_SEAT, ESCAPEMENT, GEARS, HAIRSPRING, HAND_HEIGHTS as H, INERTIA, KEYLESS, MOVEMENT_RADIUS, STEM_DEPTH, STEM_TRAVEL, type AxisId, type LevelId } from './layout';
import { SCREWS } from './screws';

/**
 * Component register of the 8800. Grades say how much is known of identity, position and shape: what the photographs or Omega's texts
 * show is verified, what follows from them is reconstructed, the rest is an estimate. `order` is the step of the disassembly.
 */
type Row = SharedRow<LevelId>;
const SEEN = 'Omega, photograph of the caseback';
const REBUILT = 'Reconstruction';
const component = registrar<LevelId>({ seat: DIAL_SEAT, depths: DEPTHS, gears: GEARS, k: 'REE', src: ['model'] });

export const COAXIAL_LAYERS: CoaxialLayers = { impulse: DEPTHS.impulse, lever: DEPTHS.lever, wheel: DEPTHS.escapeWheel, leverArbor: [0.92, 1.95], banking: [1.08, 1.54], roller: [1.13, 1.72] };

const O: Pt = [0, 0];
const A = (id: AxisId): Pt => AXES[id];
const ALONG: [number, number, number] = [1, 0, 0];

const frame: Row[] = [
  { id: 'mainPlate', sub: 'frame', en: 'Main plate', it: 'Platina', plate: SEEN, at: O, depth: [0, 2.1], m: 'rhodium', dim: { diameter: MOVEMENT_RADIUS * 2 }, order: 67, k: 'VVE', src: ['photos', 'cc'], link: ['barrelBridge', 'trainBridge', 'balanceBridge', 'escapementCock', 'centreTube', 'barrelDrum', 'dial'],
    what: t('Base of the movement. Only its edge shows on the photographs; pockets and dial side follow from the parts they receive.', 'Base del movimento. Nelle fotografie se ne vede solo il bordo; sedi e lato quadrante seguono dai pezzi che ricevono.') },
  { id: 'centreTube', sub: 'frame', en: 'Centre tube', it: 'Tubo centrale', plate: REBUILT, at: O, depth: [-H.tube, 1.6], m: 'steel', dim: { tubeDiameter: H.tubeDiameter }, order: 66, link: ['mainPlate', 'cannonPinion', 'secondsWheel'],
    what: t('Fixed in the plate. The cannon pinion turns around it, the arbor of the seconds hand inside it.', 'Fisso nella platina. All’esterno gira la calzante dei minuti, all’interno l’albero dei secondi.') },
  { id: 'barrelBridge', sub: 'frame', en: 'Barrel bridge', it: 'Ponte del bariletto', plate: REBUILT, at: O, depth: 'barrelBridge', m: 'arabesque', order: 47, link: ['mainPlate', 'barrelArbor', 'crownWheel', 'click', 'clickSpring', 'jewelBarrelUpper', 'jewelDriverLower'],
    what: t('Holds the upper end of the barrel arbor and carries crown wheel and click. The automatic device hides it on every photograph.', 'Regge l’estremità superiore dell’albero del bariletto e porta ruota a corona e cricco. In tutte le fotografie è nascosto dal dispositivo automatico.') },
  { id: 'trainBridge', sub: 'frame', en: 'Train wheel bridge', it: 'Ponte del ruotismo', plate: REBUILT, at: O, depth: 'trainBridge', m: 'arabesque', order: 49, link: ['mainPlate', 'secondWheel', 'thirdWheel', 'secondsWheel', 'intermediateWheel'],
    what: t('Holds the upper pivots of the going train. Through the middle of the bearing its central jewel can be seen, as on the photographs.', 'Regge i perni superiori del ruotismo. Attraverso il centro del cuscinetto si vede il suo rubino centrale, come nelle fotografie.') },
  { id: 'escapementCock', sub: 'frame', en: 'Escapement cock', it: 'Ponticello dello scappamento', plate: REBUILT, at: O, depth: 'escapementCock', m: 'rhodium', order: 58, link: ['mainPlate', 'escapeWheel', 'palletFork', 'jewelEscapeUpper', 'jewelLeverUpper'],
    what: t('Small bridge under the balance for the upper pivots of co-axial wheel and lever: the balance passes over both axes, so neither arbor can reach higher.', 'Piccolo ponte sotto il bilanciere per i perni superiori di ruota co-assiale e ancora: il bilanciere passa sopra entrambi gli assi, quindi nessuno dei due alberi può salire oltre.') },
  { id: 'balanceBridge', sub: 'frame', en: 'Balance bridge', it: 'Ponte passante del bilanciere', plate: SEEN, at: O, depth: 'balanceBridge', m: 'arabesque', order: 40, k: 'VVR', src: ['photos'], link: ['mainPlate', 'balanceStaff', 'upperShock', 'studCarrier', 'balanceBridgeScrew1', 'balanceBridgeScrew2'],
    what: t('A bridge held at both ends, not a cock with one foot: it gives the balance a stiffer seat.', 'Un ponte fissato alle due estremità, non un ponticello con un solo piede: dà al bilanciere una sede più rigida.') },
  { id: 'autoFramework', sub: 'frame', en: 'Automatic bridge', it: 'Ponte del dispositivo automatico', plate: SEEN, at: O, depth: [3.1, 4.4], m: 'arabesque', order: 31, k: 'VVR', src: ['photos'], link: ['trainBridge', 'barrelBridge', 'ballBearing', 'reversingWheel', 'auxReversingWheel', 'reductionWheel', 'ratchetDriverWheel', 'autoLowerBridge'],
    what: t('The large bridge under the rotor. It carries the bearing and the wheels that wind the spring; four of its jewels show on the photographs.', 'Il grande ponte sotto il rotore. Porta il cuscinetto e le ruote che caricano la molla; quattro dei suoi rubini si vedono nelle fotografie.') },
  { id: 'autoLowerBridge', sub: 'frame', en: 'Automatic device lower bridge', it: 'Ponte inferiore del dispositivo automatico', plate: REBUILT, at: O, depth: 'autoLowerBridge', m: 'rhodium', order: 37, link: ['autoFramework', 'reversingWheel', 'auxReversingWheel', 'reductionWheel', 'autoLowerBridgeScrew'],
    what: t('Holds the other pivots of the winding wheels.', 'Regge gli altri perni delle ruote di carica.') },
  { id: 'calendarPlate', sub: 'frame', en: 'Calendar cover', it: 'Coperchio del calendario', plate: REBUILT, at: O, depth: 'calendarPlate', m: 'steel', order: 6, side: 1, link: ['mainPlate', 'dateRing', 'hourWheel', 'minuteWheel', 'calendarPlateScrew1'],
    what: t('Thin sheet that holds down the teeth of the date ring and the wheels under it.', 'Lamierino che trattiene la dentatura del disco della data e le ruote sottostanti.') },
];

interface JewelRow { id: string; en: string; it: string; at: AxisId; depth: Pt; r: number; link: string; order: number; side?: 1 | -1; arbor?: string; seen?: boolean }
const jewel = (j: JewelRow): Row => ({
  id: j.id, sub: /Lever|Escape/.test(j.id) ? 'escapement' : /Reverser|Aux|Reduction|Driver/.test(j.id) ? 'automatic' : /Barrel/.test(j.id) ? 'energy' : j.side === 1 ? 'motion' : 'train',
  en: `Jewel: ${j.en}`, it: `Rubino: ${j.it}`, plate: j.seen ? SEEN : REBUILT, at: A(j.at), depth: j.depth, m: 'ruby', dim: { outerDiameter: j.r * 2 }, order: j.order, side: j.side, arbor: j.arbor, k: j.seen ? 'RVR' : 'EEE', src: j.seen ? ['photos'] : ['model'], jewels: 1, link: [j.link],
  what: j.seen ? t(`A jewel seen here on Omega’s photographs. That it guides the ${j.en} is an inference from the distances between the axes.`, `Un rubino visibile qui nelle fotografie Omega. Che guidi ${j.it} è una deduzione dalle distanze fra gli assi.`)
    : t(`Pierced ruby that guides a pivot: ${j.en}. The published 35 jewels are placed where a movement of this kind needs them.`, `Rubino forato che guida un perno: ${j.it}. I 35 rubini pubblicati sono distribuiti dove servono in un movimento di questo tipo.`),
});
const pair = (id: string, at: AxisId, link: string, en: string, it: string, low: readonly [Pt, number, number], high: readonly [Pt, number, number], seen = false): Row[] => [
  jewel({ id: `jewel${id}Lower`, en: `${en}, lower`, it: `${it}, inferiore`, at, depth: low[0], r: low[1], link, order: low[2] }), jewel({ id: `jewel${id}Upper`, en: `${en}, upper`, it: `${it}, superiore`, at, depth: high[0], r: high[1], link, order: high[2], seen }),
];
const jewels: Row[] = [
  jewel({ id: 'jewelBarrel', en: 'barrel arbor, plate side', it: 'albero del bariletto, lato platina', at: 'barrel', depth: [0.58, 0.86], r: 0.6, link: 'barrelArbor', order: 65 }),
  jewel({ id: 'jewelBarrelUpper', en: 'barrel arbor, bridge side', it: 'albero del bariletto, lato ponte', at: 'barrel', depth: [2.86, 3.08], r: 0.85, link: 'barrelArbor', order: 47 }),
  ...pair('Second', 'second', 'secondWheel', 'second wheel', 'ruota seconda', [[0.58, 0.86], 0.5, 65], [[3.02, 3.28], 0.56, 49]),
  ...pair('Third', 'third', 'thirdWheel', 'third wheel', 'ruota mediana', [[0.36, 0.5], 0.4, 65], [[3.02, 3.28], 0.42, 49]),
  jewel({ id: 'jewelSeconds', en: 'seconds wheel', it: 'la ruota dei secondi', at: 'center', depth: [3.04, 3.28], r: 0.42, link: 'secondsWheel', order: 49, seen: true }),
  ...pair('Intermediate', 'intermediate', 'intermediateWheel', 'intermediate wheel', 'ruota intermedia', [[0.73, 0.85], 0.36, 65], [[3.03, 3.27], 0.4, 49]),
  ...pair('Escape', 'escape', 'escapeWheel', 'co-axial wheel', 'ruota co-assiale', [[0.6, 0.8], 0.36, 65], [[1.78, 1.95], 0.32, 58]),
  ...pair('Lever', 'lever', 'palletFork', 'lever', 'ancora', [[0.93, 1.1], 0.3, 65], [[1.78, 1.95], 0.3, 58]),
  ...pair('Reverser', 'reverser', 'reversingWheel', 'reversing wheel', 'la ruota d’inversione', [[3.37, 3.44], 0.3, 37], [[4.08, 4.19], 0.3, 31], true),
  ...pair('Aux', 'auxReverser', 'auxReversingWheel', 'auxiliary reversing wheel', 'la ruota ausiliaria d’inversione', [[3.37, 3.44], 0.3, 37], [[4.08, 4.19], 0.3, 31], true),
  ...pair('Reduction', 'reduction', 'reductionWheel', 'reduction wheel', 'ruota di riduzione', [[3.37, 3.44], 0.3, 37], [[4.08, 4.19], 0.3, 31]),
  ...pair('Driver', 'ratchetDriver', 'ratchetDriverWheel', 'wheel that drives the ratchet', 'la ruota che muove il rocchetto', [[2.85, 3.06], 0.34, 47], [[4.08, 4.19], 0.3, 31], true),
  jewel({ id: 'jewelReverserInner', en: 'free rim of the reversing wheel', it: 'corona libera della ruota d’inversione', at: 'reverser', depth: [3.93, 4.03], r: 0.43, link: 'reversingWheel', order: 33, arbor: 'reverserLower' }),
  jewel({ id: 'jewelAuxInner', en: 'free rim of the auxiliary reversing wheel', it: 'corona libera della ruota ausiliaria', at: 'auxReverser', depth: [3.93, 4.03], r: 0.43, link: 'auxReversingWheel', order: 32, arbor: 'auxLower' }),
  jewel({ id: 'jewelMinute', en: 'minute wheel', it: 'ruota di minuteria', at: 'minuteWheel', depth: [0.2, 0.5], r: 0.415, link: 'minuteWheel', order: 12, side: 1, arbor: 'minuteWheel' }),
  jewel({ id: 'jewelInterDate', en: 'intermediate date wheel', it: 'ruota intermedia della data', at: 'interDate', depth: [0.15, 0.5], r: 0.315, link: 'interDateWheel', order: 10, side: 1, arbor: 'interDate' }),
  jewel({ id: 'jewelDate', en: 'date driving wheel', it: 'ruota conduttrice della data', at: 'dateDriver', depth: [0.18, 0.5], r: 0.425, link: 'dateDriver', order: 9, side: 1, arbor: 'dateDriver' }),
];

const energy: Row[] = [
  { id: 'barrelDrum', sub: 'energy', en: 'Barrel', it: 'Bariletto', plate: SEEN, at: A('barrel'), depth: 'barrel', m: 'blackSteel', gear: 'barrel', order: 53, arbor: 'barrelDrum', k: 'VVR', src: ['photos', 'cc'], link: ['mainspring', 'barrelLid', 'secondWheel'],
    what: t('Blackened drum pushed by the mainspring: its edge and its teeth show on a photograph. In this train it makes one turn in 8 hours 6 minutes.', 'Tamburo annerito, spinto dalla molla: bordo e denti si vedono in una fotografia. In questo ruotismo fa un giro in 8 ore e 6 minuti.') },
  { id: 'barrelLid', sub: 'energy', en: 'Barrel cover', it: 'Coperchio del bariletto', plate: REBUILT, at: A('barrel'), depth: [2.36, 2.505], m: 'blackSteel', order: 50, arbor: 'barrelDrum', link: ['barrelDrum', 'barrelArbor'], what: t('Closes the barrel and keeps the spring flat.', 'Chiude il bariletto e tiene in piano la molla.') },
  { id: 'mainspring', sub: 'energy', en: 'Mainspring with slipping bridle', it: 'Molla motrice con brida slittante', plate: REBUILT, at: A('barrel'), depth: [1.3, 2.32], m: 'spring', dim: { stripThickness: 0.1 }, order: 51, arbor: 'barrelArbor', src: ['manual', 'model'], link: ['barrelArbor', 'barrelDrum'],
    what: t('Stores the energy for the 55 hours that Omega states. At full wind its outer end slips along the wall, so the rotor cannot overload it.', 'Accumula l’energia per le 55 ore dichiarate da Omega. A molla carica l’estremità esterna slitta sulla parete, così il rotore non può sovraccaricarla.') },
  { id: 'barrelArbor', sub: 'energy', en: 'Barrel arbor', it: 'Albero del bariletto', plate: REBUILT, at: A('barrel'), depth: [0.56, 3.34], m: 'steel', order: 52, arbor: 'barrelArbor', link: ['ratchetWheel', 'mainspring', 'jewelBarrel'], what: t('Hooks the inner end of the spring. Its square receives the ratchet wheel.', 'Aggancia l’estremità interna della molla. Il suo quadro riceve il rocchetto.') },
  { id: 'ratchetWheel', sub: 'energy', en: 'Ratchet wheel', it: 'Rocchetto', plate: REBUILT, at: A('barrel'), depth: 'ratchetWheel', m: 'satin', gear: 'ratchet', order: 44, arbor: 'barrelArbor', link: ['barrelArbor', 'crownWheel', 'ratchetDriverWheel', 'click', 'ratchetScrew'],
    what: t('Winds the spring. Crown and rotor both arrive here, each on its own side.', 'Carica la molla. Qui arrivano sia la corona sia il rotore, ognuno dal proprio lato.') },
  { id: 'crownWheel', sub: 'energy', en: 'Crown wheel', it: 'Ruota a corona', plate: REBUILT, at: A('crownWheel'), depth: [2.9, 3.34], m: 'satin', gear: 'crownWheel', order: 44, arbor: 'crownWheel', link: ['windingPinion', 'ratchetWheel', 'crownWheelScrew'],
    what: t('Turns the motion of the stem by 90 degrees: teeth standing towards the dial receive it, flat teeth at the edge hand it on.', 'Gira di 90 gradi il moto dell’albero: i denti rivolti al quadrante lo ricevono, quelli piani sul bordo lo cedono.') },
  { id: 'click', sub: 'energy', en: 'Click', it: 'Cricco', plate: REBUILT, at: CLICK_PIVOT, depth: 'ratchetWheel', m: 'steel', order: 45, link: ['ratchetWheel', 'clickSpring', 'barrelBridge'], what: t('Lets the ratchet wheel turn only in the direction that winds.', 'Lascia girare il rocchetto solo nel verso che carica.') },
  { id: 'clickSpring', sub: 'energy', en: 'Click spring', it: 'Molla del cricco', plate: REBUILT, at: O, depth: [3, 3.33], m: 'spring', order: 45, link: ['click', 'barrelBridge'], what: t('Pushes the click back between the teeth.', 'Rispinge il cricco fra i denti.') },
];

const train: Row[] = [
  { id: 'secondWheel', sub: 'train', en: 'Second wheel', it: 'Ruota seconda', plate: SEEN, at: A('second'), depth: [0.56, 3.28], m: 'brass', gear: 'secondWheel', pinion: 'secondPinion', order: 56, arbor: 'second', k: 'RVE', src: ['cc', 'model'], link: ['barrelDrum', 'thirdWheel', 'jewelSecondLower', 'jewelSecondUpper'],
    what: t('First wheel after the barrel. A photograph shows a gilt gear at this place; its distance from the barrel leaves room for a pinion of about 12 teeth.', 'Prima ruota dopo il bariletto. Una fotografia mostra qui una ruota dorata; la distanza dal bariletto lascia spazio a un pignone di circa 12 denti.') },
  { id: 'thirdWheel', sub: 'train', en: 'Third wheel', it: 'Ruota mediana', plate: REBUILT, at: A('third'), depth: [0.36, 3.28], m: 'brass', gear: 'thirdWheel', pinion: 'thirdPinion', order: 55, arbor: 'third', link: ['secondWheel', 'secondsWheel', 'cannonDriver', 'jewelThirdLower', 'jewelThirdUpper'],
    what: t('One turn in ten minutes. Its pinion also drives the minute hand on the dial side.', 'Un giro in dieci minuti. Il suo pignone muove anche la lancetta dei minuti, sul lato quadrante.') },
  { id: 'secondsWheel', sub: 'train', en: 'Seconds wheel', it: 'Ruota dei secondi', plate: SEEN, at: O, depth: [-H.secondPipe, 3.28], m: 'brass', gear: 'secondsWheel', pinion: 'secondsPinion', order: 54, arbor: 'seconds', k: 'RVE', src: ['photos', 'model'], link: ['thirdWheel', 'intermediateWheel', 'secondHand', 'jewelSeconds'],
    what: t('In the centre, one turn a minute. It carries the seconds hand, which advances seven times a second.', 'Al centro, un giro al minuto. Porta la lancetta dei secondi, che avanza sette volte al secondo.') },
  { id: 'intermediateWheel', sub: 'train', en: 'Intermediate wheel', it: 'Ruota intermedia', plate: REBUILT, at: A('intermediate'), depth: [0.7, 3.27], m: 'brass', gear: 'intermediateWheel', pinion: 'intermediatePinion', order: 62, arbor: 'intermediate', src: ['ep-omega', 'model'], link: ['secondsWheel', 'escapeWheel', 'jewelIntermediateLower', 'jewelIntermediateUpper'],
    what: t('One wheel more than a lever movement needs. With eight teeth instead of twenty the co-axial wheel turns at 26¼ turns a minute, and two steps are needed to reach it. Omega’s patents show such a wheel.', 'Una ruota in più rispetto a un movimento ad ancora. Con otto denti invece di venti la ruota co-assiale fa 26 giri e un quarto al minuto, e servono due stadi per arrivarci. I brevetti Omega mostrano una ruota così.') },
];

const B = A('balance');
const regulator: Row[] = [
  { id: 'balanceWheel', sub: 'regulator', en: 'Balance', it: 'Bilanciere', plate: SEEN, at: B, depth: 'balanceWheel', m: 'blackSteel', dim: { diameter: BALANCE.outerRadius * 2, arms: BALANCE.arms }, order: 42, arbor: 'balance', k: 'VVE', src: ['photos', 'product'], link: ['balanceStaff', 'hairspring', 'stopLever', 'inertiaScrew1', 'inertiaScrew2', 'inertiaScrew3', 'inertiaScrew4'],
    what: t('Black balance without an index: it swings at 3.5 Hz and its rate is set by its own inertia. Number of arms and exact diameter are estimates.', 'Bilanciere nero senza racchetta: oscilla a 3,5 Hz e la marcia si regola con la sua stessa inerzia. Numero di bracci e diametro esatto sono stime.') },
  ...[1, 2, 3, 4].map((n): Row => ({ id: `inertiaScrew${n}`, sub: 'regulator', en: `Adjusting screw ${n}`, it: `Vite di regolazione ${n}`, plate: SEEN, at: B, depth: 'balanceWheel', m: 'polished', dim: { orbitRadius: INERTIA.radius }, order: 42, arbor: 'balance', k: 'VRE', src: ['photos', 'model'], link: ['balanceWheel'],
    what: t('Screw inside the rim. Turned in, it brings mass closer to the axis: the balance becomes easier to turn and the watch gains. Bright screws show on the photographs; that they are four is an assumption.', 'Vite all’interno della corona. Avvitata, porta massa verso l’asse: il bilanciere diventa più facile da muovere e l’orologio anticipa. Nelle fotografie si vedono viti lucide; che siano quattro è un’ipotesi.') })),
  { id: 'balanceStaff', sub: 'regulator', en: 'Balance staff', it: 'Asse del bilanciere', plate: REBUILT, at: B, depth: [0.82, 3.26], m: 'polished', order: 42, arbor: 'balance', link: ['balanceWheel', 'rollerTable', 'hairspring', 'upperShock', 'lowerShock'], what: t('Axis of the balance; its two thin pivots turn in the shock absorbers.', 'Asse del bilanciere; i suoi due perni sottili girano negli ammortizzatori.') },
  { id: 'hairspring', sub: 'regulator', en: 'Silicon balance spring', it: 'Spirale in silicio', plate: 'Omega, product page', at: B, depth: 'hairspring', m: 'silicon', dim: { coils: HAIRSPRING.turns, stripThickness: HAIRSPRING.thickness }, order: 41, k: 'VVE', src: ['product', 'photos'], link: ['balanceStaff', 'stud'],
    what: t('Flat silicon spring, not magnetic. Nothing touches it between stud and collet, so its whole length works at all times.', 'Spirale piana in silicio, amagnetica. Nulla la tocca fra pitone e virola, quindi lavora sempre tutta la sua lunghezza.') },
  { id: 'stud', sub: 'regulator', en: 'Stud', it: 'Pitone', plate: SEEN, at: B, depth: [2.56, 3.78], m: 'steel', order: 41, k: 'VVE', src: ['photos'], link: ['hairspring', 'studCarrier'], what: t('Holds the outer end of the balance spring.', 'Trattiene l’estremità esterna della spirale.') },
  { id: 'studCarrier', sub: 'regulator', en: 'Stud carrier', it: 'Porta-pitone', plate: SEEN, at: B, depth: [3.52, 3.72], m: 'rhodium', order: 38, k: 'VVR', src: ['photos'], link: ['stud', 'balanceBridge', 'upperShock'], what: t('Arm around the shock absorber. Turning it centres the beat; it does not change the rate.', 'Braccio attorno all’ammortizzatore. Ruotandolo si centra il punto morto; non cambia la marcia.') },
  ...([['upperShock', 'Upper', 'superiore', [2.96, 3.7], 38, -1], ['lowerShock', 'Lower', 'inferiore', [0.42, 1.1], 23, 1]] as const).map(([id, en, it, d, order, side]): Row => ({
    id, sub: 'regulator', en: `${en} shock absorber`, it: `Ammortizzatore ${it}`, plate: side === 1 ? REBUILT : SEEN, at: B, depth: d, m: 'polished', order, side, k: side === 1 ? 'EVE' : 'VVE', src: ['photos', 'cc'], jewels: 2, link: ['balanceStaff', side === 1 ? 'mainPlate' : 'balanceBridge'],
    what: t('Pierced jewel and cap jewel held by a spring: they give way in a shock and come back into place.', 'Rubino forato e controperno tenuti da una molla: in un urto cedono e poi tornano al loro posto.') })),
];

const automatic: Row[] = [
  { id: 'rotor', sub: 'automatic', en: 'Oscillating weight', it: 'Massa oscillante', plate: SEEN, at: O, depth: 'rotorWeight', m: 'arabesque', dim: { diameter: 25.24 }, order: 28, arbor: 'rotor', k: 'VVR', src: ['photos'], link: ['ballBearing'],
    what: t('Half disc with a heavy rim and a curved slot. Gravity keeps it down while the wrist turns the movement under it. The lettering is ours.', 'Mezzo disco con l’orlo pesante e un’asola curva. La gravità lo tiene in basso mentre il polso gli fa girare sotto il movimento. La scritta è nostra.') },
  { id: 'bearingNut', sub: 'automatic', en: 'Bearing nut', it: 'Ghiera del cuscinetto', plate: SEEN, at: O, depth: [4.12, 4.55], m: 'blackSteel', order: 27, k: 'VVR', src: ['photos'], link: ['ballBearing', 'autoFramework'], what: t('Nut with eight notches that fixes the bearing. The jewel of the seconds wheel shows through it.', 'Ghiera con otto tacche che fissa il cuscinetto. Attraverso il foro si vede il rubino della ruota dei secondi.') },
  { id: 'ballBearing', sub: 'automatic', en: 'Ball bearing with gear', it: 'Cuscinetto a sfere con dentatura', plate: SEEN, at: O, depth: [3.88, 4.5], m: 'polished', gear: 'rotorGear', dim: { balls: 9 }, order: 29, arbor: 'rotor', k: 'VVE', src: ['photos', 'cc'], link: ['rotor', 'autoFramework', 'reversingWheel', 'auxReversingWheel'], what: t('Carries the rotor. The teeth of its outer race drive both reversing wheels.', 'Porta il rotore. I denti dell’anello esterno muovono entrambe le ruote d’inversione.') },
  { id: 'reversingWheel', sub: 'automatic', en: 'Reversing wheel', it: 'Ruota d’inversione', plate: SEEN, at: A('reverser'), depth: [3.37, 4.19], m: 'nickelBrass', gear: 'reverserUpper', pinion: 'reverserPinion', order: 33, arbor: 'reverser', k: 'RVE', src: ['photos', 'product', 'model'], link: ['ballBearing', 'auxReversingWheel', 'reductionWheel'],
    what: t('Two rims with clicks between them. When the rotor turns anticlockwise, seen from the dial, this wheel couples and winds.', 'Due corone con i cricchetti in mezzo. Quando il rotore gira in senso antiorario, visto dal quadrante, si accoppia questa ruota e carica.') },
  { id: 'auxReversingWheel', sub: 'automatic', en: 'Auxiliary reversing wheel', it: 'Ruota ausiliaria d’inversione', plate: SEEN, at: A('auxReverser'), depth: [3.37, 4.19], m: 'nickelBrass', gear: 'auxUpper', order: 32, arbor: 'auxReverser', k: 'RVE', src: ['photos', 'product', 'model'], link: ['ballBearing', 'reversingWheel'],
    what: t('Couples in the other direction and turns its twin through their upper rims. Two jewels at the same distance from the centre suggested this pair; Omega only says that both directions wind.', 'Si accoppia nell’altro verso e muove la gemella tramite le corone superiori. Due rubini alla stessa distanza dal centro hanno suggerito questa coppia; Omega dice solo che entrambi i versi caricano.') },
  { id: 'reductionWheel', sub: 'automatic', en: 'Reduction wheel', it: 'Ruota di riduzione', plate: REBUILT, at: A('reduction'), depth: [3.37, 4.19], m: 'brass', gear: 'reductionWheel', pinion: 'reductionPinion', order: 34, arbor: 'reduction', link: ['reversingWheel', 'ratchetDriverWheel'], what: t('First of the two reductions between the light rotor and the strong spring. It never changes direction.', 'Prima delle due riduzioni fra il rotore leggero e la molla forte. Non cambia mai verso.') },
  { id: 'ratchetDriverWheel', sub: 'automatic', en: 'Ratchet driving wheel', it: 'Ruota conduttrice del rocchetto', plate: SEEN, at: A('ratchetDriver'), depth: [2.84, 4.19], m: 'brass', gear: 'ratchetDriverWheel', pinion: 'ratchetDriverPinion', order: 35, arbor: 'ratchetDriver', k: 'RVE', src: ['cc', 'model'], link: ['reductionWheel', 'ratchetWheel'], what: t('Its pinion turns the ratchet wheel. The large dark pivot seen here carries the slowest and most loaded arbor of the device.', 'Il suo pignone muove il rocchetto. Il grosso perno scuro visibile qui porta l’albero più lento e più caricato del dispositivo.') },
];

const stem = (id: string, en: string, it: string, x: number, length: number, m: Row['m'], order: number, link: string[], what: Row['what'], more: Partial<Row> = {}): Row =>
  ({ id, sub: 'keyless', en, it, plate: REBUILT, at: [x, 0], depth: [STEM_DEPTH, STEM_DEPTH], m, dim: { length }, order, side: 1, arbor: id === 'crown' ? 'stem' : id, explode: ALONG, link, what, ...more });
const keyless: Row[] = [
  stem('crown', 'Crown (demonstration)', 'Corona (dimostrativa)', STEM.crown, 2.6, 'polished', 24, ['stem'], t(`Pushed in it winds; pulled to the second position it sets the date; to the third it sets the hands and stops the balance.${OF_A_WATCH.en}`, `Premuta carica; estratta nella seconda posizione corregge la data; nella terza muove le lancette e ferma il bilanciere.${OF_A_WATCH.it}`)),
  stem('stem', 'Winding stem', 'Albero di carica', 11.2, 11.25, 'steel', 25, ['crown', 'slidingPinion', 'windingPinion', 'settingLever'], t('Its square turns the sliding pinion, its groove moves the setting lever.', 'Il suo quadro fa girare il pignone scorrevole, la sua gola muove il tiretto.'), { dim: { length: 11.25, strokeOne: STEM_TRAVEL[1], strokeTwo: STEM_TRAVEL[2] - STEM_TRAVEL[1] } }),
  stem('slidingPinion', 'Sliding pinion', 'Pignone scorrevole', 9, 1.4, 'steel', 26, ['stem', 'windingPinion', 'settingWheel', 'yoke', 'stopLever'], t('Couples with the winding pinion or with the setting wheel, according to the position of the stem.', 'Si accoppia al pignone di carica o al rinvio, secondo la posizione dell’albero.'), { teeth: KEYLESS.slidingTeeth }),
  stem('windingPinion', 'Winding pinion', 'Pignone di carica', 9.9, 0.5, 'steel', 26, ['slidingPinion', 'crownWheel'], t('Its ratchet teeth take the motion only when the crown turns clockwise.', 'I suoi denti a sega prendono il moto solo quando la corona gira in senso orario.'), { gear: 'windingPinion' }),
  { id: 'settingLever', sub: 'keyless', en: 'Setting lever', it: 'Tiretto', plate: REBUILT, at: KEYLESS.settingLever, depth: [0.44, 1.46], m: 'steel', order: 20, side: 1, link: ['stem', 'correctorLever', 'settingLeverJumper', 'yoke'], what: t('Its pin follows the groove of the stem; a second pin swings the lever of the setting wheel.', 'Il suo perno segue la gola dell’albero; un secondo perno fa oscillare la leva del rinvio.') },
  { id: 'settingLeverJumper', sub: 'keyless', en: 'Setting lever jumper', it: 'Scatto del tiretto', plate: REBUILT, at: O, depth: 'settingLeverJumper', m: 'spring', order: 18, side: 1, link: ['settingLever', 'settingLeverJumperScrew', 'yoke'], what: t('Spring plate that holds the crown in its three positions.', 'Piastra elastica che trattiene la corona nelle sue tre posizioni.') },
  { id: 'yoke', sub: 'keyless', en: 'Yoke', it: 'Bascula', plate: REBUILT, at: KEYLESS.yoke, depth: 'yoke', m: 'steel', order: 21, side: 1, link: ['slidingPinion', 'settingLever'], what: t('Moves the sliding pinion along the stem.', 'Sposta il pignone scorrevole lungo l’albero.') },
  { id: 'correctorLever', sub: 'keyless', en: 'Setting wheel lever', it: 'Leva del rinvio', plate: REBUILT, at: KEYLESS.correctorLever, depth: [0.42, 1.32], m: 'steel', order: 22, side: 1, link: ['settingLever', 'settingWheel'], what: t('Carries the setting wheel to the date corrector in one position of the crown and to the minute wheel in the next.', 'Porta il rinvio sul correttore della data in una posizione della corona e sulla ruota di minuteria nella successiva.') },
  { id: 'settingWheel', sub: 'keyless', en: 'Setting wheel', it: 'Rinvio', plate: REBUILT, at: KEYLESS.settingWheel, depth: 'settingWheel', m: 'steel', teeth: KEYLESS.settingTeeth, order: 19, side: 1, arbor: 'settingWheel', link: ['slidingPinion', 'correctorIdler', 'minuteWheel', 'correctorLever'], what: t('Takes the turning of the crown to the date or to the hands.', 'Porta la rotazione della corona alla data o alle lancette.') },
  { id: 'stopLever', sub: 'keyless', en: 'Stop lever', it: 'Leva stop', plate: REBUILT, at: KEYLESS.stopLever, depth: 'stopLever', m: 'spring', order: 63, src: ['manual', 'model'], link: ['slidingPinion', 'balanceWheel'], what: t('With the crown fully out its tip rests on the rim of the balance: the seconds stop, as Omega’s manual says.', 'A corona tutta estratta la sua punta poggia sull’orlo del bilanciere: i secondi si fermano, come dice il manuale Omega.') },
];

const motion: Row[] = [
  { id: 'cannonDriver', sub: 'motion', en: 'Cannon pinion driving wheel', it: 'Conduttore della calzante', plate: REBUILT, at: O, depth: 'cannonDriver', m: 'brass', gear: 'cannonDriver', order: 14, side: 1, arbor: 'cannonDriver', link: ['thirdWheel', 'cannonPinion'], what: t('One turn an hour from the third pinion. Its two bars grip the cannon pinion by friction, so that the hands can be set.', 'Un giro all’ora dal pignone della mediana. Le sue due barrette stringono la calzante per attrito, così le lancette si possono regolare.') },
  { id: 'cannonPinion', sub: 'motion', en: 'Cannon pinion', it: 'Pignone calzante', plate: REBUILT, at: O, depth: [-H.minutePipe, 0.72], m: 'steel', gear: 'cannonPinion', order: 13, side: 1, arbor: 'cannon', link: ['cannonDriver', 'minuteWheel', 'minuteHand'], what: t('Carries the minute hand.', 'Porta la lancetta dei minuti.') },
  { id: 'minuteWheel', sub: 'motion', en: 'Minute wheel', it: 'Ruota di minuteria', plate: REBUILT, at: A('minuteWheel'), depth: [0.1, 0.55], m: 'brass', gear: 'minuteWheel', pinion: 'minutePinion', order: 12, side: 1, arbor: 'minuteWheel', link: ['cannonPinion', 'hourWheel', 'settingWheel'], what: t('Links minutes and hours, and receives the setting wheel.', 'Collega minuti e ore, e riceve il rinvio.') },
  { id: 'hourWheel', sub: 'motion', en: 'Hour wheel', it: 'Ruota delle ore', plate: REBUILT, at: O, depth: [-H.hourPipe, 0.3], m: 'brass', gear: 'hourWheel', order: 11, side: 1, arbor: 'hour', link: ['minuteWheel', 'interDateWheel', 'hourHand'], what: t('One turn in twelve hours. The hour hand of the 8800 cannot be moved on its own.', 'Un giro in dodici ore. La lancetta delle ore dell’8800 non si muove da sola.') },
];

const calendar: Row[] = [
  { id: 'interDateWheel', sub: 'calendar', en: 'Intermediate date wheel', it: 'Ruota intermedia della data', plate: REBUILT, at: A('interDate'), depth: [0.1, 0.55], m: 'brass', gear: 'interDateWheel', pinion: 'interDatePinion', order: 10, side: 1, arbor: 'interDate', link: ['hourWheel', 'dateDriver'], what: t('Halves the speed of the hour wheel on its way to the date.', 'Dimezza la velocità della ruota delle ore verso la data.') },
  { id: 'dateDriver', sub: 'calendar', en: 'Date driving wheel', it: 'Ruota conduttrice della data', plate: REBUILT, at: A('dateDriver'), depth: [0.17, 0.54], m: 'brass', gear: 'dateDriver', order: 9, side: 1, arbor: 'dateDriver', link: ['interDateWheel', 'dateRing'], what: t('One turn a day. Its finger pushes the ring in the evening; the jumper ends the change with a jump at midnight.', 'Un giro al giorno. Il suo dito spinge il disco la sera; lo scatto chiude il cambio con un salto a mezzanotte.') },
  { id: 'dateRing', sub: 'calendar', en: 'Date ring', it: 'Disco della data', plate: 'Omega, photograph of the dial', at: O, depth: 'dateRing', m: 'ceramicGloss', teeth: 31, dim: { outerDiameter: DATE_RING.outer * 2 }, order: 8, side: 1, arbor: 'dateRing', k: 'VRE', src: ['product', 'model'], link: ['dateDriver', 'dateJumper', 'corrector', 'calendarPlate'], what: t('White numbers on black, read upright at 6 o’clock.', 'Numeri bianchi su nero, diritti a ore 6.') },
  { id: 'dateJumper', sub: 'calendar', en: 'Date jumper', it: 'Scatto della data', plate: REBUILT, at: O, depth: 'dateJumper', m: 'spring', order: 7, side: 1, link: ['dateRing', 'calendarPlateScrew1'], what: t('Its beak rests between two teeth and throws the ring forward once the finger has lifted it over the tip.', 'Il suo becco riposa fra due denti e lancia avanti il disco quando il dito lo ha portato oltre la punta.') },
  { id: 'correctorIdler', sub: 'calendar', en: 'First corrector wheel', it: 'Prima ruota del correttore', plate: REBUILT, at: A('correctorIdler'), depth: 'correctorIdler', m: 'steel', teeth: KEYLESS.idlerTeeth, order: 16, side: 1, arbor: 'correctorIdler', src: ['manual', 'model'], link: ['settingWheel', 'corrector'], what: t('Reverses the direction, so that the date is set by turning the crown backwards, as Omega’s manual says.', 'Inverte il verso, così la data si corregge girando la corona all’indietro, come dice il manuale Omega.') },
  { id: 'corrector', sub: 'calendar', en: 'Date corrector', it: 'Correttore della data', plate: REBUILT, at: A('corrector'), depth: [0.17, 0.95], m: 'steel', teeth: KEYLESS.correctorTeeth, order: 15, side: 1, arbor: 'corrector', link: ['correctorIdler', 'dateRing'], what: t('Its two fingers push the ring one tooth at a time; in the other direction they yield.', 'Le sue due dita spingono il disco un dente alla volta; nell’altro verso cedono.') },
];

const STEP: Record<string, number> = { settingLeverJumperScrew: 17, calendarPlateScrew: 5, trainBridgeScrew: 48, barrelBridgeScrew: 46, escapementCockScrew: 57, balanceBridgeScrew: 39, crownWheelScrew: 43, ratchetScrew: 43, autoFrameworkScrew: 30, autoLowerBridgeScrew: 36 };
const BLACK = new Set(['balanceBridge', 'escapementCock']);
const NAMES: Record<string, string> = { settingLeverJumper: 'scatto del tiretto', calendarPlate: 'coperchio del calendario', trainBridge: 'ponte del ruotismo', barrelBridge: 'ponte del bariletto', escapementCock: 'ponticello dello scappamento', balanceBridge: 'ponte del bilanciere', crownWheel: 'ruota a corona', ratchetWheel: 'rocchetto', autoFramework: 'ponte dell’automatico', autoLowerBridge: 'ponte inferiore dell’automatico' };
const screws: Row[] = SCREWS.map((s): Row => {
  const { headRadius, headHeight, shankRadius, shankLength } = s.shape;
  const n = /\d$/.exec(s.id)?.[0];
  const step = STEP[s.id.replace(/\d$/, '')];
  return {
    id: s.id, sub: 'frame', en: `Screw: ${s.fixes.replace(/([A-Z])/g, ' $1').toLowerCase()}${n ? ` ${n}` : ''}`, it: `Vite${n ? ` ${n}` : ''}: ${NAMES[s.fixes]}`, plate: s.seen ? SEEN : REBUILT, at: s.at, depth: [s.depth, s.depth], m: BLACK.has(s.fixes) ? 'blackSteel' : 'polished',
    dim: { headDiameter: headRadius * 2, headHeight, shankDiameter: shankRadius * 2, shankLength }, order: step, side: step < 27 ? 1 : -1, k: s.seen ? 'VVE' : 'EEE', src: s.seen ? ['photos'] : ['model'], link: [s.fixes], what: t('Slotted screw.', 'Vite a taglio.'),
  };
});

/** Order in which the escapement comes apart. */
const ORDERS = { roller: 42, lever: 59, wheel: 61, banking: 64 } as const;
const escapement = coaxialRows(new CoaxialGeometry(ESCAPEMENT), COAXIAL_LAYERS, { src: ['wi54', 'daniels', 'photos'], driver: 'intermediateWheel', orders: ORDERS }) as Row[];

/** Entries of the movement and of the design that is worn on it. */
export const register = (display: readonly ComponentDef[]): ComponentDef[] => [...[...frame, ...jewels, ...energy, ...train, ...escapement, ...regulator, ...automatic, ...keyless, ...motion, ...calendar, ...screws].map(component), ...display];
