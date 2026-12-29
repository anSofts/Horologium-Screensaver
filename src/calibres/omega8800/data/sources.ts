import type { SourceDef } from '../../../data/types';

export const SOURCES: readonly SourceDef[] = [
  { id: 'product', title: 'Omega, Seamaster Diver 300M 210.30.42.20.01.001, product page', url: 'https://www.omegawatches.com/en-us/watch-omega-seamaster-diver-300m-co-axial-master-chronometer-42-mm-21030422001001', kind: 'primary',
    used: { en: 'Frequency, reserve, winding in both directions, free-sprung balance with silicon spring; look of dial and hands.', it: 'Frequenza, riserva, carica nei due versi, bilanciere senza racchetta con spirale in silicio; aspetto di quadrante e lancette.' } },
  { id: 'photos', title: 'Omega, square photographs of the caseback of several watches with the calibre 8800', url: 'https://www.omegawatches.com/', kind: 'primary',
    used: { en: 'Axes of balance and jewels, outlines of bridges and rotor, places of the visible screws. Measured with an uncertainty of about 8 % on the scale.', it: 'Assi di bilanciere e rubini, profili di ponti e rotore, posizione delle viti visibili. Misure con un’incertezza di circa l’8 % sulla scala.' } },
  { id: 'manual', title: 'Omega, operating instructions (user manual, English)', url: 'https://www.omegawatches.com/media/pdf/user-manuals/OMEGA_User_Manual_EN.pdf', kind: 'primary',
    used: { en: 'Three positions of the crown, date set by turning backwards, stopped seconds, hours in which the date must not be set.', it: 'Tre posizioni della corona, data corretta girando all’indietro, secondi fermi, ore in cui la data non va corretta.' } },
  { id: 'wi54', title: 'Omega, Working Instruction 54, Checking the co-axial escapement functions, 2017', url: 'https://www.cousinsuk.com/PDF/categories/8649_WI_54_E.CHECKING%20THE%20CO-AXIAL%20ESCAPEMENT%20FUNCTIONSpdf.pdf', kind: 'primary',
    used: { en: 'Order of the phases, eight teeth on each crown, proportions of the three-level version, directions of the two impulses.', it: 'Ordine delle fasi, otto denti per corona, proporzioni della versione a tre livelli, versi dei due impulsi.' } },
  { id: 'daniels', title: 'G. Daniels, European patent EP 0 018 796 B1', url: 'https://patents.google.com/patent/EP0018796B1/en', kind: 'primary',
    used: { en: 'Principle of the escapement, contacts, banking pins on the tail of the lever.', it: 'Principio dello scappamento, contatti, spine di arresto sulla coda dell’ancora.' } },
  { id: 'ep-omega', title: 'Omega, European patent application EP 1 045 297 A1', url: 'https://patents.google.com/patent/EP1045297A1/en', kind: 'primary',
    used: { en: 'Intermediate wheel between seconds wheel and co-axial wheel. A general patent, not a drawing of this calibre.', it: 'Ruota intermedia fra ruota dei secondi e ruota co-assiale. È un brevetto generale, non un disegno di questo calibro.' } },
  { id: 'cc', title: 'Caliber Corner, Omega caliber 8800', url: 'https://calibercorner.com/omega-caliber-8800/', kind: 'secondary',
    used: { en: 'Jewels, diameter, single barrel, ball bearing, lift angle; a reader’s photograph that shows the barrel.', it: 'Rubini, diametro, bariletto singolo, cuscinetto a sfere, angolo di levata; una fotografia di un lettore che mostra il bariletto.' } },
  { id: 'ywh', title: 'Your Watch Hub, Omega caliber 8800', url: 'https://www.yourwatchhub.com/tag/omega-caliber-8800/', kind: 'secondary', used: { en: 'Height of the movement.', it: 'Spessore del movimento.' } },
  { id: 'reference', title: 'Photograph of the reference watch chosen for the dial', url: 'https://www.omegawatches.com/en-us/watch-omega-seamaster-diver-300m-co-axial-master-chronometer-42-mm-21030422001001', kind: 'primary',
    used: { en: 'Proportions of markers, waves and hands. Logo and lettering are ours.', it: 'Proporzioni di indici, onde e lancette. Logo e scritte sono nostri.' } },
  { id: 'model', title: 'Horologium, reconstruction of the calibre 8800', url: 'https://github.com/anSofts/horologium/blob/main/docs/calibres/omega-8800/kinematic-analysis.md', kind: 'secondary',
    used: { en: 'Everything that no source shows: tooth counts, reconstructed wheels, dial side. Chosen to close on the published data; not Omega’s values.', it: 'Tutto ciò che nessuna fonte mostra: denti, ruote ricostruite, lato quadrante. Scelto perché chiuda sui dati pubblicati; non sono valori Omega.' } },
];
