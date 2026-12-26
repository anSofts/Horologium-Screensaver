import type { SourceDef } from '../../../data/types';

export const SOURCES: readonly SourceDef[] = [
  { id: 'ct19', title: 'ETA, Technical Communication CT 7750 FDE 465595, rev. 19, 24.11.2026', url: 'https://shopb2b.eta.ch/technicaldocuments/index/pdf/id/2081/', kind: 'primary',
    used: { en: 'Main revision: specifications, parts list, order of assembly, functions, tooth counts.', it: 'Revisione principale: specifiche, elenco parti, ordine di montaggio, funzioni, conteggio dei denti.' } },
  { id: 'ct09', title: 'ETA, Technical Communication CT 7750 FDE 465595, rev. 09, 23.08.2011', url: 'https://www.om-mechanics.com/brochures/ETA%207750.pdf', kind: 'primary',
    used: { en: 'Plan views of the parts and hand-fitting heights (drawing Z0048782).', it: 'Viste in pianta dei pezzi e altezze di posa delle lancette (disegno Z0048782).' } },
  { id: 'ct2003', title: 'ETA, Technical Communication 7750-7765, 25.09.2003', url: 'https://www.watchmaterial.com/content/eta_7750-7765.pdf', kind: 'primary',
    used: { en: 'Historic part numbers, 7750 column only.', it: 'Numeri di ricambio storici, solo colonna 7750.' } },
  { id: 'patent', title: 'US patent 3,890,779, E. Capt and G. Gander for Valjoux SA, 1975 (expired)', url: 'https://patents.google.com/patent/US3890779A/en', kind: 'primary',
    used: { en: 'Causal sequence and outlines of the chronograph levers in the three positions.', it: 'Sequenza causale e profili delle leve del cronografo nelle tre posizioni.' } },
  { id: 'odets', title: 'W. Odets, The Valjoux 7750 Chronograph, TimeZone', url: 'https://www.minus4plus6.com/pdf/TheValjoux7750Chronograph.pdf', kind: 'secondary',
    used: { en: 'Direction of the ratchet wheel, spring click, off-centre great wheel.', it: 'Verso del rocchetto, molla-cricchetto, grande media fuori centro.' } },
  { id: 'sww', title: 'Swiss World Watches, Valjoux 7750', url: 'https://www.swissworldwatches.com/valjoux-history-7750.html', kind: 'secondary',
    used: { en: 'Direction of the quick correction: date clockwise, day anticlockwise.', it: 'Verso della correzione rapida: data in senso orario, giorno antiorario.' } },
];
