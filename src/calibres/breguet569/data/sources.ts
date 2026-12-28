import type { SourceDef } from '../../../data/types';

/** No technical drawing of this movement was found: every dimension comes from photographs. */
export const SOURCES: readonly SourceDef[] = [
  { id: 'breguet', title: 'Breguet, Tradition Tourbillon 7047, product page 7047PT/1Y/9ZU', url: 'https://www.breguet.com/en/watches/tradition/tradition-tourbillon-7047/7047pt1y9zu', kind: 'primary',
    used: { en: 'Diameter, height, frequency, reserve of 55 hours, winding by hand, patent application for the reserve indicator.', it: 'Diametro, spessore, frequenza, riserva di 55 ore, carica manuale, domanda di brevetto per l’indicatore della riserva.' } },
  { id: 'swatch', title: 'Swatch Group, New Breguet Tradition 7047, 2022', url: 'https://www.swatchgroup.com/en/services/archive/2022/new-breguet-tradition-7047', kind: 'primary',
    used: { en: 'Reserve of 50 hours, frequency, silicon in the escapement and in the hairspring, date of the tourbillon patent.', it: 'Riserva di 50 ore, frequenza, silicio nello scappamento e nella spirale, data del brevetto del tourbillon.' } },
  { id: 'tnw', title: 'The Naked Watchmaker, Deconstruction: Breguet Tradition Tourbillon Fusée 7047', url: 'https://thenakedwatchmaker.com/decon-breguet7047', kind: 'secondary',
    used: { en: 'Photographs and exploded pictures of a whole dismantling: shape and place of the parts, order of the work, 43 jewels, purpose of the safety lever.', it: 'Fotografie ed esplosi di uno smontaggio completo: forma e posto dei pezzi, ordine del lavoro, 43 rubini, scopo della leva di sicurezza.' } },
  { id: 'monochrome', title: 'Monochrome Watches, Breguet Tradition Tourbillon Fusée 7047', url: 'https://monochrome-watches.com/breguet-tradition-tourbillon-fusee-7047-review-price/', kind: 'secondary',
    used: { en: 'Cage of 17 mm and balance of 13 mm in titanium, four gold screws, two mainsprings, history of overcoil and fusee.', it: 'Gabbia di 17 mm e bilanciere di 13 mm in titanio, quattro viti d’oro, due molle, storia della spirale Breguet e del conoide.' } },
  { id: 'europastar', title: 'Europa Star, Breguet Tradition, Breguet 7047 Tourbillon Fusee', url: 'https://www.europastar.com/swisstime/1004096176-breguet-tradition-breguet-7047-tourbillon-fusee.html', kind: 'secondary',
    used: { en: 'Size of 16 lignes. It prints 18,800 vibrations an hour, which do not agree with the 2.5 Hz of the maker.', it: 'Misura di 16 linee. Riporta 18.800 alternanze all’ora, che non concordano con i 2,5 Hz del costruttore.' } },
  { id: 'count', title: 'Horologium, counts and measurements on the photographs', url: 'https://thenakedwatchmaker.com/decon-breguet7047', kind: 'secondary',
    used: { en: 'Our own work, not a publication: teeth counted twice, by independent counts, and closed with the ratios; axes and sizes scaled from the published diameter. The link leads to the pictures.', it: 'Lavoro nostro, non una pubblicazione: denti contati due volte, in modo indipendente, e verificati con i rapporti; assi e misure in scala dal diametro pubblicato. Il collegamento porta alle immagini.' } },
];
