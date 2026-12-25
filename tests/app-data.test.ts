/// <reference types="vite/client" />
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import en from '../src/i18n/en';
import itTexts from '../src/i18n/it';
import { MODE_SPECS } from '../src/data/kinematic-paths';
import { ExplodedViewManager } from '../src/interaction/ExplodedViewManager';
import { NH35Movement } from '../src/movement/NH35Movement';
import { KinematicEngine } from '../src/simulation/KinematicEngine';
import { stubLibrary } from './helpers/stubLibrary';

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
    exploded = new ExplodedViewManager(movement, new THREE.Group());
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
      expect(code, file).not.toMatch(/from '(three|\.\.\/(core|movement|ui|interaction|materials|geometry)\/)/);
    }
  });
});
