import type { ComponentDef, Confidence, LocalizedText, MaterialName, Subsystem } from '../../../data/types';
import type { Pt } from '../../../geometry/PlanGeometry';
import { AXES, BALANCE, CAGE, CAGE_RADII, CHAIN, DEPTHS, DIAL, DRUM, FUSEE_BODY, FUSEE_GEARS, GEARS, HAND_HEIGHTS, JEWELS, KEYLESS, PLANET_DISTANCE, PLATE_RADIUS, RESERVE, STEM_DEPTH, STEM_TRAVEL, STOP, TIP_RADII, zOf, type AxisId, type LevelId } from './layout';
import { HAIRSPRING, STRIP } from './regulator';
import { SCREWS, type ScrewDef } from './screws';

/**
 * Component register of the 569. The maker publishes no parts list, so no part has a code; `fig` gives the pictures of The
 * Naked Watchmaker, in the order of its page, on which the part is seen. `order` runs through the stages of assembly.ts.
 * Places and heights come from layout.ts. Parts on the cage stand at its reference angle. The model has no titanium,
 * silicon or gold among its materials: the text names the real one, the material is the closest in look.
 */
type Grade = 'V' | 'R' | 'E';
const GRADE: Record<Grade, Confidence> = { V: 'VERIFIED', R: 'RECONSTRUCTED', E: 'ESTIMATED' };

interface Row {
  id: string;
  sub: Subsystem;
  en: string;
  it: string;
  /** Numbers of the pictures. */
  fig: string;
  m: MaterialName;
  /** Gear whose teeth are shown, and the pinion on the same arbor. */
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
interface Place {
  at: Pt;
  /** Towards the dial, towards the caseback. */
  depth: Pt;
  dim?: Readonly<Record<string, number>>;
}

const TEETH: ReadonlyMap<string, number> = new Map<string, number>([
  ...GEARS.map((g): [string, number] => [g.id, g.teeth]), ...Object.entries(FUSEE_GEARS),
  ['cagePinion', CAGE.pinion.teeth], ['fixedWheel', CAGE.fixedWheel.teeth], ['escapePinion', CAGE.escapePinion.teeth], ['reserveFixedRing', RESERVE.fixedTeeth], ['reserveRing', RESERVE.ringTeeth],
]);
function teethOf(id: string): number {
  const n = TEETH.get(id);
  if (n === undefined) throw new Error(`No gear ${id} in the layout`);
  return n;
}

const O: Pt = [0, 0];
const A = (id: AxisId): Pt => AXES[id];
/** From the first layer to the last one, whatever their order. */
const span = (...ids: LevelId[]): Pt => [Math.min(...ids.map((id) => DEPTHS[id][0])), Math.max(...ids.map((id) => DEPTHS[id][1]))];
const p = (at: Pt, depth: Pt, dim?: Place['dim']): Place => ({ at, depth, ...(dim ? { dim } : {}) });
/** Wheel or disc with its outer diameter. */
const wheel = (at: Pt, depth: Pt, radius: number): Place => p(at, depth, { outerDiameter: radius * 2 });
const onStem = ([a, b]: Pt, radius: number): Place => p([(a + b) / 2, 0], [STEM_DEPTH - radius, STEM_DEPTH + radius], { length: b - a, outerDiameter: radius * 2 });
const [PLANET, SCALE]: [Pt, Pt] = [JEWELS.planetUpper.at, [A('drum')[0] - 5.2, A('drum')[1] + 6.4]];

const STUD: Pt = [A('balance')[0] + HAIRSPRING.terminalRadius * Math.cos((HAIRSPRING.stud * Math.PI) / 180), A('balance')[1] + HAIRSPRING.terminalRadius * Math.sin((HAIRSPRING.stud * Math.PI) / 180)];

/** Where each part stands and how large it is in the model. */
const PLACES: Readonly<Record<string, Place>> = {
  mainPlate: p(O, DEPTHS.mainPlate, { diameter: PLATE_RADIUS * 2 }), dialBridge: p(A('cannon'), span('dialBridge', 'dialBridgeSkirt', 'bridgeFeet')), cageBridge: p(A('cage'), span('cageBridge', 'cageBridgeFoot')),
  largeWheelBridge: p(A('large'), span('trainBridgeFoot', 'trainBridgeArm')), secondWheelBridge: p(A('second'), span('trainBridgeFoot', 'trainBridgeArm')), windingBridge: p(A('setting5'), span('settingBridgeFoot', 'settingBridgeArm')),
  keylessBridge: p(A('setting3'), span('keylessBridge', 'keylessBridgeFeet')), cageSafetyLever: p(KEYLESS.cageSafetyLever, DEPTHS.cageSafetyLever), motionCover: p(A('cannon'), DEPTHS.motionCover),
  cageBase: p(A('cage'), span('cageRing', 'cageBase', 'escapeFoot'), { outerDiameter: CAGE_RADII.ring * 2 }), cageUpper: p(A('cage'), span('cagePivotUpper', 'cagePad')), cagePinion: wheel(A('cage'), span('cageCapLower', 'cagePivotLower'), TIP_RADII.cagePinion),
  escapeBridge: p(A('pallet'), span('escapeBridgeArm', 'escapeBridgeBody')), escapeWheel: p(A('escape'), span('escapeWheel', 'escapePinion')), palletFork: p(A('pallet'), DEPTHS.palletFork), palletStoneEntry: p(A('pallet'), DEPTHS.palletStones), palletStoneExit: p(A('pallet'), DEPTHS.palletStones),
  rollerTable: p(A('balance'), DEPTHS.roller), impulseJewel: p(A('balance'), DEPTHS.impulseJewel), balanceWheel: p(A('balance'), DEPTHS.balanceWheel, { diameter: BALANCE.outerRadius * 2, arms: BALANCE.arms }), balanceScrews: p(A('balance'), DEPTHS.balanceScrews),
  balanceStaff: p(A('balance'), DEPTHS.balanceStaff), hairspring: p(A('balance'), span('overcoil', 'hairspring'), { coils: HAIRSPRING.turns, stripThickness: STRIP.thickness }), stud: p(STUD, DEPTHS.stud), studHolder: p(A('balance'), DEPTHS.studHolder),
  cageUpperShock: p(A('balance'), DEPTHS.cageShockUpper), cageLowerShock: p(A('balance'), DEPTHS.cageShockLower), fixedWheel: wheel(A('cage'), span('fixedTeeth', 'fixedBoss'), TIP_RADII.fixedWheel),
  drum: p(A('drum'), span('drumBody', 'drumLidLower'), { bodyDiameter: DRUM.bodyRadius * 2, outerDiameter: DRUM.lowerLidRadius * 2 }), drumLid: wheel(A('drum'), span('drumLidUpper', 'drumDish'), DRUM.upperLidRadius), drumArbor: p(A('drum'), DEPTHS.drumArbor),
  mainspringUpper: p(A('drum'), DEPTHS.springUpper, { coils: DRUM.springCoils }), mainspringLower: p(A('drum'), DEPTHS.springLower, { coils: DRUM.springCoils }), springDivider: p(A('drum'), DEPTHS.springDivider),
  chain: p([(A('fusee')[0] + A('drum')[0]) / 2, (A('fusee')[1] + A('drum')[1]) / 2], [-4, -0.6], { height: CHAIN.height }),
  fusee: p(A('fusee'), span('fuseeCone', 'fuseeFlange'), { outerDiameter: FUSEE_BODY.flangeRadius * 2 }), fuseeCarrier: wheel(A('fusee'), span('fuseeCarrierBridge', 'fuseeCarrier'), FUSEE_BODY.carrierRadius), fuseePlanet: p(PLANET, span('planetPinion', 'planetWheel'), { orbitRadius: PLANET_DISTANCE }),
  fuseeArbor: p(A('fusee'), DEPTHS.fuseeArbor), fuseeRing: p(A('fusee'), DEPTHS.fuseeRing, { outerDiameter: FUSEE_BODY.flangeRadius * 2, innerDiameter: FUSEE_BODY.ringInner * 2 }), fuseeGreatWheel: wheel(A('fusee'), DEPTHS.greatWheel, TIP_RADII.greatWheel),
  stopStar: wheel(A('stopStar'), DEPTHS.stopStar, STOP.fingerRadius), stopStarJumper: p(KEYLESS.stopStarJumper, span('stopStarJumper', 'stopStarPin')),
  windingWheel: wheel(A('windingWheel'), span('windingContrate', 'windingSpur'), TIP_RADII.windingSpur), windingIntermediate: wheel(A('windingIntermediate'), DEPTHS.windingIntermediate, TIP_RADII.windingIntermediate), fuseeRatchet: wheel(A('fusee'), DEPTHS.fuseeRatchet, TIP_RADII.fuseeRatchet),
  fuseeClick: p(KEYLESS.fuseeClick, DEPTHS.fuseeClick), fuseeClickSpring: p(KEYLESS.fuseeClick, DEPTHS.fuseeClickSpring), drumRatchet: wheel(A('drum'), DEPTHS.drumRatchet, TIP_RADII.drumRatchet), drumClick: p(KEYLESS.drumClick, DEPTHS.drumClick), drumClickSpring: p(KEYLESS.drumClick, DEPTHS.drumClickSpring),
  reserveScale: p(SCALE, DEPTHS.reserveScale), reserveFixedRing: p(A('drum'), DEPTHS.reserveFixedRing, { pitchDiameter: RESERVE.fixedRadius * 2 }), reservePlanets: p(A('drum'), DEPTHS.reservePlanets), reserveRing: wheel(A('drum'), DEPTHS.reserveRing, RESERVE.ringOuter), reservePointer: p(A('drum'), DEPTHS.reservePointer, { length: RESERVE.pointerTip - RESERVE.ringOuter }),
  largeWheel: wheel(A('large'), span('largePinion', 'largeWheel'), TIP_RADII.largeWheel), secondWheel: wheel(A('second'), span('secondWheel', 'secondPinion'), TIP_RADII.secondWheel),
  crown: p([21.8, 0], [STEM_DEPTH - 3.1, STEM_DEPTH + 3.1]), stem: p([16, 0], DEPTHS.stem, { diameter: DEPTHS.stem[1] - DEPTHS.stem[0], strokeOne: STEM_TRAVEL[1] }), windingPinion: onStem(KEYLESS.windingPinion, TIP_RADII.windingPinion), slidingPinion: onStem(KEYLESS.slidingPinion, TIP_RADII.slidingPinion),
  settingLever: p(KEYLESS.settingLever, DEPTHS.settingLever), settingLeverJumper: p(KEYLESS.settingLeverJumper, DEPTHS.settingLeverJumper), yoke: p(KEYLESS.yoke, DEPTHS.yoke), yokeSpring: p(KEYLESS.yokeSpring, DEPTHS.yokeSpring),
  settingWheel1: wheel(A('setting1'), DEPTHS.setting1, TIP_RADII.setting1), settingWheel2: wheel(A('setting2'), DEPTHS.setting2, TIP_RADII.setting2), settingWheel3: wheel(A('setting3'), DEPTHS.setting3, TIP_RADII.setting3), settingWheel4: wheel(A('setting4'), DEPTHS.setting4, TIP_RADII.setting4), settingWheel5: wheel(A('setting5'), DEPTHS.setting5, TIP_RADII.setting5),
  settingPillar: wheel(A('settingPillar'), DEPTHS.settingPillar, TIP_RADII.settingPillarUpper), cannonArbor: p(A('cannon'), DEPTHS.cannonArbor), cannonPinion: p(A('cannon'), [-HAND_HEIGHTS.cannonTip, DEPTHS.cannonPinion[1]], { outerDiameter: TIP_RADII.cannonPinion * 2, tubeDiameter: HAND_HEIGHTS.minuteFit }),
  minuteWheel: wheel(A('minuteWheel'), span('minutePinion', 'minuteWheel'), TIP_RADII.minuteWheel), hourWheel: p(A('cannon'), [-HAND_HEIGHTS.hourPipeTip, DEPTHS.hourWheel[1]], { outerDiameter: TIP_RADII.hourWheel * 2, tubeDiameter: HAND_HEIGHTS.hourFit }),
  dial: p(DIAL.centre, DEPTHS.dial, { diameter: DIAL.radius * 2 }), hourHand: p(A('cannon'), DEPTHS.hourHand), minuteHand: p(A('cannon'), DEPTHS.minuteHand),
};

const round = (v: number): number => Math.round(v * 1000) / 1000;
function component(r: Row, { at, depth, dim }: Place): ComponentDef {
  const [identity, position, shape] = [...(r.k ?? 'VVR')] as Grade[];
  const dimensions: Record<string, number> = { ...(dim?.headDiameter ? {} : { thickness: depth[1] - depth[0] }), ...(r.pinion ? { pinionTeeth: teethOf(r.pinion) } : {}), ...dim };
  return {
    id: r.id, name: { en: r.en, it: r.it }, code: null, plate: `TNW ${r.fig}`, subsystem: r.sub,
    position: [round(at[0]), round(at[1]), round(zOf((depth[0] + depth[1]) / 2))], orientation: [0, 0, 0],
    dimensions: Object.fromEntries(Object.entries(dimensions).map(([k, v]) => [k, round(v)])), material: r.m, connected: [...r.link],
    teeth: r.teeth ?? (r.gear ? teethOf(r.gear) : null),
    function: r.what, order: r.order, side: r.side ?? -1, arbor: r.arbor ?? null,
    confidence: { identity: GRADE[identity], position: GRADE[position], shape: GRADE[shape] }, sources: [...(r.src ?? ['tnw', 'count'])],
    ...(r.jewels ? { jewels: r.jewels } : {}), ...(r.explode ? { explode: r.explode } : {}),
  };
}

const t = (en: string, it: string): LocalizedText => ({ en, it });

const frame: Row[] = [
  { id: 'mainPlate', sub: 'frame', en: 'Main plate', it: 'Platina', fig: '84, 85', m: 'darkSteel', order: 80, link: ['dialBridge', 'cageBridge', 'largeWheelBridge', 'secondWheelBridge', 'windingBridge', 'keylessBridge', 'fixedWheel', 'cageSafetyLever'],
    what: t('Base of the movement, coated anthracite. Drum, fusee and tourbillon stand on the dial side, train, winding and setting works on the caseback side. Published diameter 36 mm.', 'Base del movimento, con rivestimento antracite. Tamburo, conoide e tourbillon stanno dal lato quadrante, ruotismo, carica e rimessa all’ora dal lato fondello. Diametro pubblicato 36 mm.') },
  { id: 'dialBridge', sub: 'frame', en: 'Bridge of drum, fusee and dial', it: 'Ponte di tamburo, conoide e quadrante', fig: '64–68', m: 'darkSteel', order: 50, side: 1, link: ['mainPlate', 'drumArbor', 'fuseeArbor', 'cannonArbor', 'settingPillar', 'dial', 'reserveFixedRing', 'reserveRing'],
    what: t('One piece with two arms and a disc. The arms hold the upper pivots of drum and fusee, the disc carries motion works and dial, and the reserve indicator hangs under one arm.', 'Un solo pezzo con due bracci e un disco. I bracci reggono i perni superiori di tamburo e conoide, il disco porta minuteria e quadrante, e sotto un braccio è appeso l’indicatore della riserva.') },
  { id: 'cageBridge', sub: 'frame', en: 'Upper bridge of the cage', it: 'Ponte superiore della gabbia', fig: '30, 31', m: 'steel', order: 4, side: 1, link: ['mainPlate', 'cageUpper', 'jewelCageUpper'],
    what: t('Openwork arm of brushed titanium, fixed at one end only. Its jewel, in a gold setting, guides the upper pivot of the cage.', 'Braccio traforato di titanio spazzolato, fissato a una sola estremità. Il suo rubino, in un castone d’oro, guida il perno superiore della gabbia.') },
  { id: 'largeWheelBridge', sub: 'frame', en: 'Bridge of the large wheel', it: 'Ponte della ruota grande', fig: '57, 79', m: 'darkSteel', order: 69, link: ['mainPlate', 'largeWheel', 'jewelLargeUpper'],
    what: t('Tapered bridge on the caseback side: it holds one pivot of the large wheel.', 'Ponte rastremato dal lato fondello: regge un perno della ruota grande.') },
  { id: 'secondWheelBridge', sub: 'frame', en: 'Bridge of the second wheel', it: 'Ponte della seconda ruota', fig: '57, 80', m: 'darkSteel', order: 69, link: ['mainPlate', 'secondWheel', 'jewelSecondUpper'],
    what: t('Tapered bridge on the caseback side: it holds one pivot of the second wheel.', 'Ponte rastremato dal lato fondello: regge un perno della seconda ruota.') },
  { id: 'windingBridge', sub: 'frame', en: 'Bridge of the last setting wheel', it: 'Ponte dell’ultimo rinvio', fig: '81, 82', m: 'darkSteel', order: 34, link: ['mainPlate', 'settingWheel5', 'settingPillar', 'fuseeClickSpring'],
    what: t('Two jewels: one for the fifth setting wheel, one for the pillar that leads to the dial. The spring of the fusee click is part of the plate screwed on its foot.', 'Due rubini: uno per il quinto rinvio, uno per la colonna che porta al quadrante. La molla del cricco del conoide fa parte della piastrina avvitata sul suo piede.') },
  { id: 'keylessBridge', sub: 'frame', en: 'Bridge of the setting works', it: 'Ponte della rimessa all’ora', fig: '60, 61', m: 'darkSteel', order: 22, link: ['mainPlate', 'windingWheel', 'windingIntermediate', 'settingWheel2', 'settingWheel3', 'settingWheel4'],
    what: t('Covers the setting wheels, holds three of them in jewels and carries two winding wheels on its inner face. On the real watch it bears the date of the patent of 1801; the model has no engraving.', 'Copre le ruote della rimessa all’ora, ne regge tre su rubini e porta sulla faccia interna due ruote di carica. Sull’orologio reale reca la data del brevetto del 1801; il modello non ha incisioni.') },
  { id: 'cageSafetyLever', sub: 'frame', en: 'Safety lever of the cage', it: 'Leva di sicurezza della gabbia', fig: '32, 33', m: 'rhodium', order: 20, side: 1, k: 'VVR', src: ['tnw'], link: ['mainPlate', 'cageBase'],
    what: t('Keeps the cage from moving upwards in a severe impact. It has to be turned aside before the tourbillon can be taken out. It does not stop the seconds.', 'Impedisce alla gabbia di spostarsi verso l’alto in un urto violento. Va girata di lato prima di togliere il tourbillon. Non ferma i secondi.') },
];

const cage: Row[] = [
  { id: 'cageBase', sub: 'train', en: 'Cage, base', it: 'Gabbia, base', fig: '45, 50, 53', m: 'steel', order: 18, side: 1, arbor: 'cage', link: ['cageUpper', 'cagePinion', 'escapeBridge', 'escapeWheel', 'palletFork', 'cageLowerShock'],
    what: t('Lower half of the cage, of titanium: a ring on five arms. It makes one turn a minute clockwise and carries escape wheel, lever and balance. It is the last wheel of the train.', 'Metà inferiore della gabbia, di titanio: un anello su cinque bracci. Fa un giro al minuto in senso orario e porta ruota di scappamento, ancora e bilanciere. È l’ultima ruota del ruotismo.') },
  { id: 'cageUpper', sub: 'train', en: 'Cage, upper spider', it: 'Gabbia, crociera superiore', fig: '42, 48, 52', m: 'steel', order: 7, side: 1, arbor: 'cage', link: ['cageBase', 'cageBridge', 'cageUpperShock', 'studHolder'],
    what: t('Three stepped arms of titanium, screwed on the rim of the base without pillars. The disc in the middle bears the upper pivot of the cage.', 'Tre bracci a gradino di titanio, avvitati sul bordo della base senza colonnine. Il disco al centro porta il perno superiore della gabbia.') },
  { id: 'cagePinion', sub: 'train', en: 'Pinion of the cage', it: 'Pignone della gabbia', fig: '41, 44', m: 'polished', gear: 'cagePinion', order: 19, side: 1, arbor: 'cage', k: 'VVR', link: ['cageBase', 'secondWheel', 'jewelCageLower'],
    what: t('Screwed under the base, with the lower pivot. The second wheel drives it. Its 14 leaves cannot be counted on the photographs: they are the only number that gives one turn a minute.', 'Avvitato sotto la base, con il perno inferiore. Lo muove la seconda ruota. I suoi 14 denti non si contano sulle fotografie: sono l’unico numero che dà un giro al minuto.') },
  { id: 'escapeBridge', sub: 'escapement', en: 'Escape bridge', it: 'Ponte dello scappamento', fig: '45, 56', m: 'darkSteel', order: 13, side: 1, arbor: 'cage', link: ['cageBase', 'escapeWheel', 'palletFork'],
    what: t('Small bridge on the cage. Its two jewels guide the upper pivots of lever and escape wheel.', 'Piccolo ponte sulla gabbia. I suoi due rubini guidano i perni superiori dell’ancora e della ruota di scappamento.') },
  { id: 'escapeWheel', sub: 'escapement', en: 'Escape wheel', it: 'Ruota di scappamento', fig: '45, 46, 54', m: 'polished', teeth: CAGE.escapeTeeth, pinion: 'escapePinion', order: 16, side: 1, arbor: 'escape', link: ['fixedWheel', 'palletStoneEntry', 'palletStoneExit', 'escapeBridge', 'cageBase'],
    what: t('Twenty teeth. Its pinion rolls on the fixed wheel while the cage carries it round: 7.5 turns for each turn of the cage. One source says that it is of silicon.', 'Venti denti. Il suo pignone rotola sulla ruota fissa mentre la gabbia lo porta in giro: 7,5 giri per ogni giro della gabbia. Una fonte la dice di silicio.') },
  { id: 'palletFork', sub: 'escapement', en: 'Pallet lever', it: 'Ancora', fig: '45, 46', m: 'steel', order: 14, side: 1, arbor: 'fork', link: ['palletStoneEntry', 'palletStoneExit', 'impulseJewel', 'escapeBridge', 'cageBase'],
    what: t('Swiss lever: it locks and frees the escape wheel and passes its push on to the balance. The horns are of silicon.', 'Ancora svizzera: blocca e libera la ruota di scappamento e ne passa la spinta al bilanciere. La forchetta è di silicio.') },
  ...(['Entry', 'Exit'] as const).map((n): Row => ({ id: `palletStone${n}`, sub: 'escapement', en: `${n} pallet stone`, it: `Levata di ${n === 'Entry' ? 'entrata' : 'uscita'}`, fig: '45, 46', m: 'ruby', order: 14, side: 1, arbor: 'fork', jewels: 1, k: 'VVR', link: ['palletFork', 'escapeWheel'],
    what: t('Ruby on which the teeth of the escape wheel lock and then slide, giving the impulse.', 'Rubino su cui i denti della ruota si fermano e poi scivolano, dando l’impulso.') })),
  { id: 'rollerTable', sub: 'escapement', en: 'Roller', it: 'Disco d’impulso', fig: '44', m: 'steel', order: 11, side: 1, arbor: 'balance', k: 'RRE', link: ['balanceStaff', 'impulseJewel', 'palletFork'],
    what: t('Disc on the balance staff that carries the impulse jewel. It is almost hidden on the pictures: its shape is an estimate.', 'Disco sull’asse del bilanciere che porta l’ellisse. Nelle immagini è quasi nascosto: la sua forma è una stima.') },
  { id: 'impulseJewel', sub: 'escapement', en: 'Impulse jewel', it: 'Ellisse', fig: '44', m: 'ruby', order: 11, side: 1, arbor: 'balance', jewels: 1, k: 'VRE', link: ['rollerTable', 'palletFork'],
    what: t('Enters the horns of the lever at every vibration: it unlocks the wheel and receives the impulse.', 'Entra nella forchetta dell’ancora a ogni alternanza: sblocca la ruota e riceve l’impulso.') },
  { id: 'balanceWheel', sub: 'regulator', en: 'Balance', it: 'Bilanciere', fig: '47, 49', m: 'darkSteel', order: 10, side: 1, arbor: 'balance', src: ['tnw', 'monochrome'], link: ['balanceStaff', 'balanceScrews', 'hairspring'],
    what: t('Titanium balance, 13 mm across by the published figure, with four arms. It stands on the axis of the cage and turns with it while it swings, 2.5 times a second there and back.', 'Bilanciere di titanio, 13 mm di diametro secondo il dato pubblicato, con quattro bracci. Sta sull’asse della gabbia e gira con lei mentre oscilla, 2,5 volte al secondo fra andata e ritorno.') },
  { id: 'balanceScrews', sub: 'regulator', en: 'Four regulating screws', it: 'Quattro viti di regolazione', fig: '47, 55', m: 'handGold', order: 10, side: 1, arbor: 'balance', src: ['tnw', 'monochrome'], link: ['balanceWheel'],
    what: t('Gold screws in recesses of the rim. Turned inwards they make the watch gain, outwards lose. They replace an index. In the model they do not move.', 'Viti d’oro in rientranze della corona. Avvitate verso l’interno fanno anticipare l’orologio, verso l’esterno ritardare. Sostituiscono la racchetta. Nel modello non si muovono.') },
  { id: 'balanceStaff', sub: 'regulator', en: 'Balance staff', it: 'Asse del bilanciere', fig: '44, 55', m: 'polished', order: 11, side: 1, arbor: 'balance', k: 'VVE', link: ['balanceWheel', 'rollerTable', 'hairspring', 'cageUpperShock', 'cageLowerShock'],
    what: t('Axis of the balance. Its two thin pivots turn in jewels carried by the cage.', 'Asse del bilanciere. I suoi due perni sottili girano in rubini portati dalla gabbia.') },
  { id: 'hairspring', sub: 'regulator', en: 'Hairspring with Breguet overcoil', it: 'Spirale con curva Breguet', fig: '47, 49, 55', m: 'darkSteel', order: 9, side: 1, arbor: 'cage', k: 'VVR', src: ['tnw', 'monochrome', 'swatch'], link: ['balanceStaff', 'stud'],
    what: t('Silicon spring in three pieces: flat coils, raised outer coil and the small plate that joins them. The raised coil lets the spring open and close evenly.', 'Spirale di silicio in tre pezzi: spire piane, spira esterna rialzata e la piastrina che le unisce. La spira rialzata fa aprire e chiudere la molla in modo uniforme.') },
  { id: 'stud', sub: 'regulator', en: 'Stud', it: 'Pitone', fig: '44, 47', m: 'brass', order: 9, side: 1, arbor: 'cage', k: 'VVR', link: ['hairspring', 'studHolder'],
    what: t('Holds the outer end of the hairspring on the cage: the spring travels with it.', 'Trattiene sulla gabbia l’estremità esterna della spirale: la molla viaggia con lei.') },
  { id: 'studHolder', sub: 'regulator', en: 'Stud holder', it: 'Porta-pitone', fig: '42, 44, 48', m: 'steel', order: 6, side: 1, arbor: 'cage', k: 'VVR', link: ['stud', 'cageUpper'],
    what: t('Split ring round the middle of the upper spider, with a clamp for the stud. Turning it would centre the beat; in the model it is fixed.', 'Anello aperto attorno al centro della crociera superiore, con un morsetto per il pitone. Girandolo si centrerebbe il punto morto; nel modello è fisso.') },
  { id: 'cageUpperShock', sub: 'regulator', en: 'Upper bearing of the balance', it: 'Supporto superiore del bilanciere', fig: '44', m: 'brass', order: 5, side: 1, arbor: 'cage', k: 'VVE', jewels: 2, link: ['balanceStaff', 'cageUpper'],
    what: t('Gold-coloured setting with a cap jewel, seen on an exploded picture. The pierced jewel under it is deduced from the lower bearing.', 'Castone dorato con un controperno, visto su un esploso. Il rubino forato sotto di esso è dedotto dal supporto inferiore.') },
  { id: 'cageLowerShock', sub: 'regulator', en: 'Lower bearing of the balance', it: 'Supporto inferiore del bilanciere', fig: '45, 53', m: 'brass', order: 17, side: 1, arbor: 'cage', k: 'VVR', jewels: 2, link: ['balanceStaff', 'cageBase'],
    what: t('Pierced jewel and cap jewel under a gilded spring clip: they can give way in a shock and come back.', 'Rubino forato e controperno sotto una molletta dorata: in un urto possono cedere e tornare al loro posto.') },
  { id: 'fixedWheel', sub: 'train', en: 'Fixed wheel', it: 'Ruota fissa', fig: '38, 39', m: 'rhodium', gear: 'fixedWheel', order: 21, side: 1, link: ['mainPlate', 'escapeWheel', 'jewelCageLower', 'secondWheel'],
    what: t('It never turns. The escape pinion rolls on its 120 outer teeth, and this makes the escape wheel turn. A cut-out lets the second wheel reach the pinion of the cage.', 'Non gira mai. Il pignone di scappamento rotola sui suoi 120 denti esterni, e così gira la ruota di scappamento. Un’apertura lascia arrivare la seconda ruota al pignone della gabbia.') },
];

const energy: Row[] = [
  { id: 'drum', sub: 'energy', en: 'Drum', it: 'Tamburo', fig: '69–72', m: 'steel', order: 55, side: 1, arbor: 'drum', link: ['chain', 'mainspringUpper', 'mainspringLower', 'drumLid', 'springDivider', 'reservePlanets'],
    what: t('Drum without teeth: two springs turn it clockwise and it pulls the chain. It works no wheel of the train.', 'Tamburo senza denti: due molle lo girano in senso orario e lui tira la catena. Non muove nessuna ruota del ruotismo.') },
  { id: 'drumLid', sub: 'energy', en: 'Cover of the drum', it: 'Coperchio del tamburo', fig: '70, 72', m: 'steel', order: 53, side: 1, arbor: 'drum', link: ['drum', 'drumArbor', 'reservePlanets'],
    what: t('Closes the drum on the dial side with three screws and carries the small wheels of the reserve indicator.', 'Chiude il tamburo dal lato quadrante con tre viti e porta le piccole ruote dell’indicatore della riserva.') },
  { id: 'drumArbor', sub: 'energy', en: 'Drum arbor', it: 'Albero del tamburo', fig: '72', m: 'steel', order: 57, side: 1, arbor: 'drumArbor', k: 'VVR', link: ['mainspringUpper', 'mainspringLower', 'drumRatchet', 'drum'],
    what: t('Two hooks hold the inner ends of the springs. It stands still: its ratchet is turned only when the watch is assembled, to give the springs their first tension.', 'Due ganci tengono le estremità interne delle molle. Sta fermo: la sua ruota a cricco si gira solo al montaggio, per dare alle molle la prima tensione.') },
  ...([['Upper', 'superiore', 54], ['Lower', 'inferiore', 56]] as const).map(([n, it, order]): Row => ({ id: `mainspring${n}`, sub: 'energy', en: `${n} mainspring`, it: `Molla motrice ${it}`, fig: '72', m: 'spring', order, side: 1, arbor: 'drumArbor', k: 'VVE', src: ['tnw', 'monochrome', 'count'], link: ['drumArbor', 'drum', 'springDivider'],
    what: t('One of two springs that work side by side in the same drum: their forces add up. Length and thickness are not published; the coils are an estimate.', 'Una delle due molle che lavorano insieme nello stesso tamburo: le loro forze si sommano. Lunghezza e spessore non sono pubblicati; le spire sono una stima.') })),
  { id: 'springDivider', sub: 'energy', en: 'Partition of the drum', it: 'Divisorio del tamburo', fig: '72', m: 'satin', order: 55, side: 1, arbor: 'drum', k: 'VVR', link: ['drum', 'mainspringUpper', 'mainspringLower'],
    what: t('Openwork floor between the two springs. In the real watch it is one piece with the wall of the drum.', 'Fondo traforato fra le due molle. Nell’orologio reale è un solo pezzo con la parete del tamburo.') },
  { id: 'chain', sub: 'energy', en: 'Chain', it: 'Catena', fig: '63, 73', m: 'steel', order: 51, side: 1, k: 'VVR', link: ['drum', 'fusee'],
    what: t('Riveted links with a hook at each end. It passes from drum to fusee crossing over, so the two turn opposite ways. Winding puts it on the fusee, running puts it back on the drum.', 'Maglie rivettate con un gancio a ogni capo. Passa dal tamburo al conoide incrociando, perciò i due girano in versi opposti. La carica la mette sul conoide, la marcia la riporta sul tamburo.') },
  { id: 'fusee', sub: 'energy', en: 'Fusee', it: 'Conoide', fig: '75, 76', m: 'steel', order: 61, side: 1, arbor: 'fuseeCone', gear: 'coneGear', link: ['chain', 'fuseePlanet', 'fuseeRing', 'fuseeArbor', 'stopStar'],
    what: t('Cone with a spiral groove for the chain: short arm for the strong spring, long arm for the weak one. Inside it has a gear of 36 teeth. One turn in about nine and a half hours.', 'Cono con una gola a spirale per la catena: braccio corto per la molla forte, braccio lungo per quella debole. All’interno ha una ruota di 36 denti. Un giro in circa nove ore e mezza.') },
  { id: 'fuseeCarrier', sub: 'energy', en: 'Planet carrier', it: 'Portasatellite', fig: '77, 78', m: 'handGold', order: 63, side: 1, arbor: 'greatWheel', link: ['fuseeGreatWheel', 'fuseePlanet', 'fusee'],
    what: t('Gold-coloured plate screwed on the great wheel. It holds one pivot of the planet and carries three ruby pads on which the cone turns.', 'Piastra dorata avvitata sulla grande ruota. Regge un perno del satellite e porta tre appoggi di rubino su cui gira il cono.') },
  { id: 'fuseePlanet', sub: 'energy', en: 'Planet wheel', it: 'Satellite', fig: '78', m: 'handGold', gear: 'planetWheel', pinion: 'planetPinion', order: 62, side: 1, arbor: 'fuseePlanet', k: 'VRR', link: ['fuseeArbor', 'fusee', 'fuseeCarrier', 'fuseeGreatWheel'],
    what: t('Joins arbor, cone and great wheel. While the crown is turned it goes on pushing the great wheel, so the watch does not stop. Its small pinion is hidden: 14 teeth are reconstructed from the distance of the axes.', 'Unisce albero, cono e grande ruota. Mentre si gira la corona continua a spingere la grande ruota, così l’orologio non si ferma. Il suo pignone piccolo è nascosto: i 14 denti sono ricostruiti dalla distanza degli assi.') },
  { id: 'fuseeArbor', sub: 'energy', en: 'Fusee arbor', it: 'Albero del conoide', fig: '78', m: 'polished', order: 64, side: 1, arbor: 'fuseeArbor', gear: 'arborPinion', k: 'VVR', link: ['fuseeRatchet', 'fuseePlanet', 'fusee', 'fuseeGreatWheel'],
    what: t('Turned by the crown, held by the click while the watch runs. Cone and great wheel turn loosely round it; its pinion of 20 teeth meets the planet.', 'Girato dalla corona, trattenuto dal cricco durante la marcia. Cono e grande ruota gli girano attorno liberi; il suo pignone di 20 denti incontra il satellite.') },
  { id: 'fuseeRing', sub: 'energy', en: 'Retaining ring of the fusee', it: 'Anello di ritegno del conoide', fig: '78', m: 'handGold', order: 65, side: 1, arbor: 'fuseeCone', k: 'VVR', link: ['fusee', 'fuseeCarrier', 'fuseeGreatWheel'],
    what: t('Screwed to the foot of the cone from below. It keeps cone and great wheel together and lets one turn against the other.', 'Avvitato da sotto al piede del cono. Tiene insieme cono e grande ruota e lascia girare l’uno rispetto all’altra.') },
  { id: 'fuseeGreatWheel', sub: 'train', en: 'Great wheel of the fusee', it: 'Grande ruota del conoide', fig: '63, 78', m: 'rhodium', gear: 'greatWheel', order: 66, side: 1, arbor: 'greatWheel', link: ['fuseeCarrier', 'largeWheel', 'cannonArbor', 'fuseeArbor'],
    what: t('First wheel of the train, 144 teeth, one turn in eight hours. It drives two pinions: one leads to the tourbillon, the other carries the minute hand.', 'Prima ruota del ruotismo, 144 denti, un giro in otto ore. Muove due pignoni: uno porta al tourbillon, l’altro regge la lancetta dei minuti.') },
  { id: 'stopStar', sub: 'energy', en: 'Stop star', it: 'Stella d’arresto', fig: '19, 63, 74', m: 'steel', order: 60, side: 1, arbor: 'stopStar', k: 'VVR', link: ['fusee', 'stopStarJumper', 'mainPlate'],
    what: t('Counts the turns of the fusee: six short teeth and one long finger. When the finger meets the cone the crown stops. This keeps the chain from running off.', 'Conta i giri del conoide: sei denti corti e un dito lungo. Quando il dito incontra il cono la corona si ferma. Così la catena non esce dalla gola.') },
  { id: 'stopStarJumper', sub: 'energy', en: 'Jumper of the stop star', it: 'Scatto della stella d’arresto', fig: '19, 63, 74', m: 'steel', order: 59, side: 1, k: 'VVR', link: ['stopStar', 'drumClickSpring', 'mainPlate'],
    what: t('Small lever that holds the star in each of its seven places. A spring on the other side of the plate presses it.', 'Piccola leva che tiene la stella in ognuno dei suoi sette posti. La preme una molla dall’altra parte della platina.') },
  { id: 'windingWheel', sub: 'energy', en: 'Double winding wheel', it: 'Ruota di carica doppia', fig: '61', m: 'steel', gear: 'windingContrate', pinion: 'windingSpur', order: 23, arbor: 'windingWheel', link: ['windingPinion', 'windingIntermediate', 'keylessBridge'],
    what: t('Turns the motion of the stem by 90 degrees: 21 teeth on its face meet the winding pinion, 28 on its edge drive the intermediate wheel.', 'Gira di 90 gradi il moto dell’albero: 21 denti sulla faccia incontrano il pignone di carica, 28 sul bordo muovono il rinvio.') },
  { id: 'windingIntermediate', sub: 'energy', en: 'Intermediate winding wheel', it: 'Rinvio di carica', fig: '61', m: 'steel', gear: 'windingIntermediate', order: 24, arbor: 'windingIntermediate', link: ['windingWheel', 'fuseeRatchet', 'keylessBridge'],
    what: t('Passes the winding on to the wheel of the fusee arbor. It turns on the inner face of the bridge.', 'Passa la carica alla ruota dell’albero del conoide. Gira sulla faccia interna del ponte.') },
  { id: 'fuseeRatchet', sub: 'energy', en: 'Wheel of the fusee arbor', it: 'Ruota dell’albero del conoide', fig: '57, 58', m: 'satin', gear: 'fuseeRatchet', order: 36, arbor: 'fuseeArbor', link: ['fuseeArbor', 'windingIntermediate', 'fuseeClick'],
    what: t('Fixed on the fusee arbor and turned by the crown. The click works on the same 54 teeth.', 'Fissa sull’albero del conoide e girata dalla corona. Il cricco lavora sugli stessi 54 denti.') },
  { id: 'fuseeClick', sub: 'energy', en: 'Click of the fusee', it: 'Cricco del conoide', fig: '57, 58', m: 'steel', order: 35, k: 'VVR', link: ['fuseeRatchet', 'fuseeClickSpring', 'mainPlate'],
    what: t('Holds the arbor after winding. Without this support the differential could not push the train.', 'Trattiene l’albero dopo la carica. Senza questo appoggio il differenziale non potrebbe spingere il ruotismo.') },
  { id: 'fuseeClickSpring', sub: 'energy', en: 'Spring of the fusee click', it: 'Molla del cricco del conoide', fig: '57, 81', m: 'spring', order: 34, k: 'VVR', link: ['fuseeClick', 'windingBridge'],
    what: t('Long straight blade that presses the click between the teeth.', 'Lunga lamina diritta che preme il cricco fra i denti.') },
  { id: 'drumRatchet', sub: 'energy', en: 'Set-up ratchet of the drum', it: 'Ruota di precarica del tamburo', fig: '57, 58', m: 'satin', gear: 'drumRatchet', order: 41, arbor: 'drumArbor', link: ['drumArbor', 'drumClick'],
    what: t('Fixes the tension that stays in the springs when the chain has run off the fusee. The crown never turns it.', 'Fissa la tensione che resta nelle molle quando la catena è tornata tutta sul tamburo. La corona non la gira mai.') },
  { id: 'drumClick', sub: 'energy', en: 'Click of the drum', it: 'Cricco del tamburo', fig: '57, 81', m: 'steel', order: 40, k: 'VVR', link: ['drumRatchet', 'drumClickSpring', 'mainPlate'],
    what: t('Keeps the drum arbor from turning back.', 'Impedisce all’albero del tamburo di tornare indietro.') },
  { id: 'drumClickSpring', sub: 'energy', en: 'Spring of the drum click', it: 'Molla del cricco del tamburo', fig: '57, 58', m: 'spring', order: 39, k: 'VVR', link: ['drumClick', 'stopStarJumper', 'mainPlate'],
    what: t('Long curved spring along the edge of the plate. One arm presses the click of the drum, the other the pin of the jumper of the stop star.', 'Lunga molla curva lungo il bordo della platina. Un braccio preme il cricco del tamburo, l’altro il perno dello scatto della stella d’arresto.') },
  { id: 'reserveScale', sub: 'energy', en: 'Scale of the reserve', it: 'Scala della riserva', fig: '19, 63, 74', m: 'darkSteel', order: 52, side: 1, k: 'VVR', link: ['reservePointer', 'mainPlate'],
    what: t('Curved block beside the drum with a scale of growing marks. The arrow points to it.', 'Blocchetto curvo accanto al tamburo con una scala di tacche crescenti. La freccia lo indica.') },
  { id: 'reserveFixedRing', sub: 'energy', en: 'Fixed ring of the indicator', it: 'Anello fisso dell’indicatore', fig: '66, 68', m: 'rhodium', gear: 'reserveFixedRing', order: 48, side: 1, k: 'VVR', link: ['reservePlanets', 'dialBridge'],
    what: t('Ring of 54 teeth held to the bridge by a spring clutch: normally still, it could give way if the arrow were forced. The purpose of the clutch is our reading.', 'Anello di 54 denti trattenuto sul ponte da una frizione a molla: di norma fermo, potrebbe cedere se la freccia fosse forzata. Lo scopo della frizione è una nostra interpretazione.') },
  { id: 'reservePlanets', sub: 'energy', en: 'Small wheels of the indicator', it: 'Rotelle dell’indicatore', fig: '70, 72', m: 'steel', order: 53, side: 1, arbor: 'reservePlanets', k: 'VVE', link: ['drumLid', 'reserveFixedRing', 'reserveRing'],
    what: t('Carried round by the cover of the drum between a fixed and a movable ring. Their teeth are not visible: the ratio is chosen so that the arrow stays within its scale. An exploded picture shows red under them, perhaps two jewels: they are not counted here.', 'Portate in giro dal coperchio del tamburo fra un anello fisso e uno mobile. I loro denti non si vedono: il rapporto è scelto perché la freccia resti entro la scala. Un esploso mostra del rosso sotto di loro, forse due rubini: qui non sono contati.') },
  { id: 'reserveRing', sub: 'energy', en: 'Ring of the arrow', it: 'Anello della freccia', fig: '66, 68', m: 'rhodium', gear: 'reserveRing', order: 46, side: 1, arbor: 'reserveRing', k: 'VVR', link: ['reservePlanets', 'reservePointer', 'dialBridge'],
    what: t('Ring with 80 inner teeth, held under the bridge by three screws with wide heads. It moves only a little while the drum makes several turns.', 'Anello con 80 denti interni, tenuto sotto il ponte da tre viti a testa larga. Si sposta di poco mentre il tamburo fa più giri.') },
  { id: 'reservePointer', sub: 'energy', en: 'Reserve arrow', it: 'Freccia della riserva', fig: '19, 66, 68', m: 'polished', order: 45, side: 1, arbor: 'reserveRing', k: 'VVR', link: ['reserveRing', 'reserveScale'],
    what: t('Shows on the scale how much running is left.', 'Indica sulla scala quanta marcia resta.') },
];

const train: Row[] = [
  { id: 'largeWheel', sub: 'train', en: 'Large wheel', it: 'Ruota grande', fig: '57, 83', m: 'rhodium', gear: 'largeWheel', pinion: 'largePinion', order: 72, arbor: 'large', link: ['fuseeGreatWheel', 'secondWheel', 'jewelLargeLower', 'jewelLargeUpper'],
    what: t('One turn an hour, clockwise from the dial. It is not in the middle of the dial and carries no hand.', 'Un giro all’ora, in senso orario visto dal quadrante. Non sta al centro del quadrante e non porta lancette.') },
  { id: 'secondWheel', sub: 'train', en: 'Second wheel', it: 'Seconda ruota', fig: '57, 83', m: 'rhodium', gear: 'secondWheel', pinion: 'secondPinion', order: 71, arbor: 'second', link: ['largeWheel', 'cagePinion', 'jewelSecondLower', 'jewelSecondUpper', 'fixedWheel'],
    what: t('Seven turns an hour. Its rim enters the fixed wheel through a cut-out and drives the pinion of the cage.', 'Sette giri all’ora. Il suo bordo entra nella ruota fissa attraverso un’apertura e muove il pignone della gabbia.') },
];

const ALONG: [number, number, number] = [1, 0, 0];
const SETTING_TEXT: readonly LocalizedText[] = [
  t('On the line of the stem. With the crown pulled out the sliding pinion turns it.', 'Sulla linea dell’albero. A corona estratta la gira il pignone scorrevole.'),
  t('Second link of the setting chain.', 'Secondo anello della catena di rimessa all’ora.'),
  t('Third link of the setting chain.', 'Terzo anello della catena di rimessa all’ora.'),
  t('First of two large wheels that bridge the distance to the dial.', 'Prima di due ruote grandi che coprono la distanza fino al quadrante.'),
  t('Drives the pillar that crosses the movement.', 'Muove la colonna che attraversa il movimento.'),
];
const ORDINAL = [['First', 'Primo'], ['Second', 'Secondo'], ['Third', 'Terzo'], ['Fourth', 'Quarto'], ['Fifth', 'Quinto']] as const;
const keyless: Row[] = [
  { id: 'crown', sub: 'keyless', en: 'Crown', it: 'Corona', fig: '57, 58', m: 'polished', order: 73, arbor: 'stem', explode: ALONG, k: 'VVE', link: ['stem'],
    what: t('Pushed in it winds the fusee, pulled out it sets the hands. Its shape is original: the real one bears the emblem of the maker.', 'Premuta carica il conoide, estratta regola le lancette. La sua forma è originale: quella reale porta l’emblema del costruttore.') },
  { id: 'stem', sub: 'keyless', en: 'Winding stem', it: 'Albero di carica', fig: '57, 58, 74', m: 'steel', order: 74, arbor: 'stem', explode: ALONG, k: 'VVE', link: ['crown', 'slidingPinion', 'windingPinion', 'settingLever'],
    what: t('Joins crown and movement. Its travel between the two positions is not published: the value of the model is an estimate.', 'Unisce corona e movimento. La sua corsa fra le due posizioni non è pubblicata: il valore del modello è una stima.') },
  { id: 'windingPinion', sub: 'keyless', en: 'Winding pinion', it: 'Pignone di carica', fig: '58', m: 'steel', gear: 'windingPinion', order: 76, arbor: 'windingPinion', explode: ALONG, k: 'VVE', link: ['stem', 'slidingPinion', 'windingWheel'],
    what: t('Loose on the stem; the sliding pinion turns it in the winding direction only. It is seen edge-on: its teeth are an estimate.', 'Libero sull’albero; il pignone scorrevole lo gira solo nel verso di carica. Si vede di taglio: i suoi denti sono una stima.') },
  { id: 'slidingPinion', sub: 'keyless', en: 'Sliding pinion', it: 'Pignone scorrevole', fig: '58', m: 'steel', teeth: KEYLESS.slidingTeeth, order: 75, arbor: 'slidingPinion', explode: ALONG, k: 'VVE', link: ['stem', 'windingPinion', 'yoke', 'settingWheel1'],
    what: t('Slides along the stem: on one side it meets the winding pinion, on the other the first setting wheel.', 'Scorre lungo l’albero: da un lato incontra il pignone di carica, dall’altro il primo rinvio.') },
  { id: 'settingLever', sub: 'keyless', en: 'Setting lever', it: 'Tiretto', fig: '57, 58', m: 'steel', order: 28, k: 'VVR', link: ['stem', 'yoke', 'settingLeverJumper'],
    what: t('Follows the stem when the crown is pulled and moves the yoke.', 'Segue l’albero quando si estrae la corona e muove la bascula.') },
  { id: 'settingLeverJumper', sub: 'keyless', en: 'Setting lever jumper', it: 'Scatto del tiretto', fig: '58', m: 'spring', order: 25, k: 'VVR', link: ['settingLever', 'mainPlate'],
    what: t('Spring arm that gives the crown its two clicks.', 'Braccio elastico che dà alla corona i suoi due scatti.') },
  { id: 'yoke', sub: 'keyless', en: 'Yoke', it: 'Bascula del pignone scorrevole', fig: '58', m: 'steel', order: 27, k: 'VVR', link: ['slidingPinion', 'settingLever', 'yokeSpring'],
    what: t('Lies in the groove of the sliding pinion and moves it along the stem.', 'Sta nella gola del pignone scorrevole e lo sposta lungo l’albero.') },
  { id: 'yokeSpring', sub: 'keyless', en: 'Yoke spring', it: 'Molla della bascula', fig: '57, 58', m: 'spring', order: 26, k: 'VVR', link: ['yoke', 'mainPlate'],
    what: t('Curved spring that brings the sliding pinion back to the winding position.', 'Molla curva che riporta il pignone scorrevole nella posizione di carica.') },
  ...SETTING_TEXT.map((what, i): Row => ({ id: `settingWheel${i + 1}`, sub: 'keyless', en: `${ORDINAL[i][0]} setting wheel`, it: `${ORDINAL[i][1]} rinvio`, fig: '58, 59', m: i > 2 ? 'rhodium' : 'steel', gear: `setting${i + 1}`, order: i === 4 ? 38 : 29 + i, arbor: `setting${i + 1}`,
    link: [i === 0 ? 'slidingPinion' : `settingWheel${i}`, i === 4 ? 'settingPillar' : `settingWheel${i + 2}`], what })),
  { id: 'settingPillar', sub: 'keyless', en: 'Setting pillar', it: 'Colonna della rimessa all’ora', fig: '62, 63, 74', m: 'handGold', gear: 'settingPillarUpper', pinion: 'settingPillarLower', order: 67, side: 1, arbor: 'settingPillar', link: ['settingWheel5', 'minuteWheel', 'jewelSettingPillarLower', 'jewelSettingPillarUpper'],
    what: t('Shaft with a steel wheel of 44 teeth below and a gold-coloured one of 55 above. It carries the setting motion from the caseback side to the motion works under the dial.', 'Asta con una ruota d’acciaio di 44 denti in basso e una dorata di 55 in alto. Porta il moto della rimessa all’ora dal lato fondello alla minuteria sotto il quadrante.') },
];

const motion: Row[] = [
  { id: 'motionCover', sub: 'frame', en: 'Cover of the motion works', it: 'Coperchio della minuteria', fig: '28, 34', m: 'darkSteel', order: 42, side: 1, link: ['dialBridge', 'hourWheel', 'minuteWheel'],
    what: t('Thin plate in the shape of an eight, held by two screws: it keeps the two gold-coloured wheels in their recess.', 'Lastrina a forma di otto, tenuta da due viti: trattiene le due ruote dorate nella loro sede.') },
  { id: 'cannonArbor', sub: 'train', en: 'Arbor of the minute hand', it: 'Albero della lancetta dei minuti', fig: '62, 63, 74', m: 'polished', gear: 'cannonArborPinion', order: 68, side: 1, arbor: 'cannonArbor', k: 'VVR', link: ['fuseeGreatWheel', 'cannonPinion', 'jewelCannonLower', 'jewelCannonUpper'],
    what: t('Tall arbor that the great wheel turns once an hour through a pinion of 18. It crosses the bridge and carries the cannon pinion.', 'Alto albero che la grande ruota gira una volta all’ora attraverso un pignone di 18. Attraversa il ponte e porta il pignone calzante.') },
  { id: 'cannonPinion', sub: 'motion', en: 'Cannon pinion', it: 'Pignone calzante', fig: '34, 74', m: 'steel', gear: 'cannonPinion', order: 44, side: 1, arbor: 'cannon', k: 'VVR', link: ['cannonArbor', 'minuteWheel', 'minuteHand', 'hourWheel'],
    what: t('Sits by friction on its arbor and carries the minute hand. When the hands are set it slips and the train goes on.', 'Sta per attrito sul suo albero e porta la lancetta dei minuti. Nella rimessa all’ora slitta e il ruotismo prosegue.') },
  { id: 'minuteWheel', sub: 'motion', en: 'Minute wheel', it: 'Ruota della minuteria', fig: '28, 34', m: 'brass', gear: 'minuteWheel', pinion: 'minutePinion', order: 43, side: 1, arbor: 'minuteWheel', k: 'VRE', link: ['cannonPinion', 'hourWheel', 'settingPillar'],
    what: t('With its pinion it slows the motion down between minutes and hours, and lets the crown reach the hands. Its teeth are chosen for exactly twelve to one.', 'Con il suo pignone rallenta il moto fra minuti e ore, e permette alla corona di arrivare alle lancette. I suoi denti sono scelti per avere esattamente dodici a uno.') },
  { id: 'hourWheel', sub: 'motion', en: 'Hour wheel', it: 'Ruota delle ore', fig: '28, 34', m: 'brass', gear: 'hourWheel', order: 42, side: 1, arbor: 'hour', k: 'VVR', link: ['minuteWheel', 'cannonPinion', 'hourHand'],
    what: t('One turn in twelve hours. It carries the hour hand of the off-centre dial.', 'Un giro in dodici ore. Porta la lancetta delle ore del quadrante decentrato.') },
];

const display: Row[] = [
  { id: 'dial', sub: 'hands', en: 'Off-centre dial', it: 'Quadrante decentrato', fig: '19', m: 'dialSilver', order: 3, side: 1, k: 'EVE', link: ['dialBridge', 'hourHand', 'minuteHand'],
    what: t('Original dial of the model, with the Horologium logo. Only place and size follow the real watch.', 'Quadrante originale del modello, con il logo Horologium. Solo posto e misura seguono l’orologio reale.') },
  { id: 'hourHand', sub: 'hands', en: 'Hour hand', it: 'Lancetta delle ore', fig: '19', m: 'handBlue', order: 2, side: 1, arbor: 'hour', k: 'EVE', link: ['hourWheel'],
    what: t('One turn in twelve hours. Its shape is original.', 'Un giro in dodici ore. La sua forma è originale.') },
  { id: 'minuteHand', sub: 'hands', en: 'Minute hand', it: 'Lancetta dei minuti', fig: '19', m: 'handBlue', order: 1, side: 1, arbor: 'cannon', k: 'EVE', link: ['cannonPinion'],
    what: t('One turn an hour. Its shape is original.', 'Un giro all’ora. La sua forma è originale.') },
];

const own: readonly Row[] = [...frame, ...cage, ...energy, ...train, ...keyless, ...motion, ...display];
const byId: ReadonlyMap<string, Row> = new Map(own.map((r) => [r.id, r]));
function host(id: string, guest: string): Row {
  const r = byId.get(id);
  if (!r) throw new Error(`${guest} belongs to ${id}, which is not in the register`);
  return r;
}
const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);

type Seat = keyof typeof JEWELS;
/** The four jewels of the balance are inside its two bearings, which count them. */
type BearingSeat = 'balanceLower' | 'balanceLowerCap' | 'balanceUpper' | 'balanceUpperCap';
/** Part that holds each jewel, part whose pivot it guides, and pictures. `E`: seen on an exploded picture only. */
const JEWEL_HOSTS: Readonly<Record<Exclude<Seat, BearingSeat>, readonly [holder: string, guided: string, en: string, it: string, fig: string, only?: 'E']>> = {
  cageLower: ['fixedWheel', 'cagePinion', 'lower pivot of the cage', 'perno inferiore della gabbia', '38, 39'], cageUpper: ['cageBridge', 'cageUpper', 'upper pivot of the cage', 'perno superiore della gabbia', '19, 30'],
  secondLower: ['mainPlate', 'secondWheel', 'second wheel, dial side', 'seconda ruota, lato quadrante', '85'], secondUpper: ['secondWheelBridge', 'secondWheel', 'second wheel, caseback side', 'seconda ruota, lato fondello', '57'],
  largeLower: ['mainPlate', 'largeWheel', 'large wheel, dial side', 'ruota grande, lato quadrante', '85'], largeUpper: ['largeWheelBridge', 'largeWheel', 'large wheel, caseback side', 'ruota grande, lato fondello', '57'],
  cannonLower: ['mainPlate', 'cannonArbor', 'arbor of the minute hand, in the plate', 'albero della lancetta dei minuti, nella platina', '85'], cannonUpper: ['dialBridge', 'cannonArbor', 'arbor of the minute hand, in the bridge', 'albero della lancetta dei minuti, nel ponte', '64, 66'],
  fuseeLower: ['mainPlate', 'fuseeArbor', 'fusee arbor, in the plate', 'albero del conoide, nella platina', '85'], fuseeUpper: ['dialBridge', 'fuseeArbor', 'fusee arbor, in the bridge', 'albero del conoide, nel ponte', '19, 66'],
  drumLower: ['mainPlate', 'drumArbor', 'drum arbor, in the plate', 'albero del tamburo, nella platina', '85'], drumUpper: ['dialBridge', 'drumArbor', 'drum arbor, in the bridge', 'albero del tamburo, nel ponte', '34, 66'],
  setting2Lower: ['mainPlate', 'settingWheel2', 'second setting wheel, in the plate', 'secondo rinvio, nella platina', '85'], setting2Upper: ['keylessBridge', 'settingWheel2', 'second setting wheel, in the bridge', 'secondo rinvio, nel ponte', '57, 60'],
  setting3Lower: ['mainPlate', 'settingWheel3', 'third setting wheel, in the plate', 'terzo rinvio, nella platina', '85'], setting3Upper: ['keylessBridge', 'settingWheel3', 'third setting wheel, in the bridge', 'terzo rinvio, nel ponte', '57, 60'],
  setting4Lower: ['mainPlate', 'settingWheel4', 'fourth setting wheel, in the plate', 'quarto rinvio, nella platina', '85'], setting4Upper: ['keylessBridge', 'settingWheel4', 'fourth setting wheel, in the bridge', 'quarto rinvio, nel ponte', '57, 60'],
  setting5Lower: ['mainPlate', 'settingWheel5', 'fifth setting wheel, in the plate', 'quinto rinvio, nella platina', '85'], setting5Upper: ['windingBridge', 'settingWheel5', 'fifth setting wheel, in the bridge', 'quinto rinvio, nel ponte', '57, 82'],
  settingPillarLower: ['windingBridge', 'settingPillar', 'setting pillar, caseback side', 'colonna della rimessa all’ora, lato fondello', '57, 82'], settingPillarUpper: ['dialBridge', 'settingPillar', 'setting pillar, dial side', 'colonna della rimessa all’ora, lato quadrante', '34, 66'],
  escapeLower: ['cageBase', 'escapeWheel', 'escape wheel, in the cage', 'ruota di scappamento, nella gabbia', '50, 53'], escapeUpper: ['escapeBridge', 'escapeWheel', 'escape wheel, in its bridge', 'ruota di scappamento, nel suo ponte', '45, 56'],
  palletLower: ['cageBase', 'palletFork', 'lever, in the cage', 'ancora, nella gabbia', '50, 53'], palletUpper: ['escapeBridge', 'palletFork', 'lever, in the bridge', 'ancora, nel ponte', '45, 56'],
  coneUpper: ['fusee', 'fuseeArbor', 'cone, at the top', 'cono, in cima', '75, 76'], coneLower: ['fusee', 'fuseeArbor', 'cone, at the foot', 'cono, al piede', '78', 'E'],
  greatWheel: ['fuseeGreatWheel', 'fuseeArbor', 'great wheel on the fusee arbor', 'grande ruota sull’albero del conoide', '78', 'E'],
  planetUpper: ['fuseeCarrier', 'fuseePlanet', 'planet, in the carrier', 'satellite, nel suo supporto', '77'], planetLower: ['fuseeGreatWheel', 'fuseePlanet', 'planet, in the great wheel', 'satellite, nella grande ruota', '78', 'E'],
  fuseePad1: ['fuseeCarrier', 'fusee', 'first pad of the cone', 'primo appoggio del cono', '78', 'E'], fuseePad2: ['fuseeCarrier', 'fusee', 'second pad of the cone', 'secondo appoggio del cono', '78', 'E'], fuseePad3: ['fuseeCarrier', 'fusee', 'third pad of the cone', 'terzo appoggio del cono', '78', 'E'],
  drumLidUpper: ['drumLid', 'drumArbor', 'cover of the drum', 'coperchio del tamburo', '70, 72'], drumLidLower: ['drum', 'drumArbor', 'floor of the drum', 'fondo del tamburo', '72', 'E'],
};
const jewels = (Object.keys(JEWEL_HOSTS) as (keyof typeof JEWEL_HOSTS)[]).map((seat): ComponentDef => {
  const [holder, guided, en, it, fig, only] = JEWEL_HOSTS[seat];
  const at = host(holder, seat);
  const j = JEWELS[seat];
  const pad = seat.startsWith('fuseePad');
  const note = only ? t(' Seen on an exploded picture only.', ' Visto solo su un esploso.') : t('', '');
  return component({
    id: `jewel${seat.charAt(0).toUpperCase()}${seat.slice(1)}`, sub: at.sub, en: `Jewel: ${en}`, it: `Rubino: ${it}`, fig, m: 'ruby', order: at.order, side: at.side, ...(at.arbor ? { arbor: at.arbor } : {}), k: only ? 'RRE' : 'VVE', jewels: 1, link: [holder, guided],
    what: pad ? t(`Ruby pad on which the cone turns against the great wheel: ${en}.${note.en}`, `Appoggio di rubino su cui il cono gira rispetto alla grande ruota: ${it}.${note.it}`)
      : t(`Pierced ruby that guides a pivot with little friction: ${en}.${note.en}`, `Rubino forato che guida un perno con poco attrito: ${it}.${note.it}`),
  }, p('at' in j ? j.at : A(j.on), j.depth, { outerDiameter: j.radius * 2 }));
});

/** Layers of the layout that are screwed on their own but belong to a larger part: part, and what the screws hold. */
const SCREWED: Readonly<Record<string, readonly [part: string, name: LocalizedText]>> = {
  cageCapUpper: ['cageUpper', t('disc with the upper pivot of the cage', 'disco con il perno superiore della gabbia')],
  drumLidLower: ['drum', t('floor of the drum', 'fondo del tamburo')],
  greatWheel: ['fuseeCarrier', t('planet carrier on the great wheel', 'portasatellite sulla grande ruota')],
  settingBridge: ['windingBridge', t('bridge of the last setting wheel', 'ponte dell’ultimo rinvio')],
  setting1: ['settingWheel1', t('first setting wheel', 'primo rinvio')],
};
const RIDES: Readonly<Record<NonNullable<ScrewDef['rides']>, string>> = { cage: 'cage', drum: 'drum', cone: 'fuseeCone', greatWheel: 'greatWheel', reserveRing: 'reserveRing', fuseeArbor: 'fuseeArbor', drumArbor: 'drumArbor' };
/** These cross the plate and are undone from the face opposite to the part. Every other screw leaves with its part, wherever its head points. */
const THROUGH_PLATE: readonly string[] = ['settingLever', 'reserveScale'];
const screws = SCREWS.map((s): ComponentDef => {
  const [part, name] = SCREWED[s.fixes] ?? [s.fixes, null];
  const fixed = host(part, s.id);
  const [en, it] = name ? [name.en, name.it] : [lower(fixed.en), lower(fixed.it)];
  const n = /Screw(\d*)$/.exec(s.id)?.[1] ?? '';
  const { headRadius, headHeight, shankRadius, shankLength } = s.shape;
  return component({
    id: s.id, sub: fixed.sub, en: `Screw: ${en}${n ? ` ${n}` : ''}`, it: `Vite: ${it}${n ? ` ${n}` : ''}`, fig: fixed.fig, m: 'polished', order: fixed.order, side: THROUGH_PLATE.includes(s.fixes) ? s.side : fixed.side,
    ...(s.rides ? { arbor: RIDES[s.rides] } : {}), k: s.place === 'VERIFIED' ? 'VVE' : 'VRE', link: [part],
    what: t(`Fixes this part: ${en}. Its length is an estimate.`, `Fissa questo pezzo: ${it}. La sua lunghezza è una stima.`),
  }, p(s.at, [s.depth, s.depth], { headDiameter: headRadius * 2, headHeight, shankDiameter: shankRadius * 2, shankLength }));
});

export const components: readonly ComponentDef[] = [
  ...own.map((r) => {
    const place = PLACES[r.id];
    if (!place) throw new Error(`${r.id} has no place`);
    return component(r, place);
  }), ...jewels, ...screws,
];
