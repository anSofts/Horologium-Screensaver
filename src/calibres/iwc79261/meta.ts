import type { CalibreMetadata, SpecRow } from '../types';

const row = (en: string, it: string, value: string | [string, string], sources: readonly string[], confidence: SpecRow['confidence'] = 'VERIFIED'): SpecRow => ({
  label: { en, it }, value: typeof value === 'string' ? { en: value, it: value } : { en: value[0], it: value[1] }, confidence, sources,
});

/** Specification card. Diameter and height are not published for this calibre: those of the model are estimates. */
export const iwc79261Meta: CalibreMetadata = {
  id: 'iwc79261',
  maker: 'IWC',
  name: '79261',
  kind: { en: 'Automatic chronograph with perpetual calendar', it: 'Cronografo automatico con calendario perpetuo' },
  specs: [
    row('Frequency', 'Frequenza', ['28,800 vph (4 Hz)', '28.800 A/h (4 Hz)'], ['sheet']),
    row('Diameter', 'Diametro', ['30.0 mm, as the 7750', '30,0 mm, come il 7750'], ['ct19'], 'RECONSTRUCTED'),
    row('Height', 'Spessore', ['9.2 mm in the model', '9,2 mm nel modello'], ['ct19', 'odetsIwc'], 'ESTIMATED'),
    row('Jewels', 'Rubini', '39', ['sheet']),
    row('Power reserve', 'Riserva di marcia', '44 h', ['sheet']),
    row('Complications', 'Complicazioni', ['Perpetual calendar with four-digit year and moon; chronograph 60 s, 30 min, 12 h', 'Calendario perpetuo con anno a quattro cifre e luna; cronografo 60 s, 30 min, 12 h'], ['manual']),
    row('Calendar', 'Calendario', ['81 parts, one lever; right until 28 February 2100', '81 pezzi, una sola leva; esatto fino al 28 febbraio 2100'], ['journal', 'klaus']),
    row('Base movement', 'Movimento di base', ['Valjoux 7750, modified by IWC', 'Valjoux 7750, modificato da IWC'], ['odetsIwc']),
  ],
};
