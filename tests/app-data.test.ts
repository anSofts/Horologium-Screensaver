/// <reference types="vite/client" />
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import en from '../src/i18n/en';
import itTexts from '../src/i18n/it';
import { assembly, dims } from '../src/calibres/nh35a/data';
import { MODE_SPECS } from '../src/calibres/nh35a/data/kinematic-paths';
import { ExplodedViewManager } from '../src/interaction/ExplodedViewManager';
import { NH35Movement } from '../src/calibres/nh35a/movement/NH35Movement';
import { KinematicEngine } from '../src/calibres/nh35a/simulation/KinematicEngine';
import * as old from '../src/data';
import * as oldBridges from '../src/geometry/BridgeFactory';
import * as oldKeyless from '../src/geometry/KeylessFactory';
import { BuildContext as OldContext } from '../src/movement/BuildContext';
import * as oldMotion from '../src/movement/MotionWorks';
import * as oldMovement from '../src/movement/NH35Movement';
import * as oldEngine from '../src/simulation/KinematicEngine';
import { createSpacer } from '../src/calibres/nh35a/geometry/BridgeFactory';
import { createStem } from '../src/calibres/nh35a/geometry/KeylessFactory';
import { buildMotionWorks } from '../src/calibres/nh35a/movement/MotionWorks';
import { stubLibrary } from './helpers/stubLibrary';

/** Files that only pass on the modules of the NH35A from their old addresses. */
const COMPATIBILITY = ['data/index.ts', 'geometry/BridgeFactory.ts', 'geometry/KeylessFactory.ts', 'movement/BuildContext.ts', 'movement/MotionWorks.ts', 'movement/NH35Movement.ts', 'simulation/KinematicEngine.ts'];

/** Source text by path relative to src. */
const sources = new Map(
  Object.entries(import.meta.glob<string>('../src/**/*.ts', { query: '?raw', import: 'default', eager: true })).map(([path, code]) => [path.replace('../src/', ''), code]),
);

function resolveImport(from: string, target: string): string | undefined {
  const parts = from.split('/').slice(0, -1);
  for (const step of target.split('/')) {
    if (step === '..') parts.pop();
    else if (step !== '.') parts.push(step);
  }
  const path = parts.join('/');
  return [`${path}.ts`, `${path}/index.ts`].find((p) => sources.has(p));
}

describe('exploded view', () => {
  let movement: NH35Movement;
  let exploded: ExplodedViewManager;
  const settle = (): void => { for (let i = 0; i < 900 && !(i > 0 && exploded.settled); i++) exploded.update(1 / 60); };
  beforeAll(() => {
    movement = NH35Movement.create(new KinematicEngine(), stubLibrary());
    exploded = new ExplodedViewManager(movement, new THREE.Group(), assembly);
  });

  it('moves the parts out and brings every one exactly home', () => {
    exploded.animateTo(1);
    settle();
    const moved = movement.all.filter((p) => p.root.position.distanceTo(p.home) > 0.1).length;
    expect(moved).toBeGreaterThan(100);
    exploded.animateTo(0);
    settle();
    for (const p of movement.all) expect(p.root.position.distanceTo(p.home), p.id).toBe(0);
  });

  it('takes off and refits the assembly stages', () => {
    exploded.setRemovedStages(6);
    settle();
    expect(exploded.isDisplaced('rotor')).toBe(true);
    expect(exploded.isDisplaced('barrelDrum')).toBe(false);
    exploded.setRemovedStages(0);
    settle();
    for (const p of movement.all) expect(p.root.position.distanceTo(p.home), p.id).toBe(0);
  });

  it('refers only to existing parts in every mode', () => {
    for (const [mode, spec] of Object.entries(MODE_SPECS)) {
      for (const id of [...(spec.focus ?? []), ...(spec.ghost ?? []), ...(spec.frame ?? [])]) {
        expect(movement.parts.has(id), `${mode}: ${id}`).toBe(true);
      }
    }
  });
});

describe('texts', () => {
  it('has the same keys and placeholders in both languages', () => {
    const a = itTexts as Record<string, string>;
    const b = en as Record<string, string>;
    expect(Object.keys(b).sort()).toEqual(Object.keys(a).sort());
    const holes = (s: string): string[] => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(a)) {
      expect(a[key].trim(), key).not.toBe('');
      expect(b[key].trim(), key).not.toBe('');
      expect(holes(b[key]), key).toEqual(holes(a[key]));
    }
  });
});

describe('architecture', () => {
  const graph = new Map<string, string[]>();
  for (const [file, code] of sources) {
    // Type-only imports disappear at build time.
    const targets = [...code.matchAll(/^(?:import|export) (?!type\b)[^;]*?from '(\.[^']+)'/gm)].map((m) => resolveImport(file, m[1]));
    graph.set(file, targets.filter((p): p is string => p !== undefined));
  }

  it('has no import cycles', () => {
    const done = new Set<string>();
    const visit = (file: string, path: string[]): void => {
      if (path.includes(file)) throw new Error(`cycle: ${[...path, file].join(' > ')}`);
      if (done.has(file)) return;
      for (const next of graph.get(file) ?? []) visit(next, [...path, file]);
      done.add(file);
    };
    for (const file of graph.keys()) visit(file, []);
  });

  it('keeps the simulation independent from rendering and interface', () => {
    expect(sources.size).toBeGreaterThan(50);
    for (const [file, code] of sources) {
      if (!file.startsWith('simulation/')) continue;
      // The screensaver's address of the NH35A engine only passes on the module of the calibre.
      if (COMPATIBILITY.includes(file)) continue;
      expect(code, file).not.toMatch(/from '(three|\.\.\/(core|movement|ui|interaction|materials|geometry)\/)/);
    }
    for (const [file, code] of sources) {
      if (!/^calibres\/(\w+\/simulation\/|common\/WatchEngine)/.test(file)) continue;
      expect(code, file).not.toMatch(/from '(three|(\.\.\/)+(core|movement|ui|interaction|materials)\/)/);
      // The engines of the ETA calibres use the plane geometry of their levers.
      if (file.startsWith('calibres/nh35a/')) expect(code, file).not.toMatch(/from '(\.\.\/)+geometry\//);
    }
  });

  it('keeps the shared code free of the code and data of single calibres', () => {
    // The 79261 is a modified 7750 and is built on it.
    const BUILT_ON: Readonly<Record<string, string>> = { iwc79261: 'eta7750' };
    const CHOOSERS = ['calibres/registry.ts', 'calibres/catalogue.ts'];
    for (const [file, code] of sources) {
      if (CHOOSERS.includes(file) || COMPATIBILITY.includes(file)) continue;
      // The adapters of the screen saver choose their calibre, and the old addresses are kept for them.
      if (file.startsWith('saver/')) continue;
      const own = /^calibres\/(\w+)\//.exec(file)?.[1];
      for (const [, target] of code.matchAll(/(?:from |import\()'(\.[^']+)'/g)) {
        const path = resolveImport(file, target) ?? '';
        expect(COMPATIBILITY, `${file} imports the old address ${target}`).not.toContain(path);
        const other = /^calibres\/(nh35a|eta\d+)\//.exec(path)?.[1];
        expect(other === undefined || other === own || other === BUILT_ON[own ?? ''], `${file} imports ${target}`).toBe(true);
      }
    }
  });

  it('keeps the addresses that the screensaver imports', () => {
    expect(old.dims).toBe(dims);
    expect(oldBridges.createSpacer).toBe(createSpacer);
    expect(oldKeyless.createStem).toBe(createStem);
    expect(oldMotion.buildMotionWorks).toBe(buildMotionWorks);
    expect(oldMovement.NH35Movement).toBe(NH35Movement);
    expect(oldEngine.KinematicEngine).toBe(KinematicEngine);
    const ctx = new OldContext(new KinematicEngine().graph, stubLibrary());
    buildMotionWorks(ctx);
    expect(ctx.part('dial').meshes.length).toBeGreaterThan(0);
  });
});
