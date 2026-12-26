# ETA/Valjoux 7750: piano di validazione

[English](../../../calibres/eta-7750/validation-plan.md) | **Italiano**

Non è un documento ufficiale ETA o Swatch Group. Questo è un piano, non un resoconto. I test superati mostrano che il modello concorda con i propri dati e con le fonti. Non mostrano che sia identico a un movimento reale. **La validazione meccanica finale spetta al responsabile del progetto.**

Stato al 26 dicembre 2026: i 52 test in `tests/eta7750` sono superati (disposizione, cronografo, motore). La geometria 3D non era finita, quindi i suoi controlli sono ancora da scrivere e da eseguire.

## Controlli automatici

Da eseguire con `npm run typecheck`, `npm test` e `npm run build`.

| Area | Controllo | Stato |
| --- | --- | --- |
| Treno | velocità di tutte le ruote dai soli denti: 60/h, 1,2/h, 1/5 h, 1/h, 1/12 h, 1/24 h | presente |
| Treno | ogni ingranamento rispetta l'interasse misurato entro il 2 %; i moduli delle due ruote concordano entro il 5 % | presente |
| Scappamento | 8 alternanze al secondo, 9° della ruota di scappamento per alternanza | presente |
| Sfere | ore, minuti e piccoli secondi concordi con l'ora simulata | presente |
| Indipendenza | il cronografo non modifica il treno del tempo; stesso risultato con qualsiasi frequenza dei fotogrammi | presente |
| Cronografo | avvio, arresto, ripresa e azzeramento tramite la camma; da azzerato a in marcia senza sosta al centro | presente |
| Cronografo | l'azzeramento durante la marcia non ha effetto su tempo, camma o martello | presente |
| Cronografo | freno sollevato prima dell'innesto, freno a contatto dopo il disinnesto | presente |
| Contatori | secondi tramite i rapporti; minuti a passi; ore che si chiudono in 12 h | presente |
| Cuori | una sola posizione di riposo; ritorno per la via più breve | presente |
| Arresto dei secondi, molla scarica | il cronografo si ferma con il treno e conserva lo stato | presente |
| Carica | un verso del rotore carica, l'altro è libero; la corona carica solo in senso orario | presente |
| Calendario | giorno e data avanzano, cicli di 31 e 7, avviso 20:00-02:00 | presente |
| Geometria | nessuna sovrapposizione indesiderata nelle tre posizioni della camma e durante le corse | da fare |
| Geometria | il rotore non tocca ponti e martello in un giro completo | da fare |
| Geometria | il pignone oscillante tocca la ruota del cronografo solo in marcia | da fare |
| Geometria | freno, blocco e martelli toccano i loro pezzi negli stati giusti | da fare |
| Geometria | ingombro entro Ø 30,00 mm e 7,90 mm, esclusi quadrante e sfere | da fare |
| Quote | altezze delle sfere uguali a quelle di Z0048782 | da fare |
| Dati | tutte le 70 posizioni di S1 hanno un pezzo o un'esclusione dichiarata; ogni pezzo ha un grado di affidabilità | da fare |
| Dati | fonti, testi e lezioni presenti in entrambe le lingue | da fare |
| NH35 | i test esistenti dell'NH35 restano superati | a ogni modifica |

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
