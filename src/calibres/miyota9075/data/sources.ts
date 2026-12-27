import type { SourceDef } from '../../../data/types';

const MIYOTA = 'https://miyotamovement.com/uploads/product/';

/** Cited by link only: Miyota publishes these drawings on its site although their header says "confidential". */
export const SOURCES: readonly SourceDef[] = [
  { id: 'spec', title: 'Miyota, Cal. 9075, specification sheet', url: `${MIYOTA}product_q7oxcb0QX4ifOT9vmZ.pdf`, kind: 'primary',
    used: { en: 'Size, height, jewels, frequency, lift angle, running time, accuracy, winding direction of the rotor, 40 crown turns for a full wind.', it: 'Misura, spessore, rubini, frequenza, angolo di levata, autonomia, precisione, verso di carica del rotore, 40 giri di corona per la carica completa.' } },
  { id: 'manual', title: 'Miyota, Cal. 9075 Instruction manual', url: `${MIYOTA}product_8r5cxz6kJWKDGSpU3w.pdf`, kind: 'primary',
    used: { en: 'Crown positions A, B and C, setting of home and local time, late return of the date.', it: 'Posizioni A, B e C della corona, regolazione dell’ora di casa e di quella locale, ritorno tardivo della data.' } },
  { id: 'parts', title: 'Miyota, Cal. 9075 Parts List', url: `${MIYOTA}product_awnkd0rbXJcW2B3ExM.pdf`, kind: 'primary',
    used: { en: 'Names, numbers and quantities of the parts.', it: 'Nomi, numeri e quantità dei pezzi.' } },
  { id: 'drawing', title: 'Miyota, Cal. 9075, drawings 907500C0 (frame for case) and 907500D0 (dial), 2023', url: `${MIYOTA}product_m9YtwqQGFnByRxrUZS.pdf`, kind: 'primary',
    used: { en: 'Diameters and heights, axis and thread of the stem, fits of the four hands, dial, feet and date window. It shows no internal part.', it: 'Diametri e altezze, asse e filetto dell’albero, sedi delle quattro lancette, quadrante, piedini e finestra della data. Non mostra pezzi interni.' } },
  { id: 'chart', title: 'Miyota, Assembly - Disassembly chart for Cal. 9075, page 1', url: `${MIYOTA}product_odLsJm09HtPzC2UfXx.jpg`, kind: 'primary',
    used: { en: 'Train, winding, escapement, bridges, order of assembly and places to oil.', it: 'Ruotismo, carica, scappamento, ponti, ordine di montaggio e punti da oliare.' } },
  { id: 'chart2', title: 'Miyota, Assembly - Disassembly chart for Cal. 9075, page 2', url: `${MIYOTA}product_jT5rGU3dvbZk2iF17Q.jpg`, kind: 'primary',
    used: { en: 'Motion works, the four parts of the hour wheel unit, corrector wheels, keyless works.', it: 'Minuteria, i quattro pezzi del gruppo della ruota delle ore, ruote del correttore, meccanismo di corona.' } },
  { id: 'chart3', title: 'Miyota, Assembly - Disassembly chart for Cal. 9075, page 3', url: `${MIYOTA}product_ZnhaG105zCpMNbQe7s.jpg`, kind: 'primary',
    used: { en: 'Calendar and wheel of the 24-hour hand.', it: 'Calendario e ruota della lancetta delle 24 ore.' } },
  { id: 'product', title: 'Miyota, product page of the Cal. 9075', url: 'https://miyotamovement.com/product/9075/', kind: 'primary',
    used: { en: 'Entry point to the documents above.', it: 'Pagina da cui si raggiungono i documenti precedenti.' } },
  { id: 'monochrome', title: 'Monochrome Watches, Just Because: Deconstructing A Miyota 9075, And Learning More About GMT Movements', url: 'https://monochrome-watches.com/miyota-9075-automatic-true-traveller-gmt-movement-deconstruction-history-miyota-manufacture-technical-perspective/', kind: 'secondary',
    used: { en: 'Photographs of the dismantling: place of the jewels, hour wheel unit, corrector train, click.', it: 'Fotografie dello smontaggio: posto dei rubini, gruppo della ruota delle ore, ruotismo del correttore, cricco.' } },
  { id: 'wmeu', title: 'Watch movements – A passion, Miyota 9075 with GMT function', url: 'https://watch-movements.eu/blog/en/2023/01/29/the-miyota-9075-with-true-gmt-function/', kind: 'secondary',
    used: { en: 'Independent dismantling: which wheels turn in the positions B and C of the crown.', it: 'Smontaggio indipendente: quali ruote girano nelle posizioni B e C della corona.' } },
  { id: 'wmeu9015', title: 'Watch movements – A passion, Inside the Miyota 9015', url: 'https://watch-movements.eu/blog/en/2016/12/04/inside-the-miyota-9015/', kind: 'secondary',
    used: { en: 'Base movement: winding train, satellite reversing wheel, yoke that is its own spring, Parashock (in German).', it: 'Movimento base: ruotismo di carica, ruota d’inversione a satelliti, bascula che fa da molla a sé stessa, Parashock (in tedesco).' } },
  { id: 'mono9015', title: 'Monochrome Watches, Just Because: Deconstructing a Miyota 9015 Automatic, And Here’s What I Discovered', url: 'https://monochrome-watches.com/miyota-9015-automatic-movement-deconstruction-history-miyota-manufacture-technical-perspective', kind: 'secondary',
    used: { en: 'Photographs of the base movement with barrel and bridge removed: jewels of the plate and of the centre wheel bridge.', it: 'Fotografie del movimento base senza bariletto e ponte: rubini della platina e del ponte della ruota di centro.' } },
  { id: 'jackmason', title: 'Jack Mason, Strat-o-timer JM-D303, user guide', url: 'https://cdn.shopify.com/s/files/1/0027/2357/7914/files/WI_JM-D303-001.pdf', kind: 'secondary',
    used: { en: 'Owner’s manual of a watch with this calibre: stopped seconds, date in both directions.', it: 'Manuale di un orologio con questo calibro: secondi fermi, data nei due versi.' } },
  { id: 'patent', title: 'Citizen, patent JP6180296B2', url: 'https://patents.google.com/patent/JP6180296B2/en', kind: 'secondary',
    used: { en: 'Same principle of star, pivoted lever and separate spring, for comparison only: no source links it to the 9075.', it: 'Stesso principio di stella, leva imperniata e molla separata, solo per confronto: nessuna fonte lo collega al 9075.' } },
];
