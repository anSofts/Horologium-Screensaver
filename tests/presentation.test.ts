import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { CALIBRES, urlForCalibre } from '../src/calibres/registry';
import type { CalibreDefinition, CalibreMovement } from '../src/calibres/types';
import { CameraManager, freeArea } from '../src/core/CameraManager';
import { ExplodedViewManager } from '../src/interaction/ExplodedViewManager';
import { VisibilityManager } from '../src/interaction/VisibilityManager';
import { DEFAULT_PRESENTATION, initialState, presentEngine, resolveView, rotorAfterMode, viewOfMode } from '../src/state/presentation';
import { stubLibrary } from './helpers/stubLibrary';

/** As little of a canvas as the orbit controls ask for. */
function canvas(): HTMLElement {
  const target = { style: {}, addEventListener: () => undefined, removeEventListener: () => undefined, clientWidth: 1000, clientHeight: 800 };
  return { ...target, getRootNode: () => target, ownerDocument: target } as unknown as HTMLElement;
}

function build(def: CalibreDefinition): CalibreMovement {
  const it = def.build(def.createEngine(), stubLibrary());
  for (;;) {
    const r = it.next();
    if (r.done) return r.value;
  }
}

const towards = (c: CameraManager): THREE.Vector3 => c.camera.position.clone().sub(c.target).normalize();

describe.each(CALIBRES.map((c) => [c.meta.id, c] as const))('default presentation of %s', (_, entry) => {
  it('opens assembled, running, with dial and hands, whatever was shown before', async () => {
    const def = await entry.load();
    const s = initialState('high', def);
    expect(s).toMatchObject({ calibre: def.meta.id, mode: 'complete', explode: 0, dial: true, hands: true, crown: true, playing: true, systemTime: true, speed: 1, rotorMode: 'inertial', selected: null, isolated: false });
    expect(def.modes.some((m) => m.id === s.mode)).toBe(true);
    const movement = build(def);
    const v = new VisibilityManager(movement, s, def.drives);
    const complete = def.modes.find((m) => m.id === s.mode);
    if (complete) v.setMode(complete.spec);
    v.apply();
    for (const p of movement.all) expect(p.root.visible, p.id).toBe(true);
    const exploded = new ExplodedViewManager(movement, new THREE.Group(), def.assembly);
    exploded.set(s.explode);
    exploded.update(1);
    for (const p of movement.all) expect(p.root.position.distanceTo(p.home), p.id).toBeLessThan(1e-9);
  });

  it('starts with the rotor at rest, which winds nothing', async () => {
    const def = await entry.load();
    const s = initialState('high', def);
    const [e, still] = [def.createEngine(), def.createEngine()];
    // As after a switch back: the engine has been used in every way that touches the rotor.
    e.rotor.mode = 'demo';
    for (let i = 0; i < 100; i++) e.update(1 / 60);
    e.rotor.drag(2);
    presentEngine(e, s);
    presentEngine(still, s);
    still.rotor.mode = 'off';
    expect(e.rotor.mode).toBe('inertial');
    expect(e.state.running).toBe(true);
    const [angle, energy] = [e.rotor.angle, e.energy.energy];
    expect(Math.sin(e.rotor.gravityDirection - angle)).toBeCloseTo(0, 12);
    expect(e.state.angles.rotor).toBe(angle);
    for (let i = 0; i < 300; i++) {
      e.update(1 / 60);
      still.update(1 / 60);
    }
    expect(e.rotor.angle).toBe(angle);
    expect(e.energy.energy).toBeLessThan(energy);
    // The same consumption as with the rotor switched off.
    expect(e.energy.energy).toBe(still.energy.energy);
  });

  it('answers to a new direction of gravity', async () => {
    const def = await entry.load();
    const e = def.createEngine();
    presentEngine(e, initialState('high', def));
    e.rotor.gravityDirection = 0;
    for (let i = 0; i < 1200; i++) e.update(1 / 60);
    expect(Math.cos(e.rotor.angle)).toBeCloseTo(1, 3);
  });

  it('looks straight at the dial, 12 o’clock up, at every screen shape', async () => {
    const def = await entry.load();
    const c = new CameraManager(canvas());
    c.setPresets(def.envelope, def.views ?? []);
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      c.setSize(w, h);
      c.setView('reset', false);
      expect(towards(c).distanceTo(new THREE.Vector3(0, 0, 1))).toBeLessThan(1e-6);
      expect(new THREE.Vector3(0, 1, 0).applyQuaternion(c.camera.quaternion).y).toBeCloseTo(1, 6);
    }
    c.setView('iso', false);
    expect(towards(c).z).toBeLessThan(-0.5);
  });

  it('keeps what the user changes', async () => {
    const def = await entry.load();
    const s = initialState('high', def);
    const v = new VisibilityManager(build(def), s, def.drives);
    v.set(def.partOptions.dial, 'hidden');
    for (const m of def.modes) v.setMode(m.spec);
    for (const id of def.partOptions.dial) expect(v.of(id)).toBe('hidden');

    const c = new CameraManager(canvas());
    c.setPresets(def.envelope, def.views ?? []);
    c.setView('reset', false);
    c.controls.dispatchEvent({ type: 'start' });
    c.camera.position.set(30, 20, -40);
    const chosen = towards(c);
    c.setSize(900, 700);
    c.setCovered([{ left: 0, top: 0.6, right: 1, bottom: 1 }]);
    for (let i = 0; i < 60; i++) c.update(1 / 60);
    expect(towards(c).distanceTo(chosen)).toBeLessThan(1e-6);
  });
});

describe('modes and default presentation', () => {
  it('brings the complete watch back to the initial view and leaves the other views alone', () => {
    expect(resolveView('reset')).toBe('dial');
    expect(resolveView('iso')).toBe('iso');
    expect(viewOfMode('complete', 'iso')).toBe('reset');
    expect(viewOfMode('xray', 'iso')).toBe('iso');
  });
  it('returns to the inertial rotor only after the automatic winding', () => {
    expect(rotorAfterMode('complete', 'automatic', 'off')).toBe('demo');
    expect(rotorAfterMode('automatic', 'complete', 'demo')).toBe(DEFAULT_PRESENTATION.rotorMode);
    for (const chosen of ['off', 'manual', 'demo', 'inertial'] as const) expect(rotorAfterMode('gearTrain', 'complete', chosen)).toBe(chosen);
  });
});

describe('framing beside the panels', () => {
  it('uses the larger area that a card leaves free', () => {
    expect(freeArea([], 1.5)).toEqual({ x: 0.5, y: 0.5, w: 1, h: 1 });
    const above = freeArea([{ left: 0, top: 0.6, right: 1, bottom: 1 }], 0.5);
    expect(above.h).toBeCloseTo(0.6);
    expect(above.y).toBeCloseTo(0.3);
    const beside = freeArea([{ left: 0, top: 0, right: 0.4, bottom: 1 }], 1.5);
    expect(beside.w).toBeCloseTo(0.6);
    expect(beside.x).toBeCloseTo(0.7);
  });
  it('shifts the picture without changing its proportions', () => {
    const c = new CameraManager(canvas());
    c.setSize(800, 600);
    c.setView('reset', false);
    c.setCovered([{ left: 0, top: 0.7, right: 1, bottom: 1 }]);
    for (let i = 0; i < 200; i++) c.update(1 / 30);
    const m = c.camera.projectionMatrix.elements;
    expect(m[5] / m[0]).toBeCloseTo(800 / 600, 9);
    const centre = c.target.clone().project(c.camera);
    expect(centre.y).toBeCloseTo(0.3, 3);
    c.setSize(500, 900);
    const n = c.camera.projectionMatrix.elements;
    expect(n[5] / n[0]).toBeCloseTo(500 / 900, 9);
  });
});

it('leaves an address without the calibre parameter as it is', () => {
  expect(urlForCalibre('https://example.org/?debug', 'nh35a')).toBe('https://example.org/?debug');
  expect(urlForCalibre('https://example.org/?calibre=zzz', 'nh35a')).toBe('https://example.org/');
});
