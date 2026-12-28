import { dress } from '../common/display';
import { assembly, dims, gearTrain, register, sources } from './data';
import { CASE_MOUNT, DIAL_MOUNT } from './data/mount';
import { DISPLAYS } from './display';
import { DRIVES, ENERGY_FLOW, MODE_SPECS } from './data/kinematic-paths';
import { correctionInterval } from '../common/behaviour';
import { BEHAVIOUR } from './data/behaviour';
import type { LocalizedText } from '../../data/types';
import type { I18nKey } from '../../i18n';
import en from '../../i18n/en';
import it from '../../i18n/it';
import { NH35Movement } from './movement/NH35Movement';
import { KinematicEngine } from './simulation/KinematicEngine';
import type { CalibreMode, LessonSpec } from '../types';
import { nh35aMeta } from './meta';

/** Texts of this calibre live in the shared dictionaries. */
const text = (key: I18nKey): LocalizedText => ({ en: en[key], it: it[key] });

const MODES = ['complete', 'exploded', 'gearTrain', 'escapement', 'automatic', 'manual', 'calendar', 'keyless', 'energyFlow', 'xray', 'section', 'assembly'] as const;
const modes = MODES.map((id): CalibreMode => ({
  id, label: text(`mode.${id}`), hint: text(`mode.${id}.hint`), body: text(`mode.${id}.body`), spec: MODE_SPECS[id],
}));

type LessonId = 'overview' | 'energy' | 'barrel' | 'ratios' | 'escapement' | 'balance' | 'magicLever' | 'setting' | 'date' | 'interactions';
const lesson = (id: LessonId, mode: (typeof MODES)[number], settings: Partial<LessonSpec> = {}): LessonSpec =>
  ({ id, mode, title: text(`lesson.${id}.title`), text: text(`lesson.${id}.body`), sources: [], ...settings });

const lessons: readonly LessonSpec[] = [
  lesson('overview', 'complete'),
  lesson('energy', 'manual', { select: 'mainspring', openBarrel: true, turnCrown: 6 }),
  lesson('barrel', 'gearTrain', { select: 'barrelDrum', speed: 60 }),
  lesson('ratios', 'gearTrain', { select: 'fourthWheel', speed: 10 }),
  lesson('escapement', 'escapement', { select: 'palletFork', speed: 0.1 }),
  lesson('balance', 'escapement', { select: 'hairspring', speed: 0.25, view: 'balance' }),
  lesson('magicLever', 'automatic', { select: 'pawlLever' }),
  lesson('setting', 'keyless', { select: 'clutchWheel', crown: 2, turnCrown: 2 }),
  lesson('date', 'calendar', { select: 'dateDial', handTime: 23.2 * 3600, speed: 60 }),
  lesson('interactions', 'energyFlow'),
];

/** TMI NH35A: automatic movement with date, manual winding and stop seconds, wound in both directions by the Magic Lever. */
export const nh35a = dress(DISPLAYS, (display) => ({
  meta: nh35aMeta,
  behaviour: BEHAVIOUR,
  capabilities: { chronograph: false, dayDisplay: false, automaticWinding: 'both', quickCorrection: 'anticlockwise', assembly: true },
  components: register(display.register),
  sources,
  assembly,
  envelope: { radius: dims.overall.casingDiameter / 2, dialSeatZ: dims.overall.dialSeatZ, casebackZ: dims.overall.casebackZ },
  mounts: { dial: DIAL_MOUNT, casing: CASE_MOUNT },
  modes,
  lessons,
  partOptions: { dial: ['dial'], hands: Object.keys(DIAL_MOUNT.hands), crown: ['crown'], barrelLid: ['barrelLid'] },
  energyFlow: ENERGY_FLOW,
  drives: DRIVES,
  defaultAmplitudeDeg: dims.escapement.defaultAmplitudeDeg,
  views: [
    { id: 'balance', label: text('view.balance'), target: [-6.823, -0.558, -1.6], direction: [-0.26, 0.3, -0.92], radius: 5.6, z: [-1, 1] },
    // Midway between the escape wheel and the pallet axis, close enough to read the stones.
    { id: 'escapement', label: text('view.escapement'), target: [-3.3, -2.35, -0.6], direction: [-0.16, -0.34, -0.93], radius: 3.6, z: [-0.6, 0.4] },
    { id: 'magicLever', label: text('view.magicLever'), target: [2.6, -1.4, -2.4], direction: [0.2, -0.3, -0.93], radius: 6.6, z: [-0.5, 0.5] },
  ],
  quickSet: correctionInterval(BEHAVIOUR),
  gearNames: Object.fromEntries(gearTrain.gears.filter((g) => `gear.${g.id}` in en).map((g) => [g.id, text(`gear.${g.id}` as I18nKey)])),
  texts: {
    'app.title': { en: 'CALIBRE NH35', it: 'CALIBRE NH35' },
    'app.documentTitle': { en: 'Calibre NH35 — Mechanical Anatomy', it: 'Calibre NH35 — Mechanical Anatomy' },
    'refs.statement': {
      en: 'This model is an educational reconstruction, not a TMI or Seiko product. It is not suitable for manufacture, inspection or taking dimensions.',
      it: 'Questo modello è una ricostruzione didattica, non un prodotto TMI o Seiko. Non è adatto alla fabbricazione, al collaudo o alla ricerca di quote.',
    },
    'reserve.note': {
      en: 'Didactic model: the reserve falls at a uniform rate and no torque is computed. By construction the movement stops with about 2.1 turns still in the spring.',
      it: 'Modello didattico: la riserva cala in modo uniforme e nessuna coppia è calcolata. Per costruzione il movimento si ferma con circa 2,1 giri ancora nella molla.',
    },
  },
  createEngine: () => new KinematicEngine(),
  build(engine, library) {
    if (!(engine instanceof KinematicEngine)) throw new Error('The NH35A needs its own engine');
    return NH35Movement.build(engine, library, display);
  },
}));
