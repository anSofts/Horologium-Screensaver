import type { Confidence } from '../../data/types';
import type { CalibreMetadata, SpecRow } from '../types';

const row = (en: string, it: string, value: string | [string, string], sources: readonly string[], confidence: Confidence = 'VERIFIED'): SpecRow => ({
  label: { en, it }, value: typeof value === 'string' ? { en: value, it: value } : { en: value[0], it: value[1] }, confidence, sources,
});

/** Specification card. Verified = published by Omega; the other values come from secondary sources. */
export const omega8800Meta: CalibreMetadata = {
  id: 'omega8800',
  maker: 'Omega',
  name: '8800',
  kind: { en: 'Automatic movement with Co-Axial escapement', it: 'Movimento automatico con scappamento Co-Axial' },
  specs: [
    row('Frequency', 'Frequenza', ['25,200 vph (3.5 Hz)', '25.200 A/h (3,5 Hz)'], ['product']),
    row('Escapement', 'Scappamento', ['Co-Axial, one direct and one indirect impulse', 'Co-Axial, un impulso diretto e uno indiretto'], ['product', 'wi54']),
    row('Power reserve', 'Riserva di marcia', '55 h', ['product', 'manual']),
    row('Winding', 'Carica', ['Automatic in both directions, and by hand', 'Automatica nei due versi, e manuale'], ['product', 'manual']),
    row('Regulator', 'Regolazione', ['Free-sprung balance, silicon spring', 'Bilanciere a inerzia variabile, spirale in silicio'], ['product']),
    row('Complications', 'Complicazioni', ['Date with quick correction, stop seconds', 'Data con correzione rapida, fermo macchina'], ['manual']),
    row('Jewels', 'Rubini', '35', ['cc'], 'RECONSTRUCTED'),
    row('Diameter', 'Diametro', ['26 mm', '26 mm'], ['cc'], 'RECONSTRUCTED'),
    row('Height', 'Spessore', ['4.6 mm', '4,6 mm'], ['ywh'], 'RECONSTRUCTED'),
    row('Lift angle', 'Angolo di levata', ['36° (38° also quoted)', '36° (citato anche 38°)'], ['cc'], 'ESTIMATED'),
  ],
};
