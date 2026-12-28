import type { CalibreMetadata, SpecRow } from '../types';

const row = (en: string, it: string, value: string | [string, string], sources: readonly string[] = ['ct', 'ih']): SpecRow => ({
  label: { en, it }, value: typeof value === 'string' ? { en: value, it: value } : { en: value[0], it: value[1] }, confidence: 'VERIFIED', sources,
});

/** Specification card. Every value is printed in ETA's own documents. */
export const eta6497Meta: CalibreMetadata = {
  id: 'eta6497',
  maker: 'ETA/Unitas',
  name: '6497-1',
  kind: { en: 'Hand-wound movement with small seconds', it: 'Movimento a carica manuale con piccoli secondi' },
  specs: [
    row('Frequency', 'Frequenza', ['18,000 vph (2.5 Hz)', '18.000 A/h (2,5 Hz)']),
    row('Diameter', 'Diametro', ['16½ lignes, 36.60 mm (37.20 mm overall)', '16½ linee, 36,60 mm (37,20 mm totali)']),
    row('Height', 'Spessore', ['4.50 mm', '4,50 mm']),
    row('Jewels', 'Rubini', '17'),
    row('Power reserve', 'Riserva di marcia', ['52 h typical, 46 h minimum', '52 h tipica, 46 h minima'], ['ct']),
    row('Lift angle', 'Angolo di levata', '44°'),
    row('Complications', 'Complicazioni', ['Small seconds at 9 o’clock; no stop seconds', 'Piccoli secondi a ore 9; senza fermo macchina'], ['ct']),
    row('Winding', 'Carica', ['By hand, at least 21 turns of the crown', 'Manuale, almeno 21 giri di corona'], ['ih']),
    row('Regulator', 'Regolazione', ['ETACHRON, with pointer', 'ETACHRON, con freccia']),
  ],
};
