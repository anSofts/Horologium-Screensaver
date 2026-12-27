import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { AXES, DEPTHS, DIAL_SEAT, DOCUMENTED, ESCAPEMENT, GEARS, type AxisId, type LevelId } from '../../src/calibres/eta6497/data/layout';
import { Eta6497Movement } from '../../src/calibres/eta6497/movement/Eta6497Movement';
import { Eta6497Engine } from '../../src/calibres/eta6497/simulation/Eta6497Engine';
import { stubLibrary } from '../helpers/stubLibrary';

const TAU = Math.PI * 2;
/** Frequency printed by ETA, vibrations per hour, and the turn of a small seconds hand: typed in here, not read from the calibre. */
const VIBRATIONS = 18000;
const MINUTE = 60;

/**
 * Four facts that must agree: teeth of the solids that are drawn, ratio between seconds wheel and escapement, frequency,
 * and one turn of the seconds wheel a minute. The teeth are counted on the triangles, not taken from the tables, so that a
 * change of the geometry alone, or of the motion alone, is found.
 */
describe('escapement and small seconds of the 6497-1', () => {
  let engine: Eta6497Engine;
  let movement: Eta6497Movement;
  beforeAll(() => {
    engine = new Eta6497Engine();
    movement = Eta6497Movement.create(engine, stubLibrary());
  }, 30000);

  /** Teeth of the solid of a part inside a layer: groups of directions in which it reaches almost its greatest radius. */
  const count = (part: string, axis: AxisId, layer: LevelId): number => {
    const { root } = movement.part(part);
    root.updateWorldMatrix(true, true);
    // Without the face on the dial side, which the pinion shares with its wheel.
    const [low, high] = [DIAL_SEAT - DEPTHS[layer][1] - 1e-3, DIAL_SEAT - DEPTHS[layer][0] - 0.05];
    const v = new THREE.Vector3();
    const points: [radius: number, angle: number][] = [];
    root.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || (o.parent instanceof THREE.LOD && o.parent.levels[0].object !== o)) return;
      const p = (o.geometry as THREE.BufferGeometry).attributes.position;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
        if (v.z > low && v.z < high) points.push([Math.hypot(v.x - AXES[axis][0], v.y - AXES[axis][1]), Math.atan2(v.y - AXES[axis][1], v.x - AXES[axis][0])]);
      }
    });
    const tip = points.reduce((m, [r]) => Math.max(m, r), 0);
    const angles = points.filter(([r]) => r > tip * 0.985).map(([, a]) => a).sort((a, b) => a - b);
    // The space between two teeth is wider than any gap inside a tip.
    const gaps = angles.map((a, i) => (i + 1 < angles.length ? angles[i + 1] : angles[0] + TAU) - a);
    const widest = Math.max(...gaps);
    return gaps.filter((g) => g > widest / 2).length;
  };
  const drawn = (): { escape: number; pinion: number; seconds: number } => ({
    escape: count('escapeWheel', 'escape', 'escapeWheel'), pinion: count('escapeWheel', 'escape', 'escapePinion'), seconds: count('secondsWheel', 'seconds', 'secondsWheel'),
  });

  it('draws the teeth that the kinematics uses', () => {
    const teeth = (id: string): number | undefined => GEARS.find((g) => g.id === id)?.teeth;
    expect(drawn()).toEqual({ escape: 15, pinion: 7, seconds: 70 });
    expect(drawn()).toEqual({ escape: ESCAPEMENT.teeth, pinion: teeth('escapePinion'), seconds: teeth('secondsWheel') });
  });

  it('gives 18,000 vibrations an hour when those teeth turn once a minute', () => {
    const { escape, pinion, seconds } = drawn();
    // Two vibrations for each tooth of the escape wheel.
    expect((3600 / MINUTE) * (seconds / pinion) * escape * 2).toBe(VIBRATIONS);
    expect(DOCUMENTED.vph).toBe(VIBRATIONS);
  });

  it('turns the drawn seconds wheel once in 60 seconds, with 300 vibrations and ten turns of the drawn escape wheel', () => {
    const { escape, pinion, seconds } = drawn();
    const read = (): { seconds: number; escape: number; hand: number; beat: number } => {
      movement.update(engine.state);
      const turned = (id: string): number => movement.part(id).body.rotation.z / TAU;
      return { seconds: turned('secondsWheel'), escape: turned('escapeWheel'), hand: turned('secondHand'), beat: engine.state.beat };
    };
    engine.reset();
    // Between two vibrations the train stands still: there the reading does not depend on the instant.
    engine.advance(0.1);
    const from = read();
    for (let i = 0; i < MINUTE * 10; i++) engine.advance(0.1);
    const to = read();
    expect(to.seconds - from.seconds).toBeCloseTo(-1, 9);
    expect(to.hand - from.hand).toBeCloseTo(-1, 9);
    expect((to.escape - from.escape) / (to.seconds - from.seconds)).toBeCloseTo(-seconds / pinion, 9);
    expect(to.beat - from.beat).toBe(VIBRATIONS / MINUTE);
    // Half a tooth at each vibration.
    expect(((to.escape - from.escape) * escape) / (to.beat - from.beat)).toBeCloseTo(0.5, 9);
  });
});
