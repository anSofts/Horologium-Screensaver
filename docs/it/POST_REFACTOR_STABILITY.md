# Stabilità dopo il refactoring

[English](../POST_REFACTOR_STABILITY.md) | **Italiano**

Quattro punti emersi da una revisione di tutto il codice il 27 dicembre 2026, dopo il passaggio dei tre calibri a una sola base del motore. I primi due erano già nella versione 2.2.0. Meccanica, riferimenti salvati e layout non sono stati toccati.

## 1. Interfaccia e motore in disaccordo dopo un passo singolo

**Causa.** Il comando segnava l'applicazione come in pausa e solo dopo interpellava il motore, che rifiuta il passo con la corona in posizione 2 o la molla scarica. L'orologio interno del motore restava attivo: rimessa la corona, il movimento ripartiva mentre l'interfaccia diceva «In pausa».

**Modifica.** Il motore risponde se ha accettato il passo. `src/state/transport.ts` copia dal motore lo stato di marcia o pausa dopo ogni comando, e l'applicazione lo ripete a ogni fotogramma. Un passo rifiutato non cambia nulla e mostra l'avviso già esistente con il motivo.

**Test.** `tests/transport.test.ts`: 45 test, su ogni calibro con tre posizioni della corona, molla carica o scarica, in marcia o in pausa; pausa, otto passi e ripresa; corona estratta durante un passo. Nel browser `TRA`, `TRE` e `TRS` premono i pulsanti reali.

## 2. L'elenco dei componenti scorreva sotto il puntatore

**Causa.** L'elenco segnava la scelta come propria mentre dava il comando, ma lo stato annuncia i cambiamenti un attimo dopo, quando il segno era già stato tolto. Una riga tagliata dal bordo veniva quindi portata in vista, come se fosse stata scelta sul modello.

**Modifica.** Il segno è il componente scelto e dura fino all'annuncio. La tappa del tasto Tab segue ancora ogni scelta.

**Test.** Da `LST-1` a `LST-5`, con puntatore e tasti reali: righe tagliate ai due bordi, componente scelto altrove, 40 righe con la freccia, Invio.

## 3. Test oltre il tempo massimo

**Causa.** Non è codice lento. I tre test falliti durano da 0,8 a 1 s da soli e fino a 8 s nella suite. Si sommano due effetti: un processo per ogni core, tutti a risolvere geometrie insieme, e ciò che il computer sta facendo d'altro. La stessa suite ha richiesto 9 s e, pochi minuti prima, 21 s.

**Modifica.**

- *Infrastruttura.* I processi passano da uno per core al 60 %: su 14 core il tempo totale è lo stesso e i test più lunghi durano la metà. I test che da soli superano circa 0,3 s hanno un limite di 30 s, che serve soltanto a fermare un blocco (`tests/helpers/limits.ts`). Quelli leggeri restano a 5 s.
- *Prestazioni.* `tests/performance` misura fotogrammi del motore, costruzione dei movimenti e intersezioni. Gira dopo gli altri test, uno alla volta, e confronta con un calcolo fisso invece di contare i secondi. Le soglie sono il doppio del costo misurato, che varia del 5 % tra un'esecuzione e l'altra e fino al 30 % con tutti i core occupati.

## 4. HIS-4 dipendeva dai tempi del browser

**Causa.** Il controllo chiedeva tre passi della cronologia in 60 ms e se li aspettava tutti. Un browser occupato per 60 ms scarta l'ultimo: succede anche su una pagina vuota, senza Horologium.

**Modifica.** Ora ogni passo parte quando il browser ha annunciato il precedente, e il controllo registra che in quel momento un calibro si stava davvero caricando. `HIS-4a` verifica che un calibro abbandonato non ricompaia più tardi, `HIS-4b` che vinca l'ultimo passo. `HIS-7` conserva i passi veloci, ma chiede soltanto che il calibro sia quello dell'indirizzo.

## I nuovi test vedono un difetto?

Ogni difetto è stato introdotto apposta in una copia separata.

| Difetto | Rilevato da |
|---|---|
| Interfaccia in pausa senza interpellare il motore | 12 test di `transport.test.ts`, `TRA` e `TRE` sui tre calibri |
| Elenco che scorre sempre | `LST-1`, `LST-2` |
| Un caricamento abbandonato arriva fino in fondo | `HIS-4a`, `HIS-4b` |
| Tornare al calibro mostrato non annulla il caricamento | `HIS-4a`, `HIS-4b` |
| La pagina ignora avanti e indietro | da `HIS-1` a `HIS-4b` |
| Motore circa 2,7 volte più lento | le tre soglie del motore |

`HIS-7` non vede nessuno di questi difetti: è una prova di sforzo, non una dimostrazione.

## Risultati

Apple M4 Pro, Node 20.20.2, Chrome 159, su una copia pulita del branch.

| Controllo | Esito |
|---|---|
| `npm test` | 321 su 321, tre volte di fila e una con altri 14 processi che occupavano tutti i core |
| Riferimenti salvati dei tre calibri | 12 su 12, file invariati |
| `npm run validate` | 116 PASS, 1 NOT TESTED, report invariato |
| `npm run validate:pages` | 60 su 60, due volte |
| Screensaver su questo codice | 10 test su 10, build riuscita |

## Limiti

- Le soglie sono state misurate su un solo computer. Un processore molto diverso può richiederne di nuove.
- Un rallentamento sotto circa il doppio del costo non viene segnalato.
- I controlli nel browser usano solo Chrome, con telefoni simulati.
- Lasciati apposta come erano: le [due differenze dell'NH35A](ENGINE_FOLLOW_UPS.md), la piccola area 3D sui telefoni in orizzontale e il codice inutilizzato.
