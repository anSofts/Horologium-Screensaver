# IWC 79261: le fonti e che cosa provano

[English](../../../calibres/iwc-79261/sources.md) | **Italiano**

Nulla di quanto segue è ridistribuito: i documenti sono collegati. I valori sono stati letti o misurati il 28 dicembre 2026.

## Fonti

| Id | Documento | Vale per il 79261? |
|---|---|---|
| `klaus` | [US 4,674,889](https://patents.google.com/patent/US4674889A/en), K. Klaus, 1987; stessi disegni e testo di [EP 0 191 921 B1](https://patents.google.com/patent/EP0191921B1/en), con l'originale tedesco | Sì: è il calendario del Da Vinci del 1985, che il 79261 conserva |
| `manual` | IWC, istruzioni d'uso del Da Vinci Ref. 3758, stato novembre 2003, collegate dalla [pagina prodotto](https://www.iwc.com/us-en/past-collections/da-vinci/iw375811-da-vinci-perpetual-calendar) | Sì: la Ref. IW3758 ha il calibro 79261 |
| `sheet` | [Pagina prodotto IWC IW375811](https://www.iwc.com/us-en/past-collections/da-vinci/iw375811-da-vinci-perpetual-calendar) | Sì, nomina il calibro |
| `journal` | [IWC, Putting eternity on your wrist](https://www.iwc.com/gb-en/journal/putting-eternity-on-your-wrist) | Sì, sul modulo del 1985 |
| `odetsIwc` | [W. Odets, The IWC Perpetual Calendar Mechanism, 2002](https://www.timezone.com/2002/09/24/the-iwc-perpetual-calendar-mechanism/), con un centro di assistenza autorizzato IWC | Sì: fotografie del blocco calendario del Da Vinci, descritto sul 79061 |
| `ct19`, `ct09`, … | Documenti ETA del [7750](../eta-7750/specifications.md) | Solo movimento di base |

**Escluse.** Il [video di montaggio](https://www.youtube.com/watch?v=XGZ8BCeUqyw) mostra l'Ingenieur IW344903 del 2025: un calendario successivo su un altro movimento, senza l'anno a quattro cifre. Le fotografie della [discussione su Watch Repair Talk](https://www.watchrepairtalk.com/topic/2540-servicing-iwc-da-vinci-perpetual-calendar-caliber-3750/) non sono più online; il testo dice solo che tre viti tengono il blocco del calendario. Risposte scritte da una macchina su un sito di manuali parlano di correttori nella cassa: brevetto, IWC e Odets dicono che non ce ne sono. Nel 2003 IWC ha introdotto un secondo ruotismo della luna (un giorno in 577,5 anni, secondo [SJX](https://watchesbysjx.com/2026/07/iwc-proset-perpetual-calendar.html)): non è quello del brevetto e non è modellato. Non si sa se gli ultimi esemplari del 79261 lo abbiano ricevuto.

## Documentato

- 28.800 alternanze all'ora, 39 rubini, 44 ore, arresto dei secondi (`sheet`). Una banca dati che indica 21.600 sbaglia.
- 81 pezzi nel calendario (`journal`); blocco fra due platine tenuto da quattro viti (`odetsIwc`).
- Ruota della data con 31 denti a sega, uno più lungo; disco a gradini di 48 mesi su una ruota da 48 denti; ruota dei mesi da 12 con il suo dito; ruota intermedia in due parti, dieci denti e un dente; ruote di anni e decine da dieci; stella dei giorni da 7; rapporto 8,4375 dalla stella al disco con due lune (`klaus`).
- Versi di rotazione: data oraria, disco a gradini antiorario, mese orario (`klaus`, `odetsIwc`).
- Il cursore dei secoli si sposta di 1,2 mm ogni cento anni (`journal`); porta 19, 20 e 21 (`klaus`, `odetsIwc`).
- Corona: 0 carica, 1 fa avanzare il calendario di un giorno alla volta, solo in senso orario, 2 regola le lancette e ferma il bilanciere. Nessuna correzione dalle 20:00 alle 2:00. Il calendario non può tornare indietro (`manual`).
- Giorno e secondi a ore 9, luna e contatore dei minuti a ore 12, data a ore 3, mese e contatore delle ore a ore 6, anno fra le 7 e le 8 (`manual`).
- Portando avanti le lancette, la data cambia fra le 0:00 e l'1:00 (`manual`).
- Il calendario richiede una correzione il 1° marzo 2100 (`klaus`, `journal`, `odetsIwc`).

## Misurato sulla Fig. 1 del brevetto

Gli assi di giorno, luna e mese devono stare sopra i contatori del 7750, che distano dal centro 8,05, 8,00 e 8,00 mm. Sulla tavola distano 334, 338 e 341 pixel: 42,1 px/mm, entro l'1,3 % su tre assi indipendenti. La figura è quindi in scala.

- Posizioni di tutti gli assi, delle viti e delle molle, ± 0,15 mm. Diametro del blocco 29,0 mm.
- Tacche del disco a gradini: 0,31, 0,64 e 0,95 mm per uno, due e tre giorni mancanti, nel rapporto 1 : 2 : 3; i quattro febbrai stanno a 90° l'uno dall'altro.

## Due contraddizioni, e come sono state risolte

**Il perno della leva.** I due testi, anche l'originale tedesco, dicono che la leva oscilla sull'asse 4, quello della ruota della data. La figura numera un asse 3 di cui il testo non parla mai. La freccia sul perno motore è perpendicolare alla linea dall'asse 3 (0,33, 0,94 disegnato contro 0,44, 0,90 calcolato) e non a quella dall'asse 4 (0,94, 0,35). Con il perno sul 4 un dente richiederebbe una tacca di 1,5 mm; con il perno sul 3 richiede gli 0,3 mm disegnati. Odets, sul pezzo reale, mostra il perno al posto dell'asse 3. Il testo del brevetto è sbagliato; il modello segue la figura.

**La tacca più profonda.** L'articolo di IWC dice che è quella del 29 febbraio. Brevetto, figura e fotografie concordano che sono i febbrai di 28 giorni, e il meccanismo non potrebbe funzionare altrimenti.

## Ricostruito

- Denti del ruotismo della luna. La tavola disegna 20, 48–49, 18 e 48–49 denti, che in nessun modo danno 8,4375: sono generici. Il modello ha 32, 90, 32 e 96, che danno esattamente 8,4375 e riempiono le distanze misurate.
- Comando della leva. Il brevetto non lo mostra; Odets parla di una ruota motrice del calendario nel movimento, di una leva e di una vite eccentrica. Il perno motore sta a 10,7 mm dal centro, sopra la fascia dell'anello della data del 7750, e si muove lungo di essa nel suo verso di rotazione. Anche le ore vietate e la posizione della corona sono quelle del 7750. Il modello conserva l'anello di 31 denti del 7750 senza numeri, come ruota motrice, con una leva fino alla vite eccentrica.
- Il cricchetto normale è tenuto lontano dalla ruota fino all'ultimo dente, altrimenti una tacca profonda lo farebbe saltare ogni giorno di un mese corto. La figura disegna una vite sotto il cricchetto nel posto giusto.

## Stimato

- **La fase della notte.** Che tutti gli scatti cadano fra le 0:00 e l'1:00 è documentato; i minuti no. Il ritardo di 58 minuti sul 7750 è una ricostruzione, vedi [cinematica](kinematic-analysis.md#quando-cambia).
- Spessore del blocco, 1,3 mm: il Portofino a carica manuale è spesso 3,15 mm con una base di 1,85 (`odetsIwc`). Le quote al suo interno sono una scelta del modello.
- Parti della corsa a cui passa ogni dente; forme nascoste nella figura; piedi e forma degli scatti e delle molle; linea su cui si leggono le cifre dell'anno; come IWC abbia allungato i tubi e gli alberi del 7750.
- I 31 denti della data sono disegnati simmetrici, perché lo scatto possa completare il passo; l'asola nel braccio della leva è disegnata aperta.

## Non verificato

- Che cosa IWC abbia cambiato nel 7750 oltre al calendario (IWC parla di rielaborazione; non è stato trovato un elenco). 39 rubini contro 25: il modello non dice dove siano gli altri.
