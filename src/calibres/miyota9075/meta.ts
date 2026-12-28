import type { CalibreMetadata, SpecRow } from '../types';

const row = (en: string, it: string, value: string | [string, string], sources: readonly string[] = ['spec']): SpecRow => ({
  label: { en, it }, value: typeof value === 'string' ? { en: value, it: value } : { en: value[0], it: value[1] }, confidence: 'VERIFIED', sources,
});

/** Specification card. Every value is printed in Miyota's own documents, or drawn without ambiguity on its chart. */
export const miyota9075Meta: CalibreMetadata = {
  id: 'miyota9075',
  maker: 'Miyota',
  name: '9075',
  kind: { en: 'Automatic flyer GMT with date', it: 'Automatico flyer GMT con data' },
  specs: [
    row('Frequency', 'Frequenza', ['28,800 vph (4 Hz)', '28.800 A/h (4 Hz)']),
    row('Diameter', 'Diametro', ['11½ lignes, 26.00 mm', '11½ linee, 26,00 mm'], ['spec', 'drawing']),
    row('Height', 'Spessore', ['4.92 mm', '4,92 mm']),
    row('Jewels', 'Rubini', '24'),
    row('Power reserve', 'Riserva di marcia', ['about 42 h', 'circa 42 h']),
    row('Lift angle', 'Angolo di levata', '51°'),
    row('Complications', 'Complicazioni', ['Centre seconds with stop; 24-hour hand; local hour by whole hours; date at 3 o’clock', 'Secondi al centro con fermo macchina; lancetta delle 24 ore; ora locale a ore intere; data a ore 3'], ['spec', 'manual', 'chart']),
    row('Winding', 'Carica', ['Automatic, in one direction; also by hand, 40 turns of the crown', 'Automatica, in un solo verso; anche manuale, 40 giri di corona']),
    row('Regulator', 'Regolazione', ['Index with two pins, movable stud support', 'Racchetta con due spinette, porta-pitone mobile'], ['chart']),
  ],
};
