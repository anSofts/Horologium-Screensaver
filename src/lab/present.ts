import { ORGANS } from '../calibres/common/organs';
import type { Escapement, EscapementAction, EscapementOrgan } from '../simulation/Escapement';

export type Kind = Escapement['kind'];
/** 'path': passes the energy on in this phase; 'connected': only touches. */
export type Highlight = 'path' | 'connected';

export const partsOfOrgan = (kind: Kind, organ: EscapementOrgan): readonly string[] => ORGANS[kind][organ] ?? [];

/** Parts that act in a phase. */
export function highlights(kind: Kind, action: EscapementAction | undefined): Map<string, Highlight> {
  const lit = new Map<string, Highlight>();
  if (!action) return lit;
  for (const { from, to } of action.contacts) for (const organ of [from, to]) for (const id of partsOfOrgan(kind, organ)) lit.set(id, 'connected');
  for (const organ of action.path) for (const id of partsOfOrgan(kind, organ)) lit.set(id, 'path');
  return lit;
}

/** An impulse that reaches the balance through the lever is indirect; one that does not pass through it is direct. Null outside an impulse. */
export function impulseKind(action: EscapementAction | undefined): 'direct' | 'indirect' | null {
  if (!action?.phase.startsWith('impulse') || !action.path.includes('balance')) return null;
  return action.path.includes('lever') ? 'indirect' : 'direct';
}

/** What a segment of the line of phases is, for its look. */
export function family(phase: string, action: EscapementAction | undefined): 'lock' | 'unlock' | 'drop' | 'direct' | 'indirect' {
  return impulseKind(action) ?? (phase.startsWith('unlock') ? 'unlock' : phase.startsWith('drop') ? 'drop' : 'lock');
}
