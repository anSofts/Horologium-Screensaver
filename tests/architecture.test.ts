import { expect, it } from 'vitest';

/** Which module may know which: the borders between dial, movement, shared code and single calibres. */
const code = import.meta.glob('../src/**/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const files = new Map(Object.entries(code).map(([path, text]) => [path.replace('../src/', ''), text]));

function resolve(from: string, target: string): string {
  const parts = from.split('/').slice(0, -1);
  for (const step of target.split('/')) {
    if (step === '..') parts.pop();
    else if (step !== '.') parts.push(step);
  }
  const path = parts.join('/');
  return [`${path}.ts`, `${path}/index.ts`, path].find((p) => files.has(p)) ?? path;
}
/** Relative imports, those of types too: a type is knowledge as well. */
const imports = (file: string): string[] => [...files.get(file)!.matchAll(/(?:from |import |import\()'(\.[^']*)'/g)].map((m) => resolve(file, m[1]));
const own = (file: string): string | undefined => /^calibres\/((?!common\/)\w+)\//.exec(file)?.[1];
const each = (pattern: RegExp): string[] => {
  const found = [...files.keys()].filter((f) => pattern.test(f));
  expect(found.length, String(pattern)).toBeGreaterThan(0);
  return found;
};

it('a display knows the movement only through its mount', () => {
  for (const file of each(/^calibres\/\w+\/display\//)) {
    const calibre = own(file);
    for (const target of imports(file)) {
      const allowed = new RegExp(`^(calibres/${calibre}/(display/|data/(mount|demo)\\.ts$|geometry/kit\\.ts$)|calibres/common/(display|register|kit)\\.ts$|(data|geometry|materials)/)`);
      expect(target, `${file} imports ${target}`).toMatch(allowed);
    }
  }
});

it('only the assembly of a calibre knows its displays', () => {
  const assembly = /^calibres\/\w+\/(index\.ts|movement\/\w+Movement\.ts|display\/.*)$/;
  // Address and function that the screensaver uses to show dial and hands of the NH35A alone.
  const screensaver = ['calibres/nh35a/movement/MotionWorks.ts', 'movement/BuildContext.ts'];
  for (const file of files.keys()) {
    if (assembly.test(file) || screensaver.includes(file)) continue;
    for (const target of imports(file)) expect(target, `${file} imports ${target}`).not.toMatch(/^calibres\/(?!common\/)\w+\/display\//);
  }
});

it('a mount does not depend on builders, engines or displays', () => {
  for (const file of each(/^calibres\/\w+\/data\/mount\.ts$/)) for (const target of imports(file)) expect(target, `${file} imports ${target}`).not.toMatch(/\/(movement|simulation|display)\//);
});

/** Calibres built on another one: they reuse its movement, which does not know them. The 79261 is a modified 7750. */
const BUILT_ON: Readonly<Record<string, string>> = { iwc79261: 'eta7750' };
it('a calibre does not know the others, and shared modules know none', () => {
  // Addresses kept for the screensaver, and the two lists of calibres.
  const free = new Set(['data/index.ts', 'geometry/BridgeFactory.ts', 'geometry/KeylessFactory.ts', 'movement/BuildContext.ts', 'movement/MotionWorks.ts', 'movement/NH35Movement.ts', 'simulation/KinematicEngine.ts', 'calibres/registry.ts', 'calibres/catalogue.ts']);
  for (const file of files.keys()) {
    // In its own repository the screensaver has one adapter for each calibre, chosen by name.
    if (free.has(file) || file.startsWith('saver/')) continue;
    const allowed = [undefined, own(file), BUILT_ON[own(file) ?? '']];
    for (const target of imports(file)) expect(allowed, `${file} imports ${target}`).toContain(own(target));
  }
});

// `types.ts`, `core/contracts.ts` and `state/AppApi.ts` name each other's types since version 2.0: that circle is outside the calibres.
it('no modules of the calibres import each other in a circle, counting types', () => {
  const done = new Set<string>();
  const visit = (file: string, path: readonly string[]): void => {
    if (path.includes(file)) throw new Error(`circle: ${[...path.slice(path.indexOf(file)), file].join(' > ')}`);
    if (done.has(file) || !file.startsWith('calibres/') || !files.has(file)) return;
    for (const next of imports(file)) visit(next, [...path, file]);
    done.add(file);
  };
  for (const file of each(/^calibres\//)) visit(file, []);
});

it('the modules shared by calibres stand on their own: none knows a calibre, and the shared engine knows none of them', () => {
  const module = /^calibres\/common\/(tourbillon|perpetual|fusee|gmt|coaxial)\//;
  for (const file of files.keys()) {
    if (module.test(file)) for (const target of imports(file)) expect(own(target), `${file} imports ${target}`).toBeUndefined();
    if (file.startsWith('simulation/')) for (const target of imports(file)) expect(target, `${file} imports ${target}`).not.toMatch(module);
  }
});
