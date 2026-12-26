import { mkdirSync, writeFileSync } from 'node:fs';

type Text = readonly [en: string, it: string];
export type Outcome = 'PASS' | 'FAIL' | 'NOT TESTED';

/** One quantitative check. The tolerance and its reason are written with the check, before anything is measured. */
export interface CheckSpec {
  id: string;
  calibre: string;
  component: Text;
  /** Initial conditions and method. */
  method: Text;
  unit: string;
  /** Expected value; the measured one must lie within `tolerance` of it, or beyond it when a side is given. */
  expected: number;
  tolerance: number;
  /** 'min' = at least expected - tolerance, 'max' = at most expected + tolerance. */
  side?: 'min' | 'max';
  why: Text;
  /** What the result does not prove. */
  limit?: Text;
}
export interface CheckResult extends CheckSpec {
  measured: number | null;
  outcome: Outcome;
}
export interface Table {
  id: string;
  title: Text;
  head: readonly Text[];
  rows: readonly (readonly (string | number)[])[];
}

export const results: CheckResult[] = [];
export const tables: Table[] = [];

export function record(spec: CheckSpec, measured: number): CheckResult {
  if (results.some((r) => r.id === spec.id)) throw new Error(`Duplicated check ${spec.id}`);
  const d = measured - spec.expected;
  const ok = Number.isFinite(measured) && (spec.side === 'min' ? d >= -spec.tolerance : spec.side === 'max' ? d <= spec.tolerance : Math.abs(d) <= spec.tolerance);
  const r: CheckResult = { ...spec, measured, outcome: ok ? 'PASS' : 'FAIL' };
  results.push(r);
  return r;
}
/** A check that this suite cannot run is declared, never passed. */
export function notTested(spec: CheckSpec): void {
  results.push({ ...spec, measured: null, outcome: 'NOT TESTED' });
}

const show = (v: number | null): string => (v === null ? '–' : v === 0 ? '0' : Math.abs(v) >= 1e6 || Math.abs(v) < 1e-4 ? v.toExponential(2) : String(Number(v.toPrecision(8))));
const cell = (s: string | number): string => String(typeof s === 'number' ? show(s) : s).replace(/\|/g, '\\|');
const line = (cells: readonly (string | number)[]): string => `| ${cells.map(cell).join(' | ')} |`;

function markdown(k: 0 | 1): string {
  const t = (en: string, it: string): string => (k ? it : en);
  const count = (o: Outcome): number => results.filter((r) => r.outcome === o).length;
  const link = k ? '[English](../../../calibres/eta-2824-2/validation-report.md) | **Italiano**' : '**English** | [Italiano](../../it/calibres/eta-2824-2/validation-report.md)';
  const out = [
    `# ${t('Mechanical validation report', 'Report di validazione meccanica')}`, '', link, '',
    t('Written by `npm run validate`; do not edit it by hand. The checks are in `tests/validation/` and also run with `npm test`.', 'Scritto da `npm run validate`; non va modificato a mano. I controlli sono in `tests/validation/` ed entrano anche in `npm test`.'), '',
    t('Every check compares a number with an expected value. Tolerances and their reasons are part of the check. They were set before measuring, except in four checks that were wrong themselves and were reformulated after the first run: GEO-01 read radians as turns, SPR-04 assumed that only the collet moves, REG-03 multiplied the step of the hands by 24, and ESC-2 took the draw of the lever for a movement during the lock, now measured apart by ESC-8. The model did not change for them. The results prove that geometry and kinematics agree with the model described in the documentation; they are not a physical test of a real movement.', 'Ogni controllo confronta un numero con un valore atteso. Tolleranze e motivi fanno parte del controllo. Sono stati fissati prima della misura, salvo in quattro controlli sbagliati in sé e riformulati dopo la prima esecuzione: GEO-01 leggeva radianti come giri, SPR-04 supponeva che si muovesse solo la virola, REG-03 moltiplicava per 24 il passo delle lancette, ed ESC-2 scambiava il tiraggio dell’ancora per un moto durante l’arresto, ora misurato a parte da ESC-8. Il modello non è cambiato per questi. I risultati provano che geometria e cinematica concordano con il modello descritto nella documentazione; non sono una prova fisica su un movimento reale.'), '',
    `**PASS ${count('PASS')} · FAIL ${count('FAIL')} · NOT TESTED ${count('NOT TESTED')}**`, '',
  ];
  for (const g of [...new Set(results.map((r) => r.id.split('-')[0]))]) {
    out.push(`## ${g}`, '', line([t('Id', 'Codice'), t('Calibre', 'Calibro'), t('Component', 'Componente'), t('Conditions and method', 'Condizioni e metodo'), t('Expected', 'Atteso'), t('Measured', 'Misurato'), t('Tolerance', 'Tolleranza'), t('Unit', 'Unità'), t('Result', 'Esito'), t('Reason of the tolerance', 'Motivo della tolleranza'), t('Limits', 'Limiti')]), line(Array.from({ length: 11 }, () => '---')));
    for (const r of results.filter((v) => v.id.startsWith(`${g}-`))) {
      out.push(line([r.id, r.calibre, r.component[k], r.method[k], `${r.side === 'min' ? '≥ ' : r.side === 'max' ? '≤ ' : ''}${show(r.expected)}`, show(r.measured), show(r.tolerance), r.unit, r.outcome, r.why[k], r.limit?.[k] ?? '–']));
    }
    out.push('');
  }
  for (const x of tables) out.push(`## ${x.title[k]}`, '', line(x.head.map((h) => h[k])), line(x.head.map(() => '---')), ...x.rows.map(line), '');
  return `${out.join('\n').trimEnd()}\n`;
}

/** Writes the report when `npm run validate` asks for it. */
export function report(): void {
  if (!process.env.VALIDATION_REPORT) return;
  for (const [dir, k] of [['docs/calibres/eta-2824-2', 0], ['docs/it/calibres/eta-2824-2', 1]] as const) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/validation-report.md`, markdown(k));
  }
  writeFileSync('docs/calibres/eta-2824-2/validation-report.json', `${JSON.stringify({ results, tables }, null, 1)}\n`);
}
