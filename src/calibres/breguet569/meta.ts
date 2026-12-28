import type { CalibreMetadata, SpecRow } from '../types';

const row = (en: string, it: string, value: string | [string, string], sources: readonly string[]): SpecRow => ({
  label: { en, it }, value: typeof value === 'string' ? { en: value, it: value } : { en: value[0], it: value[1] }, confidence: 'VERIFIED', sources,
});

/**
 * Specification card. Every value is printed by the maker, by its group or by those who took the watch apart. The two
 * figures for the reserve are both official, so both are shown. No source gives the lift angle: it has no row.
 */
export const breguet569Meta: CalibreMetadata = {
  id: 'breguet569',
  maker: 'Breguet',
  name: '569',
  kind: { en: 'Hand-wound tourbillon with fusee and chain', it: 'Tourbillon a carica manuale con conoide e catena' },
  specs: [
    row('Frequency', 'Frequenza', ['18,000 vph (2.5 Hz)', '18.000 A/h (2,5 Hz)'], ['breguet', 'tnw']),
    row('Diameter', 'Diametro', ['36 mm (16 lignes)', '36 mm (16 linee)'], ['breguet', 'europastar']),
    row('Height', 'Spessore', ['10.9 mm', '10,9 mm'], ['breguet']),
    row('Jewels', 'Rubini', '43', ['tnw', 'monochrome']),
    row('Power reserve', 'Riserva di marcia', ['50 h; Breguet’s product page now says 55 h', '50 h; la pagina prodotto di Breguet oggi indica 55 h'], ['swatch', 'tnw', 'breguet']),
    row('Complications', 'Complicazioni', ['One-minute tourbillon, fusee and chain, power reserve indicator', 'Tourbillon di un minuto, conoide e catena, indicatore della riserva di marcia'], ['breguet', 'tnw']),
    row('Winding', 'Carica', ['By hand', 'Manuale'], ['breguet', 'tnw']),
    row('Regulator', 'Regolazione', ['Free-sprung balance with four gold screws, silicon overcoil', 'Bilanciere a inerzia variabile con quattro viti d’oro, spirale Breguet in silicio'], ['monochrome', 'tnw']),
  ],
};
