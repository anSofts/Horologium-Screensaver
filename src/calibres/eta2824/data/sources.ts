import type { SourceDef } from '../../../data/types';

export const SOURCES: readonly SourceDef[] = [
  { id: 'ct', title: 'ETA, Technical Communication CT 2824-2 ESI 481825, rev. 25, 06.10.2022', url: 'https://portal.eta.ch/fr/technicaldocuments/index/pdf/id/1884/', kind: 'primary',
    used: { en: 'Specifications, parts list, order of assembly; axes, outlines and most tooth counts, measured on its vector drawings.', it: 'Specifiche, elenco parti, ordine di montaggio; assi, profili e quasi tutti i denti, misurati sui suoi disegni vettoriali.' } },
  { id: 'ih', title: 'ETA, Manufacturing Information IH 2824-2 FDE 478720, rev. 10, 26.02.2010', url: 'https://www.awci.com/wp-content/uploads/2024/08/ETA_2824-2_MANUF_2010_FDE.pdf', kind: 'primary',
    used: { en: 'Heights, diameters, hand fitting, date ring, stem travel, mainspring torque, winding turns, amplitudes.', it: 'Altezze, diametri, posa delle lancette, disco della data, corsa dell’albero, coppia della molla, giri di carica, ampiezze.' } },
  { id: 'portal', title: 'ETA customer portal, calibre 2824-2', url: 'https://portal.eta.ch/de/2824-2-2824-2.html', kind: 'primary',
    used: { en: 'Specifications and photographs of both sides.', it: 'Specifiche e fotografie dei due lati.' } },
  { id: 'counts', title: 'P. Hudson, ETA 2824 train-wheel counts, 2026', url: 'https://github.com/peterhudson/timegrapher/blob/main/docs/research/2824-train-wheel-counts.md', kind: 'secondary',
    used: { en: 'Teeth of the going train counted on microscope photographs, pinions included.', it: 'Denti del treno del tempo contati su fotografie al microscopio, pignoni compresi.' } },
  { id: 'lorenz', title: 'C. Lorenz, ETA 2824-2, 17jewels.info', url: 'https://17jewels.info/movements/e/eta/eta-2824-2/', kind: 'secondary',
    used: { en: 'Third pinion driving the cannon pinion; working of the two reversing wheels, of the click and of the date corrector.', it: 'Pignone della ruota mediana che muove la calzante; funzionamento delle due invertitrici, del cricco e del correttore.' } },
  { id: 'rodania', title: 'Rodania, user manual for calibre ETA 2824-2', url: 'https://www.manualslib.com/manual/933333/Rodania-Eta-2824-2.html?page=2', kind: 'secondary',
    used: { en: 'Date correction clockwise, not between 22:00 and 02:00.', it: 'Correzione della data in senso orario, non fra le 22:00 e le 02:00.' } },
];
