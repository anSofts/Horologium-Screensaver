/** Shortest driver chain from the nearest energy source to a component. Sources: mainspring, then rotor and crown. */
export function drivePath(id: string, drives: readonly (readonly [string, string])[]): string[] {
  const from = (root: string): string[] | null => {
    const parent = new Map<string, string | null>([[root, null]]);
    const queue = [root];
    while (queue.length) {
      const cur = queue.shift() as string;
      if (cur === id) {
        const path: string[] = [];
        for (let p: string | null = cur; p; p = parent.get(p) ?? null) path.unshift(p);
        return path;
      }
      for (const [a, b] of drives) if (a === cur && !parent.has(b)) (parent.set(b, cur), queue.push(b));
    }
    return null;
  };
  const main = from('mainspring');
  if (main && id !== 'mainspring') return main;
  return [...new Set([...(from('rotor') ?? []), ...(from('crown') ?? [])])];
}
