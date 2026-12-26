# ETA/Valjoux 7750: piano di validazione

[English](../../../calibres/eta-7750/validation-plan.md) | **Italiano**

Non è un documento ufficiale ETA o Swatch Group. Questa pagina riporta il piano e il suo stato attuale. I test superati mostrano che il modello concorda con i propri dati e con le fonti. Non mostrano che sia identico a un movimento reale. **La validazione meccanica finale spetta al responsabile del progetto.**

**Il responsabile del progetto ha approvato la meccanica del modello il 26 dicembre 2026**, per la versione 2.0.0. L'approvazione è stata data nel complesso; la lista qui sotto resta disponibile per verifiche successive.

Stato al 26 dicembre 2026: su una copia pulita del branch, `npm test` ha eseguito **187 test in 18 file, tutti superati**, e `npm run build`, che comprende il controllo dei tipi, è riuscito.

| Gruppo | File | Test |
| --- | --- | --- |
| 7750 (`tests/eta7750`) | 8 | 96 |
| Parti comuni per più calibri | 1 | 12 |
| NH35A e simulazione comune, dalla versione 1.0.0 | 8 | 61 |

## Controlli automatici

Da eseguire con `npm run typecheck`, `npm test` e `npm run build`. "Contacts" è `qa-chronograph-contacts.test.ts`.

| Area | Controllo | Stato | File di test |
| --- | --- | --- | --- |
| Treno | velocità di tutte le ruote dai soli denti: 60/h, 1,2/h, 1/5 h, 1/h, 1/12 h, 1/24 h | superato | layout, qa-mechanics |
| Treno | numeri di denti riletti sui disegni dal controllo indipendente | superato | qa-mechanics |
| Treno | ogni ingranamento rispetta l'interasse entro il 2 %; i moduli delle due ruote concordano entro il 5 %; le ruote che ingranano sono alla stessa quota | superato | layout, geometry |
| Scappamento | 8 alternanze al secondo, 9° per alternanza, alzata di 49°, nessuna sovrapposizione fra dente e rubino | superato | engine, qa-mechanics |
| Sfere | sfere concordi con l'ora simulata e in senso orario dal quadrante | superato | engine, qa-mechanics |
| Indipendenza | il cronografo non modifica il treno del tempo; stesso risultato con qualsiasi frequenza dei fotogrammi | superato | engine |
| Cronografo | avvio, arresto, ripresa e azzeramento tramite la camma; nessuna sosta al centro da azzerato a in marcia | superato | chronograph |
| Cronografo | azzeramento in marcia senza effetto; la leva resta a più di 0,1 mm dalla camma | superato | chronograph, contacts |
| Cronografo | freno sollevato prima dell'innesto e a contatto dopo il disinnesto; non tocca la ruota quando l'AVVIO passa al centro | superato | chronograph, contacts |
| Contatori | secondi tramite i rapporti; minuti a passi; ore che si chiudono in 12 h | superato | chronograph |
| Cuori | una sola posizione di riposo, via più breve, ritorno da dieci tempi diversi | superato | chronograph |
| Arresto dei secondi, molla scarica | il cronografo si ferma con il treno e conserva lo stato | superato | engine |
| Carica | un solo verso del rotore carica; la corona carica solo in senso orario; i versi derivano dai contatti | superato | engine, qa-mechanics |
| Calendario | cicli di 31 e 7, avviso 20:00-02:00, data e giorno seguenti arrivano alle ore 3 | superato | engine, qa-mechanics |
| Geometria | nessuna sovrapposizione indesiderata nelle tre posizioni della camma, con le parti rotanti spazzate su un giro, rotore compreso | superato | geometry |
| Geometria | nessuna sovrapposizione fra tutte le parti durante le corse delle leve | coperto in parte | contacts: solo coppie risolte |
| Geometria | pignone, freno, blocco delle ore e martelli toccano i loro pezzi solo negli stati giusti | superato | contacts |
| Geometria | becchi, braccio di azzeramento, disimpegno, cuori e dito dei minuti spingono senza compenetrarsi | superato | contacts |
| Geometria | raggio sotto 15,05 mm e altezza fra appoggio del quadrante e fondello, esclusi sfere, gruppo della corona ed estremità degli assi | superato | geometry |
| Quote | lunghezze e sporgenze degli assi uguali a quelle di Z0048782 | superato | geometry |
| Vista esplosa | stesse pose a ogni grado di esplosione, nessun salto, spostamento solo lungo gli assi | superato | qa-exploded |
| Dati | 25 rubini, 28 viti, un pezzo costruito per ognuna delle 152 voci | superato | geometry, definition |
| Dati | testi e lezioni in entrambe le lingue, fonti note per le lezioni | superato | definition |
| Dati | tutte le 70 posizioni di S1 hanno un pezzo o un'esclusione dichiarata | controllato con uno script per questa pagina, nessun test | - |
| NH35A | i 61 test della versione 1.0.0 restano superati | superato | 8 file fuori da eta7750 |

Il test delle sovrapposizioni usa una griglia di 0,08 mm, quindi quelle più piccole possono sfuggire. I contatti funzionali, come denti, molle e scatti, ne sono esclusi.

## Controllo indipendente

Un controllo separato del 26 dicembre 2026 ha misurato le mesh disegnate e usato l'applicazione. Ha trovato sette difetti, da D1 a D7, nei contatti del cronografo. Sono stati corretti, e `qa-chronograph-contacts.test.ts` copre ora questi contatti:

- becchi dell'invertitore contro la camma;
- braccio della leva di azzeramento contro la camma;
- disimpegno nella sua fessura;
- doppio martello e martello delle ore sui cuori;
- dito del contatore dei minuti;
- freno mentre l'AVVIO attraversa la posizione centrale.

| Coppia | Compenetrazione massima prima | Adesso |
| --- | --- | --- |
| invertitore e camma | 0,49 mm | nessuna misurata |
| disimpegno e camma | 0,32 mm | nessuna misurata |
| martelli e cuori | non registrata a parte | sotto 0,01 mm |

I valori "prima" vengono dal registro del controllo. I valori "adesso" sono stati rimisurati per questa pagina, ogni 5 ms, in tutti e cinque i tipi di pressione. Le piccole sovrapposizioni delle coppie non risolte sono elencate nella [pagina della macchina a stati](chronograph-state-machine.md).

Il controllo ha anche premuto i pulsanti 3D con input tattile in una finestra larga 375 px. Lo ha fatto nelle viste completa, cronografo ed esplosa. Avvio, arresto, azzeramento e azzeramento inibito hanno dato gli stati attesi, e il registro non riporta errori di pagina. Erano tocchi emulati, non un telefono reale.

## Prestazioni

Misurate senza schermo (headless) in Chrome (ANGLE Metal) su Apple M4 Pro, a 1440 × 900, senza limite di fotogrammi. Tre prove per ogni caso; tempo medio per fotogramma in millisecondi.

| Modello | DPR 1 | DPR 2 | Chiamate di disegno | Triangoli, ombre comprese |
| --- | --- | --- | --- | --- |
| NH35A, versione 1.0.0 | 2,93-3,01 | 5,16-5,45 | 301 | 648.154 |
| NH35A, adesso | 2,88-2,98 | 5,32-5,45 | 301 | 648.154 |
| 7750 | 3,70-3,87 | 6,88-8,25 | 445 | 1.015.490 |

**Non sono i valori dello schermo di un utente.** Un browser headless non ha un monitor con cui sincronizzarsi, e altri computer e telefoni sono più lenti. I numeri servono solo a confrontare le versioni fra loro. L'NH35A non è diventato più lento in modo misurabile.

## Controlli visivi

| Vista | Confronto con |
| --- | --- |
| Fondello senza rotore | S1 p.20-22, S2 p.6 |
| Ponte del bariletto e ruotismo | S1 p.10, S2 p.6 n. 18 |
| Lato quadrante senza calendario | S1 p.26-28 |
| Calendario | S1 p.30-32, S2 p.7 |
| Cronografo nei tre stati | S6 fig. 1, 2, 3 |
| Contatore delle ore: fermo, in marcia, azzeramento tenuto premuto | S6 fig. 5, 6 |
| Sezione passante per il centro | disegno Z0048782 in S2 p.23, S6 fig. 4 |
| Vista esplosa | ordine di montaggio in S1 |

Stato: il controllo indipendente ha catturato per questo confronto le viste del fondello, del lato quadrante, degli stati del cronografo e del contatore delle ore. La sua cartella contiene le immagini ma nessun giudizio scritto, quindi queste righe restano aperte per il responsabile.

Il confronto è a occhio, con le fonti aperte fuori dal repository. Nessuna immagine delle fonti va aggiunta al progetto o alle sue schermate.

## Lista di controllo per il responsabile

Spuntare solo ciò che è stato visto direttamente. Annotare data, dispositivo, browser e, se si usa un movimento reale, la sua versione.

### Comportamento

- [ ] Il pulsante superiore avvia, arresta e fa ripartire dal tempo mostrato.
- [ ] Il pulsante inferiore azzera solo a cronografo fermo.
- [ ] Durante la marcia il pulsante inferiore muove la sua leva, ma camma e sfere non reagiscono.
- [ ] Dopo l'azzeramento il martello resta sui due cuori e il martello delle ore si ritira.
- [ ] Il contatore dei minuti resta fermo e poi scatta; quello delle ore si muove lentamente.
- [ ] Con la corona in posizione 3, piccoli secondi e cronografo si fermano insieme.
- [ ] Tutte le sfere girano in senso orario viste dal quadrante.
- [ ] Il rotore carica in senso orario visto dal fondello e gira libero nell'altro verso.

### Meccanica

- [ ] L'ordine delle leve in ogni pressione è credibile.
- [ ] La camma si ferma esattamente nelle sue tre tacche.
- [ ] Il pignone oscillante si inclina attorno al perno inferiore; non scorre.
- [ ] Il doppio martello poggia sui due cuori nello stesso momento.
- [ ] L'ordine di disco, cuore e ruota a frizione nel contatore delle ore concorda con S1 p.28.
- [ ] Nessun pezzo ne attraversa un altro nelle sequenze al rallentatore.

### Parti che richiedono di più l'occhio del responsabile

- [ ] **Leva di azzeramento e camma.** Il braccio spinge la camma in modo credibile da fermo e le passa davanti senza toccarla durante la marcia (0,24 mm nel modello).
- [ ] **Leve del contatore delle ore.** Martello, blocco, comando e molla. La fine della corsa del martello è semplificata, la molla non si flette, e durante la marcia il comando passa davanti al martello con soli 0,02 mm circa.
- [ ] **Molla del martello.** Quota e forma differiscono dall'ordine di montaggio ETA.
- [ ] **Quota della grande mediana.** Gira fra platina e bariletto, con il pignone della mediana sul lato quadrante della sua ruota.
- [ ] **Cambio del calendario.** Dalle 22:30 a mezzanotte nel modello; il correttore doppio non raggiunge la stella dei giorni.
- [ ] **Rapporto di carica.** Circa 177 giri del rotore per un giro del rocchetto, con cinque numeri di denti stimati.

### Punti che richiedono un movimento reale o un documento ETA

- [ ] Verso della corona per giorno e data in posizione 2.
- [ ] Denti del pignone di carica e dei pignoni nascosti della carica automatica.
- [ ] Momento in cui il dito inizia a spingere il contatore dei minuti.
- [ ] Ora in cui giorno e data iniziano e terminano il cambio.
- [ ] Forma attuale delle leve rispetto a quelle del brevetto.
- [ ] Versione attuale del disegno delle altezze delle sfere.

### Esito

- [ ] Accettato per uso didattico.
- [ ] Accettato con le note scritte sotto.
- [ ] Non accettato.

Nome, data e note:
