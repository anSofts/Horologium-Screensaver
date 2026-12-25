# Verifiche

[English](../VALIDATION.md) | **Italiano**

Eseguite il 25 dicembre 2026 su Apple M4 Pro, Node 20.20.2, in un browser Chromium.

## Automatiche

| Controllo | Esito |
| --- | --- |
| `npm run typecheck` (TypeScript strict) | nessun errore |
| `npm test` | 61 test superati su 61 |
| `npm run build` | riuscita: 956 kB di JavaScript, 254 kB compressi |

I test coprono:

- **Cinematica (24)**: rapporti, frequenza, versi, denti affacciati ai vani, sfere, indipendenza dai fps, corona, calendario, riserva, rotore.
- **Scappamento (7)**: 3 Hz, 12° per alternanza, ordine delle fasi, continuità, passo singolo.
- **Geometria (12)**: riferimenti, 24 rubini, denti, interassi entro 0,05 mm, moduli entro il 4 %, ingombri TMI, intersezioni, parti isolate, posizioni della corona.
- **Ancora e rubini (4)**: proporzioni dei rubini, corpo unico, denti che toccano i rubini senza attraversarli, passaggio del rubino d'impulso nella forchetta.
- **Sfere (2)**: ore, minuti e secondi concordi con l'ora simulata, anche dopo la regolazione con la corona.
- **Ora di sistema (5)**: lettura dell'ora, tre sfere e data, passaggio di mezzanotte, ritorno da una pagina sospesa, pausa.
- **Visibilità (1)**: quadrante e singole sfere si nascondono e ricompaiono.
- **Applicazione (6)**: ricomposizione esatta dell'esploso, fasi di smontaggio, modalità, chiavi delle traduzioni, assenza di cicli fra i moduli, simulazione indipendente dal rendering.

Le intersezioni sono cercate con colonne di 0,08 mm e parti rotanti spazzate: sovrapposizioni più piccole possono sfuggire.

## Visive

Controllate con schermate: le dodici modalità (treno del tempo e raggi X da una pagina di prova senza interfaccia, con la stessa scena 3D), le sezioni sui tre assi, il tour completo, entrambe le lingue, etichette, impostazioni, larghezza da computer e layout stretto.

| Prova | Risultato |
| --- | --- |
| Corona in posizione 2, 5,72 giri orari | da 10:08 a 16:14, pari a 64 min per giro |
| Ora di sistema | orologio dell'app uguale a quello del Mac al secondo, data 25; confermato dopo pausa, rallentatore e visita guidata |
| Passaggio di mezzanotte a 60× | data da 1 a 2 |
| Correzione rapida alle 23:55 | avviso mostrato |
| Vista fondello contro disegno TMI | stessa disposizione di ruote, ponti, viti e segni di regolazione (confronto a occhio) |
| Build statica servita sotto `/horologium/` | si avvia e le dodici modalità si aprono |
| Console della build statica | nessun errore |
| Fluidità con pannello visibile | circa 120 fps in tutte le modalità misurate, 1440 × 900 e layout stretto |

Con la pagina in secondo piano il browser rallenta i fotogrammi: quei valori non sono indicativi.

## Difetti trovati e corretti

- 73 sovrapposizioni fra parti nella prima verifica geometrica. Restano solo i contatti funzionali.
- Tratteggio a macchie nella sezione orizzontale.
- Parte selezionata che copriva la modalità successiva.
- Vista esplosa tagliata al bordo.
- Freccia della data sopra i numeri.
- Rubini dell'ancora troppo corti e larghi, e tallone dei denti di scappamento più basso del becco. Rifatti sul disegno TMI.

## Prove del responsabile del progetto

Il responsabile ha provato con successo l'applicazione su più dispositivi. Modelli e browser non sono stati registrati, quindi non sostituiscono la matrice mancante qui sotto.

## Non verificato in modo documentato

- Safari, Firefox, dispositivi touch reali e lettori di schermo.
- Schede grafiche lente: la risoluzione adattiva è stata provata solo con tempi simulati.
- Schermo intero, movimento ridotto e ripristino del contesto grafico nell'app finale. Il ripristino è stato provato solo sullo strato di rendering.
- Confronto con un movimento reale.
