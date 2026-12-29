import { LESSONS as BASE } from '../../eta7750/data/lessons';
import type { LessonSpec } from '../../types';

type Text = readonly [en: string, it: string];
type Extra = Omit<LessonSpec, 'id' | 'title' | 'text' | 'mode' | 'approximations'> & { approximations?: Text };
const lesson = (id: string, mode: string, title: Text, text: Text, { approximations, ...rest }: Extra): LessonSpec => ({
  id, mode, title: { en: title[0], it: title[1] }, text: { en: text[0], it: text[1] }, ...rest, ...(approximations ? { approximations: { en: approximations[0], it: approximations[1] } } : {}),
});

const first: readonly LessonSpec[] = [
  lesson('anatomy', 'complete', ['A chronograph that knows the calendar', 'Un cronografo che conosce il calendario'], [
    'Two mechanisms by two makers. Below, the Valjoux 7750, a chronograph made in large numbers. On it, a block designed by Kurt Klaus at IWC in the early eighties: day, date, month, year in four figures and moon. The movement gives the block one push a day, and nothing else.',
    'Due meccanismi di due costruttori. Sotto, il Valjoux 7750, un cronografo prodotto in grande serie. Sopra, un blocco progettato da Kurt Klaus in IWC all’inizio degli anni Ottanta: giorno, data, mese, anno a quattro cifre e luna. Il movimento dà al blocco una spinta al giorno, e nient’altro.'],
  { view: 'iso', sources: ['klaus', 'odetsIwc', 'journal'], approximations: ['What IWC changed in the 7750 is not published: the model keeps the 7750 and lengthens its arbors.', 'Che cosa IWC abbia cambiato nel 7750 non è pubblicato: il modello conserva il 7750 e ne allunga gli alberi.'] }),
  lesson('energy', 'energyFlow', ['Storing and passing on energy', 'Accumulare e trasmettere l’energia'], [
    'The rotor or the crown turns the barrel arbor and tightens the mainspring. The spring pushes the barrel, which makes one turn in 5 hours, and the train multiplies that speed up to the balance. IWC states 44 hours of running.',
    'Il rotore o la corona girano l’albero del bariletto e tendono la molla. La molla spinge il bariletto, che fa un giro in 5 ore, e il treno moltiplica quella velocità fino al bilanciere. IWC dichiara 44 ore di marcia.'],
  { parts: ['mainspring', 'barrelDrum'], sources: ['sheet', 'ct19'], approximations: ['The energy is counted in turns of the spring; torque is not computed.', 'L’energia è contata in giri della molla; la coppia non è calcolata.'] }),
];
const calendar: readonly LessonSpec[] = [
  lesson('calendarDrive', 'calendarDrive', ['One push a day', 'Una spinta al giorno'], [
    'Late in the evening a finger begins to push a ring of 31 teeth, slowly; just after midnight the ring is let go and snaps over. In the 7750 this ring carries the dates. Here it has no numbers: its teeth push a lever, the lever an eccentric screw, and that screw is the only door between movement and calendar.',
    'A tarda sera un dito comincia a spingere un anello di 31 denti, piano; subito dopo mezzanotte l’anello è lasciato andare e scatta. Nel 7750 questo anello porta le date. Qui non ha numeri: i suoi denti spingono una leva, la leva una vite eccentrica, e quella vite è l’unica porta fra movimento e calendario.'],
  { speed: 3600, parts: ['dateDriveWheel', 'dateDisc', 'calDriveLever', 'calDriveScrew'], sources: ['klaus', 'odetsIwc', 'ct19'], approximations: ['The patent leaves out this part. Ring and driving lever are reconstructed from the place and the path of the screw. IWC says only that the date changes between 0:00 and 1:00: one second past midnight is a choice of the model.', 'Il brevetto omette questa parte. Anello e leva motrice sono ricostruiti dalla posizione e dal percorso della vite. IWC dice solo che la data cambia fra le 0:00 e l’1:00: un secondo dopo mezzanotte è una scelta del modello.'] }),
  lesson('mainLever', 'monthProgram', ['A lever for everything', 'Una leva per tutto'], [
    'Every night the great lever swings by a few degrees and falls back. On the way it carries two pawls: one moves the date wheel by a tooth, the other waits. When it falls back, its feeler comes to rest on the edge of a disc. That edge is the memory of the calendar.',
    'Ogni notte la grande leva oscilla di pochi gradi e ricade. Porta con sé due cricchetti: uno muove di un dente la ruota della data, l’altro aspetta. Quando ricade, il suo tastatore si posa sul bordo di un disco. Quel bordo è la memoria del calendario.'],
  { speed: 3600, select: 'calLever', parts: ['calLever', 'calPawl', 'calExtraPawl', 'calDateWheel', 'calProgramWheel'], view: 'leverView', sources: ['klaus', 'odetsIwc'], approximations: ['Both texts of the patent place the pivot of the lever on the axis of the date; its drawing and the photographs show another one, which the model follows.', 'I due testi del brevetto mettono il perno della leva sull’asse della data; il disegno e le fotografie ne mostrano un altro, che il modello segue.'] }),
  lesson('fourYears', 'monthProgram', ['Four years on a disc', 'Quattro anni su un disco'], [
    'The disc has 48 steps, one for each month of four years. Full height: 31 days. A shallow notch: 30. Three deep ones are the Februaries of 28 days; one, a little less deep, is the February of 29. A turn lasts four years: this is all that the watch knows of leap years.',
    'Il disco ha 48 gradini, uno per ogni mese di quattro anni. Altezza piena: 31 giorni. Una tacca bassa: 30. Tre tacche profonde sono i febbrai di 28 giorni; una, un po’ meno profonda, è il febbraio di 29. Un giro dura quattro anni: è tutto quello che l’orologio sa degli anni bisestili.'],
  { select: 'calProgramWheel', parts: ['calProgramWheel', 'calLever'], view: 'leverView', sources: ['klaus', 'odetsIwc'] }),
  lesson('shortMonth', 'monthProgram', ['The end of a short month', 'La fine di un mese corto'], [
    'A deep notch lets the lever fall back further. On the last day the additional pawl then drops behind the step of the snail cam: at the next stroke it takes the date wheel over the days that do not exist, one tooth after the other, and the first pawl adds the last. On 28 February there are four teeth in one night.',
    'Una tacca profonda lascia ricadere la leva più indietro. L’ultimo giorno il cricchetto supplementare cade allora dietro il gradino della camma a chiocciola: alla corsa seguente porta la ruota della data oltre i giorni che non esistono, un dente dopo l’altro, e il primo cricchetto aggiunge l’ultimo. Il 28 febbraio i denti sono quattro in una notte.'],
  { speed: 3600, parts: ['calExtraPawl', 'calDateWheel', 'calPawl', 'calDateDetent'], view: 'dateView', sources: ['klaus'], approximations: ['The moments at which each tooth passes within the night are estimates.', 'Gli istanti in cui passa ogni dente durante la notte sono stime.'] }),
  lesson('yearChange', 'yearDisplay', ['Up to the century', 'Fino al secolo'], [
    'On the date wheel one tooth is longer: when the month ends it moves the disc of 48 months, which moves the month wheel. A finger on the month wheel passes once a year and turns the ring of the years. A single tooth moves the decades, once in ten years. And once in a hundred years the ring of the decades lifts a slide by 1.2 mm.',
    'Sulla ruota della data un dente è più lungo: quando finisce il mese muove il disco dei 48 mesi, che muove la ruota dei mesi. Un dito sulla ruota dei mesi passa una volta l’anno e gira l’anello degli anni. Un solo dente muove le decine, una volta ogni dieci anni. E una volta ogni cento anni l’anello delle decine solleva un cursore di 1,2 mm.'],
  { speed: 3600, parts: ['calMonthWheel', 'calYearTransfer', 'calYearWheel', 'calDecadeWheel', 'calCenturySlide'], view: 'yearView', sources: ['klaus', 'journal', 'odetsIwc'] }),
  lesson('moon', 'moon', ['Day and moon', 'Il giorno e la luna'], [
    'The arm of the lever also moves the star of the days, seven points. From its pinion two pairs of wheels slow the motion down 8.4375 times, to a disc with two moons. A lunation comes out as 29.53125 days; the true mean is 29.53059. The difference adds up to a day in 122 years.',
    'Il braccio della leva muove anche la stella dei giorni, a sette punte. Dal suo pignone due coppie di ruote rallentano il moto di 8,4375 volte, fino a un disco con due lune. Una lunazione risulta di 29,53125 giorni; la media vera è 29,53059. La differenza arriva a un giorno in 122 anni.'],
  { speed: 3600, parts: ['calShiftLever', 'calDayStar', 'calMoonTransfer', 'calMoonDisc'], view: 'moonView', sources: ['klaus'], approximations: ['The teeth of the four wheels are reconstructed: they give the ratio of the patent exactly.', 'I denti delle quattro ruote sono ricostruiti: danno esattamente il rapporto del brevetto.'] }),
  lesson('setCalendar', 'calendarDrive', ['One crown sets it all', 'Una corona regola tutto'], [
    'There are no buttons in the case. At the first stop the crown, turned clockwise, pushes the same ring as the movement: every step is a whole day, and day, date, month, year and moon stay together. If you go too far there is no way back: you wait, or you let the watch rest. From 20:00 to 02:00 IWC forbids it.',
    'Nella cassa non ci sono pulsanti. Al primo scatto la corona, girata in senso orario, spinge lo stesso anello del movimento: ogni passo è un giorno intero, e giorno, data, mese, anno e luna restano insieme. Se vai troppo avanti non puoi tornare indietro: aspetti, o lasci fermo l’orologio. Dalle 20:00 alle 02:00 IWC lo vieta.'],
  { crown: 1, parts: ['doubleCorrector', 'dateDisc', 'calDriveLever', 'calLever'], sources: ['manual', 'odetsIwc'] }),
  lesson('year2100', 'monthProgram', ['What it does not know', 'Quello che non sa'], [
    'Every four years there is a notch for 29 February. But 2100 is not a leap year, and the disc has no way to know: it will show a day that does not exist. On 1 March 2100 someone will have to help it with the crown. Then it will be right again until 2200, with a new slide for the numbers.',
    'Ogni quattro anni c’è una tacca per il 29 febbraio. Ma il 2100 non è bisestile, e il disco non può saperlo: mostrerà un giorno che non esiste. Il 1° marzo 2100 qualcuno dovrà aiutarlo con la corona. Poi andrà bene di nuovo fino al 2200, con un nuovo cursore per i numeri.'],
  { select: 'calProgramWheel', parts: ['calProgramWheel', 'calCenturySlide'], sources: ['klaus', 'journal', 'odetsIwc'] }),
];

/** Lessons of the 7750 that are left out or written again; the others hold for this movement too. */
const REPLACED = new Set(['anatomy', 'energy', 'crown', 'dayDate', 'comparison']);
const crown = lesson('crown', 'keyless', ['What the crown does', 'Che cosa fa la corona'], [
  'Pushed in, it winds. At the first stop it advances the calendar. At the second it sets the hands, and a lever stops the balance so that you can start on the exact second. The setting lever, held by its jumper, decides which gear the crown reaches.',
  'Premuta, carica. Al primo scatto fa avanzare il calendario. Al secondo regola le lancette, e una leva ferma il bilanciere perché tu possa ripartire al secondo esatto. Il tiretto, trattenuto dal suo scatto, decide quale ingranaggio la corona raggiunge.'],
{ crown: 1, parts: ['settingLever', 'yoke', 'rockingBar', 'settingIntermediate', 'stopLever'], sources: ['manual', 'ct19'], approximations: ['Travel of the stem and rotation of the levers are estimates.', 'La corsa dell’albero e la rotazione delle leve sono stime.'] });

const base = BASE.filter((l) => !REPLACED.has(l.id));
const split = base.findIndex((l) => l.id === 'twoTimes');
export const LESSONS: readonly LessonSpec[] = [...first, ...base.slice(0, split), crown, ...calendar, ...base.slice(split)];
