import { expect, it } from 'vitest';
import { EventTrain, type EventSource } from '../src/simulation/events';

const every = (period: number, name: string, log: string[]): EventSource => ({ next: (at) => (Math.floor(at / period) + 1) * period, pass: (at) => { log.push(`${name}${at}`); } });

it('passes the events of several sources in their order, the same in one step or in many', () => {
  const [one, many]: [string[], string[]] = [[], []];
  const a = new EventTrain([every(3, 'a', one), every(2, 'b', one)]);
  const b = new EventTrain([every(3, 'a', many), every(2, 'b', many)]);
  expect(a.run(0, 12)).toBe(10);
  let passed = 0;
  for (let t = 0; t < 12; t += 0.25) passed += b.run(t, t + 0.25);
  expect(passed).toBe(10);
  expect(one).toEqual(many);
  expect(one).toEqual(['b2', 'a3', 'b4', 'a6', 'b6', 'b8', 'a9', 'b10', 'a12', 'b12']);
});

it('passes nothing backwards and refuses a source that stands still', () => {
  const log: string[] = [];
  expect(new EventTrain([every(1, 'a', log)]).run(5, 2)).toBe(0);
  expect(log).toEqual([]);
  expect(() => new EventTrain([{ next: (at) => at, pass: () => undefined }]).run(0, 1)).toThrow();
});
