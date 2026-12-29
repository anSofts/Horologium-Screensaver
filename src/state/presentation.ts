import type { CalibreDefinition, CalibreEngine } from '../calibres/types';
import type { RotorMode } from '../simulation/MovementState';
import type { AppState, ModeName, Quality, ViewName } from './AppApi';

const DEG = Math.PI / 180;

/**
 * How every calibre is shown on the first load, after a change of calibre and after a reset: assembled,
 * running, seen straight from the dial, with the rotor resting under its own weight. Calibres do not
 * repeat any of this.
 */
export const DEFAULT_PRESENTATION = {
  mode: 'complete',
  view: 'dial',
  explode: 0,
  dial: true,
  hands: true,
  crown: true,
  barrelLid: true,
  playing: true,
  systemTime: true,
  speed: 1,
  supply: 'spring',
  rotorMode: 'inertial',
  rotorTiltDeg: 60,
  rotorDirectionDeg: -90,
  crownPosition: 0,
  leverSpeed: 1,
  regulatorDeg: 0,
} as const;

/** State of the application for a calibre that has just been opened. */
export const initialState = (quality: Quality, { meta, lessons, defaultAmplitudeDeg }: CalibreDefinition): AppState => {
  const { view: _view, ...shown } = DEFAULT_PRESENTATION;
  return {
    ...shown,
    lang: 'en', calibre: meta.id, switching: null, selected: null, hovered: null, isolated: false, showConnected: false, showPath: false,
    explodeSubsystem: null, labels: false, arrows: true, autoBridgeGhost: false,
    orthographic: false, quality, pixelRatioCap: 2, exposure: 1, shadows: quality !== 'low', amplitudeDeg: defaultAmplitudeDeg,
    section: { axis: 'x', offset: 0, angle: 0, flip: false },
    tour: { active: false, index: 0, count: lessons.length, lesson: lessons[0]?.id ?? '', auto: false },
    assembly: { step: 0, count: 0, stageId: null, playing: 'none' },
  };
};

/** Resets an engine and gives it the settings of the state; the rotor starts at rest at its lowest point. */
export function presentEngine(engine: CalibreEngine, s: Readonly<AppState>): void {
  engine.reset();
  engine.clock.speed = s.speed;
  engine.clock.running = s.playing;
  engine.energy.supply = s.supply;
  engine.escapement.amplitude = s.amplitudeDeg * DEG;
  if (engine.rotor) {
    engine.rotor.mode = s.rotorMode;
    engine.rotor.tilt = s.rotorTiltDeg * DEG;
    engine.rotor.gravityDirection = s.rotorDirectionDeg * DEG;
    engine.rotor.settle();
  }
  if (engine.chronograph) engine.chronograph.leverSpeed = s.leverSpeed;
  engine.regulator?.set(s.regulatorDeg);
  // Writes the new pose without letting any time pass.
  engine.update(0);
}

/** The initial view is the one of the default presentation. */
export const resolveView = (v: ViewName): ViewName => (v === 'reset' ? DEFAULT_PRESENTATION.view : v);

/** View opened by a mode: the complete watch is always shown as it is at the start. */
export const viewOfMode = (mode: ModeName, view: ViewName): ViewName => (mode === DEFAULT_PRESENTATION.mode ? 'reset' : view);

/** Rotor motion after a change of mode: the demonstration belongs to the automatic winding, any other choice of the user stays. */
export function rotorAfterMode(previous: ModeName, next: ModeName, current: RotorMode): RotorMode {
  if (next === 'automatic') return 'demo';
  return previous === 'automatic' ? DEFAULT_PRESENTATION.rotorMode : current;
}
