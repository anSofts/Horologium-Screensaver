import { readFileSync, writeFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { CalibreId } from '../../src/calibres/types';
import { record, type Fingerprint, type Shape, type Table } from './record';

/**
 * Proves that a refactoring changes nothing: geometry, poses and state of these calibres are compared with a
 * reference taken before it. Write the reference again (npm run fingerprint:update) only for a wanted change.
 */
const CALIBRES: readonly CalibreId[] = ['nh35a', 'eta7750', 'eta2824', 'eta6497', 'miyota9075', 'breguet569', 'iwc79261', 'omega8800'];
const FILE = 'tests/regression/reference.json';
/** Largest accepted difference of a number of the state. */
const TOLERANCE = 1e-9;
/** The same for the projection of the matrices of a part (mm and cosines) and for the mean coordinate of a part that deforms. */
const POSE_TOLERANCE = 1e-6;
const SHAPE_TOLERANCE = 1e-9;
const UPDATE = process.env.UPDATE_FINGERPRINT === '1';

interface Reference {
  /** Version that wrote the file: another one may round sines differently in the last digit. */
  node: string;
  calibres: Record<string, Fingerprint>;
}

const list = (names: readonly string[], most = 12): string => names.slice(0, most).join(', ') + (names.length > most ? ` and ${names.length - most} more` : '');

function compareNames(what: string, was: readonly string[], is: readonly string[]): string[] {
  const missing = was.filter((n) => !is.includes(n));
  const added = is.filter((n) => !was.includes(n));
  return [...(missing.length ? [`${what} missing: ${list(missing)}`] : []), ...(added.length ? [`${what} not in the reference: ${list(added)}`] : [])];
}

/** One line for each moment that differs, in order of time, with the keys sorted by difference. */
function compareTable(what: string, was: Table, is: Table): string[] {
  const out = [...compareNames(`${what}: keys`, was.keys, is.keys), ...compareNames(`${what}: moments`, Object.keys(was.rows), Object.keys(is.rows))];
  let worst = { size: 0, text: '' };
  for (const [moment, row] of Object.entries(was.rows)) {
    const now = is.rows[moment];
    if (!now) continue;
    const found: { size: number; text: string }[] = [];
    was.keys.forEach((key, i) => {
      const j = is.keys.indexOf(key);
      if (j < 0) return;
      const a = row[i];
      const b = now[j];
      const size = typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) : a === b ? 0 : NaN;
      if (!(size <= TOLERANCE)) found.push({ size, text: `${key} ${a} -> ${b}` });
    });
    if (found.length === 0) continue;
    // Texts and missing numbers first, then the largest numbers.
    found.sort((x, y) => (Number.isNaN(y.size) ? 1 : 0) - (Number.isNaN(x.size) ? 1 : 0) || y.size - x.size || 0);
    for (const f of found) if (f.size > worst.size) worst = { size: f.size, text: `${f.text} at "${moment}"` };
    out.push(`${what} at "${moment}": ${list(found.map((f) => f.text), 5)}`);
  }
  if (worst.size > 0) out.unshift(`${what}: largest difference ${worst.size} in ${worst.text}`);
  return out;
}

const sameShape = (a: Shape, b: Shape): boolean =>
  typeof a === 'string' || typeof b === 'string' ? a === b : a.length === b.length && a.every((v, i) => (typeof v === 'number' ? Math.abs(v - Number(b[i])) <= SHAPE_TOLERANCE : v === b[i]));

function compareShapes(was: Fingerprint, is: Fingerprint): string[] {
  const out = [...compareNames('parts', was.parts, is.parts), ...compareNames('shape: moments', Object.keys(was.shape), Object.keys(is.shape))];
  const at = (print: Fingerprint, moment: string, part: string): Shape => print.shape[moment][part] ?? print.shape.start[part];
  for (const moment of Object.keys(was.shape)) {
    if (!is.shape[moment]) continue;
    const parts = was.parts.filter((part) => is.parts.includes(part) && !sameShape(at(was, moment, part), at(is, moment, part)));
    if (parts.length) out.push(`shape at "${moment}": ${list(parts)}`);
  }
  return out;
}

function comparePoses(was: Fingerprint, is: Fingerprint): string[] {
  const out = compareNames('pose: moments', Object.keys(was.pose), Object.keys(is.pose));
  const at = (print: Fingerprint, moment: string, part: string): number => {
    const i = print.parts.indexOf(part);
    return print.pose[moment][i] ?? print.pose.start[i] ?? NaN;
  };
  for (const moment of Object.keys(was.pose)) {
    if (!is.pose[moment]) continue;
    const moved = was.parts.filter((part) => is.parts.includes(part) && !(Math.abs(at(was, moment, part) - at(is, moment, part)) <= POSE_TOLERANCE));
    if (moved.length) out.push(`pose at "${moment}": ${list(moved)}`);
  }
  return out;
}

/** Fails with the calibre and the first differences; the rest is only counted. */
function check(id: CalibreId, node: string, differences: readonly string[]): void {
  if (differences.length === 0) return;
  const most = 15;
  const hint = node === process.version ? '' : `\n(reference written with Node ${node}, this is ${process.version})`;
  const more = differences.length > most ? `\n... and ${differences.length - most} more lines` : '';
  expect.fail(`${id} differs from the reference\n${differences.slice(0, most).join('\n')}${more}${hint}\n`);
}

if (UPDATE) {
  it('writes the reference', async () => {
    const reference: Reference = { node: process.version, calibres: {} };
    for (const id of CALIBRES) reference.calibres[id] = await record(id);
    // One line for each calibre and field: small, and a change shows where it is.
    const calibres = Object.entries(reference.calibres).map(([id, print]) => `${JSON.stringify(id)}:{\n${Object.entries(print).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}}`);
    writeFileSync(FILE, `{"node":${JSON.stringify(reference.node)},"calibres":{\n${calibres.join(',\n')}}}\n`);
  }, 60000);
} else {
  describe.each(CALIBRES)('fingerprint of %s', (id) => {
    let was: Fingerprint;
    let is: Fingerprint;
    let node: string;
    beforeAll(async () => {
      const reference = JSON.parse(readFileSync(FILE, 'utf8')) as Reference;
      node = reference.node;
      was = reference.calibres[id];
      is = await record(id);
    }, 60000);

    it('has the same parts with the same shape', () => check(id, node, compareShapes(was, is)));
    it('poses every part in the same place', () => check(id, node, comparePoses(was, is)));
    it('goes through the same states', () => check(id, node, [...compareTable('state', was.state, is.state), ...compareTable('mean over the frames', was.mean, is.mean)]));
    it('gives the same turns per hour', () => check(id, node, compareTable('turnsPerHour', was.rates, is.rates)));
  });
}
