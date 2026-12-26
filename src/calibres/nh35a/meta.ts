import type { CalibreMetadata, SpecRow } from '../types';

const row = (en: string, it: string, valueEn: string, valueIt: string, sources: readonly string[]): SpecRow =>
  ({ label: { en, it }, value: { en: valueEn, it: valueIt }, confidence: 'VERIFIED', sources });

/** Specification card of the NH35A, with the values that TMI states (docs/ACCURACY.md). */
export const nh35aMeta: CalibreMetadata = {
  id: 'nh35a',
  maker: 'TMI',
  name: 'NH35A',
  kind: { en: 'Automatic movement with date', it: 'Movimento automatico con data' },
  specs: [
    row('Frequency', 'Frequenza', '21,600 vph (3 Hz)', '21.600 A/h (3 Hz)', ['tg', 'ss']),
    row('Diameter', 'Diametro', '27.40 mm, 29.36 mm with spacer', '27,40 mm, 29,36 mm con distanziale', ['ss']),
    row('Height', 'Spessore', '5.32 mm', '5,32 mm', ['ss']),
    row('Jewels', 'Rubini', '24', '24', ['tg', 'ss']),
    row('Power reserve', 'Riserva di marcia', 'about 41 h', 'circa 41 h', ['tg', 'ss']),
    row('Complications', 'Complicazioni', 'Date, stop seconds', 'Data, arresto dei secondi', ['tg']),
    row('Winding', 'Carica', 'Automatic in both directions, and by hand', 'Automatica nei due versi, e manuale', ['tg']),
  ],
};
