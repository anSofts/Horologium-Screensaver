import type { CalibreMetadata, SpecRow } from '../types';

const row = (en: string, it: string, value: string | [string, string], sources: readonly string[] = ['ct', 'ih', 'portal']): SpecRow => ({
  label: { en, it }, value: typeof value === 'string' ? { en: value, it: value } : { en: value[0], it: value[1] }, confidence: 'VERIFIED', sources,
});

/** Specification card. Every value is printed in ETA's own documents. */
export const eta2824Meta: CalibreMetadata = {
  id: 'eta2824',
  maker: 'ETA',
  name: '2824-2',
  kind: { en: 'Automatic movement with centre seconds and date', it: 'Movimento automatico con secondi al centro e data' },
  specs: [
    row('Frequency', 'Frequenza', ['28,800 vph (4 Hz)', '28.800 A/h (4 Hz)']),
    row('Diameter', 'Diametro', ['11½ lignes, 25.60 mm (26.00 mm overall)', '11½ linee, 25,60 mm (26,00 mm totali)']),
    row('Height', 'Spessore', ['4.60 mm', '4,60 mm']),
    row('Jewels', 'Rubini', '25'),
    row('Power reserve', 'Riserva di marcia', ['42 h typical, 38 h minimum', '42 h tipica, 38 h minima'], ['ct', 'portal']),
    row('Lift angle', 'Angolo di levata', '50°', ['ct', 'ih']),
    row('Complications', 'Complicazioni', ['Semi-instantaneous date with quick correction, stop seconds', 'Data semi-istantanea con correzione rapida, fermo macchina'], ['ih', 'portal']),
    row('Winding', 'Carica', ['Automatic in both directions, and by hand', 'Automatica nei due versi, e manuale'], ['ih', 'portal']),
    row('Regulator', 'Regolazione', 'ETACHRON', ['portal', 'ct']),
  ],
};
