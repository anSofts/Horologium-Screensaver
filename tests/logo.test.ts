import * as THREE from 'three';
import { expect, it } from 'vitest';
import { DIAL_SEAT } from '../src/calibres/eta7750/data/layout';
import { COUNTERS, dial, DIAL, HAND_LEVELS, LOGO_BOX } from '../src/calibres/eta7750/display/dialParts';
import { eta6497 } from '../src/calibres/eta6497';
import { AXES } from '../src/calibres/eta6497/data/layout';
import { COUNTER, dial as unitasDial, HAND_LEVELS as UNITAS_LEVELS } from '../src/calibres/eta6497/display/dialParts';
import { dial as iwcDial, DIAL as IWC, HAND_LEVELS as IWC_LEVELS, SUBS } from '../src/calibres/iwc79261/display/dialParts';
import { DIAL_SEAT as IWC_SEAT } from '../src/calibres/iwc79261/data/layout';
import { nh35a } from '../src/calibres/nh35a';
import { dims } from '../src/calibres/nh35a/data';
import { createDial } from '../src/calibres/nh35a/display/dialParts';
import { raisedLogo } from '../src/geometry/LogoFactory';
import { LOGO_FINISHES, logoFinish, type LogoFinish } from '../src/materials/LogoFinish';

const { components: unitas } = eta6497;
const { components: data } = nh35a;
it('places the same logo at any size on any dial', () => {
  const box = (width: number, foot: number, face: number, x?: number): THREE.Box3 => {
    const g = raisedLogo({ width, foot, face, x });
    g.computeBoundingBox();
    return g.boundingBox!;
  };
  const [large, small] = [box(7.6, 4.1, 2.4), box(3.8, 1, 0, 2)];
  expect(large.max.x - large.min.x).toBeCloseTo(7.6, 1);
  expect(large.min.y).toBeCloseTo(4.1, 1);
  expect(large.max.z).toBeCloseTo(2.53, 6);
  expect(small.getSize(new THREE.Vector3()).x * 2).toBeCloseTo(large.getSize(new THREE.Vector3()).x, 6);
  expect(small.max.z).toBeCloseTo(0.065, 6);
  expect((small.max.x + small.min.x) / 2).toBeCloseTo(2, 1);
});

it('gives the logo a named metal or any colour', () => {
  for (const name of Object.keys(LOGO_FINISHES) as LogoFinish[]) expect(logoFinish(name), name).toBeTruthy();
  expect(logoFinish('blue')).toBe('handBlue');
  expect((logoFinish(0x2e6b4f) as THREE.MeshPhysicalMaterial).color.getHex()).toBe(0x2e6b4f);
});

it('stands on the lower side of the rectangle chosen on the dial of the 7750, clear of hands, counter and indices', () => {
  const { logo } = dial();
  logo.computeBoundingBox();
  const box = logo.boundingBox!;
  const [middle, size] = [box.getCenter(new THREE.Vector3()), box.getSize(new THREE.Vector3())];
  expect(Math.abs(middle.x - LOGO_BOX.x)).toBeLessThan(0.01);
  expect(Math.abs(middle.y - LOGO_BOX.y)).toBeLessThan(0.01);
  expect(Math.abs(box.min.y - (LOGO_BOX.y - LOGO_BOX.height / 2))).toBeLessThan(0.01);
  expect(size.x).toBeGreaterThan(LOGO_BOX.width);
  const p = logo.getAttribute('position');
  let [z, hub, counter, index] = [-Infinity, Infinity, Infinity, Infinity];
  for (let i = 0; i < p.count; i++) {
    const [x, y] = [p.getX(i), p.getY(i)];
    z = Math.max(z, p.getZ(i));
    hub = Math.min(hub, Math.hypot(x, y));
    counter = Math.min(counter, Math.hypot(x - COUNTERS.minutes[0], y - COUNTERS.minutes[1]));
    // Indices of 1 and 2: the inner end is 9.6 mm from the axis, the width is 0.84 mm.
    for (const a of [Math.PI / 6, Math.PI / 3]) {
      const [along, across] = [x * Math.cos(a) + y * Math.sin(a), -x * Math.sin(a) + y * Math.cos(a)];
      index = Math.min(index, Math.hypot(Math.max(0, 9.6 - along), Math.max(0, Math.abs(across) - 0.42)));
    }
    expect(y).toBeGreaterThan(DIAL.window.half + 0.3);
  }
  expect(z).toBeLessThan(DIAL_SEAT - HAND_LEVELS.hour - 0.3);
  expect(hub).toBeGreaterThan(2);
  expect(counter).toBeGreaterThan(DIAL.counterRadius + 0.13 + 0.3);
  expect(index).toBeGreaterThan(0.3);
});

it('stands between the hands and the triangle of the NH35A, under the hour hand', () => {
  const { logo } = createDial();
  logo.computeBoundingBox();
  const { min, max } = logo.boundingBox!;
  const hour = data.find((c) => c.id === 'hourHand')!;
  expect((min.x + max.x) / 2).toBeCloseTo(0, 1);
  expect(max.y).toBeLessThan(dims.dial.triangle.inner - 0.5);
  expect(min.y).toBeGreaterThan(2);
  expect(max.z).toBeLessThan(hour.position[2] - 0.2);
  for (const id of ['hourHand', 'minuteHand', 'secondHand']) expect(data.find((c) => c.id === id)!.material).toBe('hand');
});

it('stands under the 12 of the 6497-1, clear of hub, numeral and counter, below the hour hand and in the gold of the hands', () => {
  const { logo } = unitasDial();
  logo.computeBoundingBox();
  const { min, max } = logo.boundingBox!;
  expect((min.x + max.x) / 2).toBeCloseTo(0, 1);
  expect(min.y).toBeGreaterThan(4);
  // The numeral is 3.05 mm high and stands 14.85 mm from the axis.
  expect(max.y).toBeLessThan(14.85 - 3.05 / 2 - 1);
  expect(Math.hypot(min.x - AXES.seconds[0], min.y - AXES.seconds[1])).toBeGreaterThan(COUNTER.radius + 1);
  expect(max.z).toBeLessThan(DIAL_SEAT - UNITAS_LEVELS.hour - 0.2);
  for (const id of ['hourHand', 'minuteHand', 'secondHand']) expect(unitas.find((c) => c.id === id)!.material).toBe(logoFinish('brownGold'));
});

it('stands on the 79261 exactly half way between the moon opening and the centre, clear of marks, rings and hands', () => {
  const { logo, print } = iwcDial();
  logo.computeBoundingBox();
  const box = logo.boundingBox!;
  expect((box.min.y + box.max.y) / 2).toBeCloseTo((SUBS.moon[1] + 0) / 2, 2);
  expect(Math.abs((box.min.x + box.max.x) / 2)).toBeLessThan(0.05);
  // Over the hub of the hour hand and under the opening.
  expect(box.min.y).toBeGreaterThan(1.4 + 0.5);
  expect(box.max.y).toBeLessThan(SUBS.moon[1] - 1);
  expect(box.max.z).toBeLessThan(IWC_SEAT - IWC_LEVELS.hour - 0.3);
  const p = logo.getAttribute('position');
  const points = Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i)] as const);
  for (const c of [SUBS.day, SUBS.date]) expect(points.reduce((d, [x, y]) => Math.min(d, Math.hypot(x - c[0], y - c[1])), Infinity)).toBeGreaterThan(IWC.sub + 0.3);
  // No mark of the minute counter touches it; only the three behind the symbol are missing.
  const q = print.getAttribute('position');
  const marks = new Set<number>();
  let gap = Infinity;
  for (let i = 0; i < q.count; i++) {
    const [x, y] = [q.getX(i), q.getY(i)];
    const r = Math.hypot(x - SUBS.moon[0], y - SUBS.moon[1]);
    if (r < 3.8 || r > 4.3) continue;
    marks.add(((Math.round((Math.atan2(x, y - SUBS.moon[1]) / (2 * Math.PI)) * 30) % 30) + 30) % 30);
    for (const [a, b] of points) gap = Math.min(gap, Math.hypot(a - x, b - y));
  }
  expect(gap).toBeGreaterThan(0.1);
  expect(Array.from({ length: 30 }, (_, i) => i).filter((i) => !marks.has(i))).toEqual([14, 15, 16]);
});
