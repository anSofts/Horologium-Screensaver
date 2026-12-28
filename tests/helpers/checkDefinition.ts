import { expect } from 'vitest';
import type { CalibreDefinition } from '../../src/calibres/types';
import type { LocalizedText } from '../../src/data/types';
import en from '../../src/i18n/en';
import { stubLibrary } from './stubLibrary';

const BASE_VIEWS = ['dial', 'caseback', 'side', 'iso', 'reset'];

/** Structural checks shared by every calibre: references, texts, engine and built movement agree with each other. */
export function checkDefinition(def: CalibreDefinition): void {
  const parts = new Set(def.components.map((c) => c.id));
  const sources = new Set(def.sources.map((s) => s.id));
  const modes = new Set(def.modes.map((m) => m.id));
  const views = new Set([...BASE_VIEWS, ...(def.views ?? []).map((v) => v.id)]);
  const keys = en as Record<string, string>;
  const unique = (ids: readonly string[], what: string): void => expect(new Set(ids).size, `${what}: duplicated id`).toBe(ids.length);
  const known = (ids: readonly string[] | undefined | null, where: string): void => {
    for (const id of ids ?? []) expect(parts.has(id), `${where}: unknown part ${id}`).toBe(true);
  };
  const cited = (ids: readonly string[], where: string): void => {
    for (const id of ids) expect(sources.has(id), `${where}: unknown source ${id}`).toBe(true);
  };
  const text = (x: LocalizedText | undefined, where: string): void => {
    expect(x?.en.trim(), `${where}: English text`).toBeTruthy();
    expect(x?.it.trim(), `${where}: Italian text`).toBeTruthy();
  };
  unique(def.components.map((c) => c.id), 'components');
  unique(def.sources.map((s) => s.id), 'sources');
  unique(def.modes.map((m) => m.id), 'modes');
  unique(def.lessons.map((l) => l.id), 'lessons');

  text(def.meta.kind, 'kind');
  expect(def.meta.specs.length).toBeGreaterThan(0);
  for (const s of def.meta.specs) {
    text(s.label, 'spec label');
    text(s.value, 'spec value');
    cited(s.sources, `spec ${s.label.en}`);
  }
  for (const c of def.components) {
    text(c.name, c.id);
    text(c.function, `${c.id} function`);
    known(c.connected, `${c.id} connected`);
    cited(c.sources, c.id);
    expect(keys[`subsystem.${c.subsystem}`], `${c.id}: subsystem ${c.subsystem} has no name`).toBeDefined();
    expect(keys[`material.${c.material}`], `${c.id}: material ${c.material} has no name`).toBeDefined();
    for (const d of Object.keys(c.dimensions)) expect(keys[`dim.${d}`], `${c.id}: dimension ${d} has no name`).toBeDefined();
  }

  expect(def.modes[0].id, 'the first mode is the initial one').toBe('complete');
  for (const m of def.modes) {
    text(m.label, m.id);
    text(m.hint, `${m.id} hint`);
    if (m.body) text(m.body, `${m.id} body`);
    for (const key of ['focus', 'ghost', 'frame', 'arrows'] as const) known(m.spec[key], `mode ${m.id} ${key}`);
    expect(views.has(m.spec.view), `mode ${m.id}: unknown view ${m.spec.view}`).toBe(true);
  }
  expect(modes.has('assembly')).toBe(def.capabilities.assembly);
  expect(def.assembly.length > 0).toBe(def.capabilities.assembly);
  for (const s of def.assembly) {
    text(s.title, s.id);
    text(s.note, `${s.id} note`);
  }

  for (const l of def.lessons) {
    text(l.title, l.id);
    text(l.text, `${l.id} text`);
    if (l.approximations) text(l.approximations, `${l.id} approximations`);
    expect(modes.has(l.mode), `lesson ${l.id}: unknown mode ${l.mode}`).toBe(true);
    if (l.view) expect(views.has(l.view), `lesson ${l.id}: unknown view ${l.view}`).toBe(true);
    known(l.parts, `lesson ${l.id}`);
    if (l.select) known([l.select], `lesson ${l.id}`);
    cited(l.sources, `lesson ${l.id}`);
    if (l.pushes?.length) {
      expect(def.capabilities.chronograph, `lesson ${l.id}: pushes without a chronograph`).toBe(true);
      const last = Math.max(...l.pushes.map((p) => p.at));
      expect(l.loop ?? Infinity, `lesson ${l.id}: loop shorter than its pushes`).toBeGreaterThan(last);
    }
  }
  for (const [name, ids] of Object.entries(def.partOptions)) {
    expect(ids.length, `option ${name}`).toBeGreaterThan(0);
    known(ids, `option ${name}`);
  }
  def.energyFlow.forEach((ids, i) => known(ids, `energy flow, step ${i}`));
  for (const pair of def.drives) known(pair, 'drives');
  for (const v of def.views ?? []) text(v.label, `view ${v.id}`);
  for (const [id, name] of Object.entries(def.gearNames ?? {})) text(name, `gear ${id}`);
  for (const [key, own] of Object.entries(def.texts ?? {})) {
    expect(keys[key], `text ${key} replaces nothing`).toBeDefined();
    text(own, key);
  }
  // Where something can be corrected, the notices would show their placeholders without it.
  if (def.behaviour.noCorrection) {
    expect(def.quickSet?.from).toMatch(/^\d\d:\d\d$/);
    expect(def.quickSet?.to).toMatch(/^\d\d:\d\d$/);
  } else expect(def.quickSet).toBeUndefined();
  expect(def.envelope.radius).toBeGreaterThan(0);
  expect(def.envelope.dialSeatZ).toBeGreaterThan(def.envelope.casebackZ);

  const engine = def.createEngine();
  expect(engine.chronograph !== undefined, 'chronograph of the engine').toBe(def.capabilities.chronograph);
  expect(engine.weekday !== undefined, 'weekday of the engine').toBe(def.capabilities.dayDisplay);
  const gears = new Set(engine.graph.gears.keys());
  for (const id of Object.keys(def.gearNames ?? {})) expect(gears.has(id), `unknown gear ${id}`).toBe(true);
  if (def.capabilities.chronograph) known(['pusherStart', 'pusherReset'], 'pushers');

  const builder = def.build(engine, stubLibrary());
  let r = builder.next();
  while (!r.done) {
    expect(r.value).toBeGreaterThanOrEqual(0);
    expect(r.value).toBeLessThanOrEqual(1);
    r = builder.next();
  }
  const movement = r.value;
  expect([...movement.parts.keys()].sort(), 'one built part for each component').toEqual([...parts].sort());
  engine.update(1 / 60);
  movement.update(engine.state);
  for (const c of def.components) if (c.arbor) expect(engine.state.angles[c.arbor], `${c.id}: no angle for arbor ${c.arbor}`).toBeTypeOf('number');
}
