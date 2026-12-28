import type { SourceDef } from '../../../data/types';

export const SOURCES: readonly SourceDef[] = [
  { id: 'ct', title: 'ETA, Technical Communication CT 6497-1 FDE 482160, rev. 13, 15.04.2025', url: 'https://portal.eta.ch/fr/technicaldocuments/index/pdf/id/1631/', kind: 'primary',
    used: { en: 'Specifications, parts list, order of assembly, positions of the stem; axes, outlines and teeth, measured on its vector drawings.', it: 'Specifiche, elenco parti, ordine di montaggio, posizioni dell’albero; assi, profili e denti, misurati sui suoi disegni vettoriali.' } },
  { id: 'ih', title: 'ETA, Manufacturing Information IH 6497-1 FDE 416294, rev. 04, 09.04.2008', url: 'https://atelierhorlogerie.com/wp-content/uploads/2013/04/eta6497manufacture.pdf', kind: 'primary',
    used: { en: 'Heights, diameters, dial feet, hand fitting, stem travel, mainspring torque, winding turns, amplitudes, materials; differences between 6497 and 6498.', it: 'Altezze, diametri, piedini del quadrante, posa delle lancette, corsa dell’albero, coppia della molla, giri di carica, ampiezze, materiali; differenze fra 6497 e 6498.' } },
  { id: 'ct2', title: 'ETA, Technical Communication CT 6497-2 FDE 482448, rev. 06, 17.05.2011', url: 'https://portal.eta.ch/technicaldocuments/index/pdf/id/2356', kind: 'primary',
    used: { en: 'Sister calibre at 21,600 vibrations an hour: parts of the barrel and exploded drawings of the same architecture.', it: 'Calibro gemello a 21.600 alternanze all’ora: pezzi del bariletto ed esplosi della stessa architettura.' } },
  { id: 'student', title: 'Horology Student, Unitas (ETA) 6497 & 6498', url: 'http://horology-student.org/movements/modern-eta-and-clones/unitas-eta-6497-6498/', kind: 'secondary',
    used: { en: 'Tooth counts of the 6497-2 going train, for comparison only: the 6497-1 has another ratio.', it: 'Denti del ruotismo del 6497-2, solo per confronto: il 6497-1 ha un altro rapporto.' } },
];
