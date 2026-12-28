# IWC 79261: cinematica del calendario

[English](../../../calibres/iwc-79261/kinematic-analysis.md) | **Italiano**

Ruotismo, cronografo e carica sono quelli del [7750](../eta-7750/kinematic-analysis.md). Questa pagina segue il calendario, dalla ruota delle ore al secolo. I versi sono visti dal quadrante. Prove di ogni valore: [fonti](sources.md).

## Nessun calendario nel programma

Il motore non ha una tabella dei mesi né una regola per gli anni bisestili. Le funzioni di calendario del computer sono usate in due soli posti: per leggere il giorno del dispositivo quando il calendario viene **regolato**, come fa un orologiaio, e nei test, come riferimento indipendente. Dopo, ogni indicazione è letta dalla posizione di una ruota.

## La catena

| Da | A | Come |
| --- | --- | --- |
| Ruota delle ore | ruota conduttrice della data | 80/32 e 12/60: un giro in 24 h |
| Il suo dito, o il correttore della corona | anello motore | 31 denti, uno al giorno |
| Anello motore | leva 5 | dente in rilievo, leva motrice, vite eccentrica 2 |
| Leva 5 | ruota della data | cricchetto 14, e cricchetto 19 alla fine dei mesi corti |
| Dente lungo della ruota della data | disco a gradini | 1 dente su 48, una volta al mese |
| Disco a gradini | ruota dei mesi | 48/12 |
| Dito della ruota dei mesi | anello degli anni | 1 dente su 10, una volta l'anno |
| Dente singolo della ruota intermedia | anello delle decine | 1 dente su 10, in dieci anni |
| Dito dell'anello delle decine | cursore dei secoli | 1,2 mm, in cento anni |
| Leva 5 | stella dei giorni | 1 dente su 7 |
| Stella dei giorni | disco della luna | 32/90 e 32/96: 1/8,4375 |

Movimento e corona spingono lo stesso anello, quindi fanno al calendario la stessa cosa. Per questo le ore vietate sono quelle del 7750.

## Una notte

La posizione della leva si conta in denti della ruota della data prima della fine della corsa. Il comando fa sempre la corsa intera, 4,15 denti. La leva vi si unisce da dove il tastatore l'ha lasciata ricadere: 1,1 denti per un mese di 31 giorni, uno in più per ogni gradino di profondità.

| Gradino sotto il tastatore | Profondità | Mesi |
| --- | --- | --- |
| Raggio pieno | 0 | 28 di 31 giorni |
| Prima tacca | 0,3 mm | 16 di 30 giorni |
| Seconda | 0,6 mm | febbraio di 29 giorni |
| Terza | 0,9 mm | 3 febbrai di 28 giorni |

Gli eventi di una notte arrivano sempre in quest'ordine:

1. fino a tre **denti supplementari**. Ognuno passa solo se la tacca è abbastanza profonda e il gradino della camma a chiocciola sta davanti al cricchetto 19, cosa che accade l'ultimo giorno di quel mese e in nessun altro;
2. la **stella dei giorni**;
3. l'**ultimo dente**, con il cricchetto 14. Se è quello lungo, trascina disco a gradini, mese, anno, decina e secolo, uno dopo l'altro;
4. il **rilascio**: la leva ricade, e il tastatore si posa sul gradino del nuovo mese.

Un cricchetto solleva lo scatto per tre quarti di dente, poi lo scatto completa il passo. Nulla si muove all'indietro: quando si riportano indietro le lancette i cricchetti scivolano, e la mezzanotte seguente fa avanzare di nuovo il calendario. È quello che fa l'orologio reale, ed è il motivo per cui IWC dice di regolarlo in avanti.

## Perché è giusto a ogni velocità

`PerpetualCalendar` è una sorgente di eventi per `EventTrain`: riceve la posizione dell'anello e passa ogni evento fino a quella, in ordine, anche se un fotogramma contiene molte notti. Il suo stato non dipende dal numero di chiamate, dalla velocità o dai fotogrammi. Vedi [Time Warp](../../TIME_WARP.md).

## Quando cambia

**L'istante è una scelta del modello.** Non è misurato su un orologio e IWC non lo pubblica: il manuale della Ref. 3758 dice solo che, quando la data cambia, le lancette stanno fra le 0:00 e l'1:00. Qui la data nuova c'è alle **0:00:01**, per decisione del proprietario del progetto, perché un cambio verso la fine di quell'ora sembrava un difetto.

| | Che cosa succede |
| --- | --- |
| Dalle 22:30 alle 0:00:00 | L'anello è caricato piano, per il primo quinto del suo passo. La leva motrice lo segue; prima della fine di un mese corto vi si unisce la leva principale e la ruota della data risale il suo scatto |
| 0:00:00 | L'anello è lasciato andare |
| Dalle 0:00:00 alle 0:00:01 | Denti supplementari, giorno, ultimo dente, in quest'ordine e a ritmo uniforme: a fine febbraio la lancetta percorre 29, 30 e 31 in un secondo |
| 0:00:01 | L'ultimo dente è passato, con mese, anno e secolo quando tocca a loro. Poi la leva ricade |

- **Che cosa è imposto e che cosa no.** Nel programma è scritto solo il moto dell'anello nel tempo (`CHANGE` in `data/layout.ts`). Quali denti passano, quanti e in che ordine viene ancora da tacca, camma e leve.
- **Che cosa costa.** Nel [7750](../eta-7750/kinematic-analysis.md) anello e saltarello seguono un'altra legge, una spinta più lunga e uno scatto che finisce a mezzanotte. Il 7750 non è toccato. È stata provata una versione con la legge del 7750, solo più tardi: teneva ogni scatto dentro l'ora, ma il cambio normale arrivava alle 0:57:39.
- Le lancette stanno sulle alternanze del bilanciere, quindi l'istante si legge a un ottavo di secondo.

## La luna

Il disco si regola con un almanacco: la luna nuova media del 6 gennaio 2000, 18:14 UTC, e lunazioni di 29,530588 giorni. La luna vera può distare 14 ore da quella media. La ruota si può mettere solo su denti interi, di 0,615 giorni, quindi la partenza è esatta entro 7,4 ore. Da lì in poi la muovono solo le ruote: 59,0625 giorni per un giro con due lune, 29,53125 per una lunazione.

## Controlli

| Controllo | Risultato |
| --- | --- |
| Ogni giorno dal 1° gennaio 1901 al 28 febbraio 2100 rispetto al calendario gregoriano: data, mese, anno, giorno | 72.742 su 72.742 |
| 29 febbraio 2100, e il giorno di ritardo che segue | come nell'originale |
| Notti con 1, 2, 3 e 4 denti, dente per dente | in ordine |
| Cambio di anno, decina e secolo; fine del cursore | giusto |
| Lo stesso tempo in un passo, in migliaia, a 3600× e a 86400× con quattro durate di fotogramma | stesso stato |
| Istanti di ogni scatto in sei notti | tutti dopo le 0:00:00, l'ultimo alle 0:00:01 entro un'alternanza |
| La stessa notte a 1×, 3600× e 86400×, confrontata ogni 150 s e, durante il cambio, ogni 0,05 s | stesse indicazioni; ruote e leve entro 1e-6 |
| Quattro anni attraverso l'intero movimento, dallo scappamento | 1.461 giorni su 1.461 |
| Corona: giorni interi, solo in avanti, attraverso la fine di febbraio | giusto |
| Cronografo in marcia o no | nessun effetto sul calendario, né del calendario su di esso |
| Ingranamenti rispetto ai loro denti, su 41 giorni | sotto 1e-7 rad |
| Interferenze in dieci istanti di alcune notti, griglia di 0,08 mm | nessuna oltre 0,005 mm³ fuori dai contatti, 0,01 nei contatti |
| Tastatore sul gradino di ognuno dei 48 mesi | entro 0,08 mm |

Quello che fanno i contatti fra gli istanti esaminati è stato guardato sullo schermo, non misurato.
