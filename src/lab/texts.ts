import type { LocalizedText } from '../data/types';
import type { ContactKind, EscapementOrgan, EscapementPhase } from '../simulation/Escapement';
import type { Kind } from './present';

const t = (en: string, it: string): LocalizedText => ({ en, it });

export const TEXT = {
  title: t('Escapement lab — Horologium', 'Laboratorio degli scappamenti — Horologium'),
  heading: t('Escapement lab', 'Laboratorio degli scappamenti'),
  intro: t('Two escapements side by side, each a real part of a Horologium movement: the same models, engines and phases as on the pages of the calibres.', 'Due scappamenti affiancati, ciascuno parte reale di un movimento di Horologium: stessi modelli, motori e fasi delle pagine dei calibri.'),
  language: t('Language', 'Lingua'),
  standIn: t('The Co-Axial escapement of the Omega 8800 is not in Horologium yet. Until it is, the second side shows the Swiss lever escapement of the {name}.', 'Lo scappamento Co-Axial dell’Omega 8800 non è ancora in Horologium. Fino ad allora il secondo lato mostra lo scappamento ad ancora svizzera del calibro {name}.'),
  loading: t('Building the movements…', 'Costruzione dei movimenti…'),
  noWebgl: t('This page needs WebGL 2, which is not available in this browser.', 'Questa pagina richiede WebGL 2, non disponibile in questo browser.'),
  failed: t('The movements could not be loaded. Reload the page.', 'Non è stato possibile caricare i movimenti. Ricarica la pagina.'),
  lost: t('The browser has lost the 3D context. Reload the page.', 'Il browser ha perso il contesto 3D. Ricarica la pagina.'),
  play: t('Play', 'Avvia'),
  pause: t('Pause', 'Pausa'),
  step: t('Next change of phase', 'Prossimo cambio di fase'),
  restart: t('Restart', 'Ricomincia'),
  compare: t('Compared at', 'Confronto a'),
  equalPhase: t('Equal phase', 'Fase uguale'),
  equalTime: t('Equal time', 'Tempo uguale'),
  speed: t('Slow motion', 'Rallentatore'),
  times: t('{n} times slower', '{n} volte più lento'),
  phaseNote: t('Equal phase: both are placed at the same fraction of their own oscillation. This is not the same time: the one with the other frequency is slowed by a different factor.', 'Fase uguale: entrambi sono posti alla stessa frazione della propria oscillazione. Non è lo stesso tempo: quello con l’altra frequenza è rallentato di un fattore diverso.'),
  timeNote: t('Equal time: each runs at its native frequency, both slowed by the same factor.', 'Tempo uguale: ciascuno va alla propria frequenza, entrambi rallentati dello stesso fattore.'),
  native: t('Native frequency {hz} Hz, {vph} vibrations an hour', 'Frequenza nativa {hz} Hz, {vph} alternanze all’ora'),
  shown: t('shown {n} times slower', 'mostrato {n} volte più lento'),
  lever: t('Swiss lever escapement', 'Scappamento ad ancora svizzera'),
  coaxial: t('Co-Axial escapement', 'Scappamento Co-Axial'),
  open: t('Open the {name}', 'Apri il calibro {name}'),
  view: t('3D view of the {kind} of the {name}. Arrow keys turn it, Home brings it back.', 'Vista 3D: {kind} del calibro {name}. Le frecce la ruotano, Inizio la riporta com’era.'),
  line: t('Phases of one oscillation, {name}', 'Fasi di un’oscillazione, {name}'),
  lineNote: t('Each line is one oscillation of two vibrations. The shortest phases are drawn wider than they last. Click a phase to go to it. Foot of each phase: white unlocking, blue indirect impulse, orange direct impulse.', 'Ogni linea è un’oscillazione di due alternanze. Le fasi più brevi sono disegnate più larghe della loro durata. Fai clic su una fase per andarci. Base di ogni fase: bianco disimpegno, blu impulso indiretto, arancione impulso diretto.'),
  energy: t('Way of the energy', 'Percorso dell’energia'),
  nothing: t('Nothing is passed on in this phase.', 'In questa fase non passa energia.'),
  direct: t('Direct impulse: from the wheel to the balance', 'Impulso diretto: dalla ruota al bilanciere'),
  indirect: t('Indirect impulse: through the lever', 'Impulso indiretto: attraverso l’ancora'),
  contacts: t('Contact surfaces', 'Superfici di contatto'),
  noContacts: t('No surfaces touch: the wheel is free.', 'Nessuna superficie si tocca: la ruota è libera.'),
  now: t('{name}: {phase}', '{name}: {phase}'),
  unchanged: t('{name}: no change', '{name}: invariato'),
  markNote: t('In the views: blue parts pass the energy on, copper parts only touch. Numbered marks show where the drawn outlines meet.', 'Nelle viste: le parti blu trasmettono l’energia, quelle color rame toccano soltanto. I segni numerati indicano dove i profili disegnati si incontrano.'),
  differences: t('How the two escapements differ', 'In che cosa differiscono i due scappamenti'),
  impulses: t('Impulses of the {name}, as the model describes them', 'Impulsi del calibro {name}, come li descrive il modello'),
  note: t('The model is kinematic: forces, impacts, friction and oil are not computed, and no performance is compared. Independent educational project, not affiliated with the makers of these movements.', 'Il modello è cinematico: non calcola forze, urti, attriti né lubrificazione, e non confronta prestazioni. Progetto didattico indipendente, non affiliato ai produttori di questi movimenti.'),
} as const;

export const ORGAN_NAMES: Readonly<Record<EscapementOrgan, LocalizedText>> = {
  wheel: t('Escape wheel', 'Ruota di scappamento'),
  impulseWheel: t('Small crown of the co-axial wheel', 'Corona piccola della ruota co-assiale'),
  entryStone: t('Entry stone', 'Levata d’entrata'),
  exitStone: t('Exit stone', 'Levata d’uscita'),
  leverStone: t('Impulse stone of the lever', 'Levata d’impulso dell’ancora'),
  lever: t('Pallet lever', 'Ancora'),
  rollerJewel: t('Impulse jewel', 'Ellisse'),
  rollerStone: t('Impulse stone of the roller', 'Levata d’impulso del disco'),
  balance: t('Balance', 'Bilanciere'),
};

export const CONTACT_NAMES: Readonly<Record<ContactKind, LocalizedText>> = {
  locked: t('locked: pressed together, at rest', 'bloccato: premuti, fermi'),
  sliding: t('sliding: one runs along the other', 'strisciante: una scorre sull’altra'),
  engaging: t('engaging: they meet almost along the line of the push, with little sliding', 'in presa: si incontrano quasi lungo la linea della spinta, con poco strisciamento'),
};

const LOCK = t('A tooth rests against a stone of the lever and the wheel stands still, while the balance swings free of the lever.', 'Un dente è appoggiato a una levata dell’ancora e la ruota è ferma, mentre il bilanciere oscilla libero dall’ancora.');
const UNLOCK = t('The balance comes back, its impulse jewel moves the lever and the stone draws away from the tooth. The energy goes from the balance to the lever.', 'Il bilanciere ritorna, l’ellisse muove l’ancora e la levata si sfila dal dente. L’energia va dal bilanciere all’ancora.');
const DROP = t('Nothing holds the wheel: it turns freely for a moment, until one of its teeth meets the next stone.', 'Nulla trattiene la ruota: gira libera per un istante, finché un suo dente incontra la levata seguente.');
const LEVER_IMPULSE = t('The wheel drives the stone: the lever turns and its fork pushes the impulse jewel of the balance.', 'La ruota spinge la levata: l’ancora ruota e la sua forchetta spinge l’ellisse del bilanciere.');

export const PHASE_TEXT: Readonly<Record<EscapementPhase, LocalizedText>> = {
  lockEntry: LOCK, lockExit: LOCK, unlockEntry: UNLOCK, unlockExit: UNLOCK, dropEntry: DROP, dropExit: DROP, dropDirect: DROP, dropIndirect: DROP, impulseEntry: LEVER_IMPULSE, impulseExit: LEVER_IMPULSE,
  impulseDirect: t('A tooth of the escape wheel pushes the impulse stone on the roller: the energy reaches the balance without passing through the lever.', 'Un dente della ruota di scappamento spinge la levata d’impulso sul disco: l’energia arriva al bilanciere senza passare per l’ancora.'),
  impulseIndirect: t('A tooth of the small crown pushes the impulse stone of the lever, and the lever passes the push to the balance through its fork.', 'Un dente della corona piccola spinge la levata d’impulso dell’ancora, e l’ancora passa la spinta al bilanciere attraverso la forchetta.'),
};

/** The mechanical differences, one paragraph each. */
export const DIFFERENCES: readonly LocalizedText[] = [
  t('In both, a lever locks the escape wheel between one tooth and the next, and the balance unlocks it in each vibration. What differs is the way the push comes back to the balance.', 'In entrambi un’ancora blocca la ruota di scappamento tra un dente e l’altro, e il bilanciere la sblocca a ogni alternanza. Cambia la strada con cui la spinta torna al bilanciere.'),
  t('Swiss lever: one escape wheel and two stones on the lever, which both lock and receive the impulse. Both impulses are indirect: wheel, stone, lever, impulse jewel, balance.', 'Ancora svizzera: una ruota di scappamento e due levate sull’ancora, che bloccano e ricevono l’impulso. Entrambi gli impulsi sono indiretti: ruota, levata, ancora, ellisse, bilanciere.'),
  t('Co-Axial: two crowns of teeth on one arbor, a large and a small one; a third stone on the lever and an impulse stone on the roller. One vibration gets a direct impulse, from the large crown to the balance; the other an indirect one, from the small crown through the lever.', 'Co-Axial: due corone di denti sullo stesso asse, una grande e una piccola; una terza levata sull’ancora e una levata d’impulso sul disco. Un’alternanza riceve un impulso diretto, dalla corona grande al bilanciere; l’altra uno indiretto, dalla corona piccola attraverso l’ancora.'),
  t('On sliding: in the Swiss lever a tooth runs along the inclined end of the stone during the whole impulse. In the Co-Axial the tooth pushes on a face that points to the axis on which it turns, and in the model it moves along it by about five hundredths of a millimetre at most. Sliding remains at the locking stones and in the fork, and Omega does have the teeth oiled. No independent measurement that compares the two was found, so none is quoted.', 'Sullo strisciamento: nell’ancora svizzera il dente corre lungo l’estremità inclinata della levata per tutto l’impulso. Nel Co-Axial il dente spinge su una faccia rivolta verso l’asse attorno a cui gira, e nel modello vi scorre al massimo di circa cinque centesimi di millimetro. Lo strisciamento resta sulle levate di riposo e nella forchetta, e Omega fa comunque lubrificare i denti. Non è stata trovata alcuna misura indipendente che confronti i due, quindi non se ne cita nessuna.'),
];

export const KIND_NAME: Readonly<Record<Kind, LocalizedText>> = { lever: TEXT.lever, coaxial: TEXT.coaxial };
