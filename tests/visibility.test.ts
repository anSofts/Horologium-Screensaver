import { describe, expect, it } from 'vitest';
import { nh35a } from '../src/calibres/nh35a';
import { VisibilityManager } from '../src/interaction/VisibilityManager';
import { NH35Movement } from '../src/calibres/nh35a/movement/NH35Movement';
import { KinematicEngine } from '../src/calibres/nh35a/simulation/KinematicEngine';
import type { AppState } from '../src/state/AppApi';
import { stubLibrary } from './helpers/stubLibrary';

describe('dial and hands visibility', () => {
  const movement = NH35Movement.create(new KinematicEngine(), stubLibrary());
  const v = new VisibilityManager(movement, { selected: null, hovered: null, isolated: false } as unknown as AppState);
  const shown = (id: string): boolean => {
    v.apply();
    return movement.part(id).root.visible;
  };
  it('are parts of the tree that can be hidden one by one and shown again', () => {
    for (const id of [...nh35a.partOptions.dial, ...nh35a.partOptions.hands]) {
      expect(shown(id), id).toBe(true);
      v.set([id], 'hidden');
      expect(shown(id), id).toBe(false);
      expect(shown('dateDial')).toBe(true);
      v.set([id], 'visible');
      expect(shown(id), id).toBe(true);
    }
  });
});
