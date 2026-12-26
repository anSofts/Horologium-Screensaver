import type { CalibreMetadata, SpecRow } from '../types';

const row = (en: string, it: string, value: string | [string, string], sources: readonly string[] = ['ct19']): SpecRow => ({
  label: { en, it }, value: typeof value === 'string' ? { en: value, it: value } : { en: value[0], it: value[1] }, confidence: 'VERIFIED', sources,
});

/** Specification card. Every value is printed in ETA's technical communication, revision 19 of 24.11.2026. */
export const eta7750Meta: CalibreMetadata = {
  id: 'eta7750',
  maker: 'ETA',
  name: 'Valjoux 7750',
  kind: { en: 'Automatic mechanical chronograph', it: 'Cronografo meccanico automatico' },
  specs: [
    row('Frequency', 'Frequenza', ['28,800 vph (4 Hz)', '28.800 A/h (4 Hz)']),
    row('Diameter', 'Diametro', ['30.00 mm', '30,00 mm']),
    row('Height', 'Spessore', ['7.90 mm', '7,90 mm']),
    row('Jewels', 'Rubini', '25'),
    row('Power reserve', 'Riserva di marcia', ['54 h typical, 48 h minimum', '54 h tipica, 48 h minima']),
    row('Complications', 'Complicazioni', ['Chronograph 60 s, 30 min, 12 h; day and date', 'Cronografo 60 s, 30 min, 12 h; giorno e data']),
    row('Chronograph control', 'Comando del cronografo', ['Cam, oscillating pinion', 'Camma, pignone oscillante'], ['ct19', 'patent']),
    row('Winding', 'Carica', ['Automatic in one direction, and by hand', 'Automatica in un solo verso, e manuale'], ['ct19', 'odets']),
  ],
};
