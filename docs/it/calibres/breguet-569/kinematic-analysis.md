# Breguet 569: analisi cinematica

[English](../../../calibres/breguet-569/kinematic-analysis.md) | **Italiano**

Le fonti sono in [specifications.md](specifications.md), le prove di ogni conteggio in [geometry-reconstruction.md](geometry-reconstruction.md). I versi sono visti dal quadrante.

## Dal bilanciere indietro fino al conoide

Decide lo scappamento, tutto il resto segue. A ogni alternanza la ruota di scappamento avanza di mezzo dente, il suo pignone rotola sulla ruota fissa e la gabbia procede di 1,2°. La gabbia è l'ultima ruota del ruotismo: quando si ferma lei, si ferma tutto.

| Albero | Calcolo | Giri all'ora |
| --- | --- | --- |
| Ruota di scappamento, vista dalla gabbia | 18.000 / (2 × 20) | 450 orari |
| Gabbia | 450 × 16 / 120 | **60 orari, un giro al minuto in 300 alternanze** |
| Ruota di scappamento, vista dalla platina | 450 + 60 | 510 orari |
| Seconda ruota | 60 × 14 / 120 | 7 |
| Ruota grande | 7 × 20 / 140 | 1 orario |
| Grande ruota del conoide | 1 × 18 / 144 | 1/8 antiorario |
| Albero della lancetta dei minuti | 1/8 × 144 / 18 | 1 orario |
| Ruota delle ore | 1 × 24 / 72 × 12 / 48 | 1/12 |

Il periodo della gabbia non è scritto da nessuna parte nel programma: risulta da 120, 16, 20 e dalla frequenza.

## Conoide

- **Differenziale.** La grande ruota porta un satellite da 50 e 14 denti fra il pignone dell'albero di carica (20) e la ruota del cono (36). Con `s = 20 × 14 / (50 × 36) = 0,156`, cono = grande ruota × (1 − s) + albero × s.
- **In marcia.** L'albero è trattenuto dal cricco: il cono gira 0,844 volte la grande ruota, un giro in 9,47 ore.
- **Durante la carica.** L'albero riporta indietro il cono e il satellite si appoggia sulla grande ruota nel verso di marcia. La grande ruota non torna mai indietro, perciò l'orologio conserva la spinta mentre lo si carica.
- **Catena.** Non si allunga e non slitta. Il posto di ogni maglia deriva dall'angolo del cono e dalla lunghezza della catena. È incrociata: cono e tamburo girano in versi opposti.
- **Due strade per lo stesso angolo.** L'angolo del cono deriva dagli ingranaggi e, in modo indipendente, dalla riserva e dalla catena. I test verificano che coincidano in marcia e durante la carica.
- **Braccio di leva.** La catena tira a 7,2 mm quando le molle sono deboli e a 5,2 quando sono forti. Il modello mostra questo braccio; non calcola la coppia.

## Riserva e stella d'arresto

- 50 ore sono 5,28 giri del cono; la stella ne consente 6. La pagina prodotto di Breguet riporta 55 ore, il comunicato dello Swatch Group e le recensioni 50: il modello usa 50.
- La stella ha sette posti. L'intaglio della flangia la sposta di un posto a ogni giro. A cono scarico il dito lungo punta a 84° nell'intaglio, come nella fotografia; dopo sei giri sta a 32° contro il bordo della flangia, e il cono non può proseguire. Come la flangia prenda i denti corti non si vede (ESTIMATED).
- La freccia si sposta del giro del tamburo × (1 − 54 / 80 × 3/2), circa 24° fra carico e scarico. Il fattore 3/2 è RECONSTRUCTED dalla lunghezza della scala.
- La carica completa richiede circa 112 giri di corona. Il numero dipende da un pignone dai denti ESTIMATED.

## Corona

| Posizione | Orario da fuori | Antiorario | Tourbillon |
| --- | --- | --- | --- |
| 0, inserita | carica | gira a vuoto | in marcia |
| 1, estratta | lancette indietro | lancette avanti | in marcia |

Un giro sposta le lancette di 0,73 ore, 44 minuti: 14 / 44 attraverso i rinvii, 55 / 72 alla colonna e 72 / 24 al pignone calzante. Il verso in posizione 1 è dedotto dal numero delle ruote e dal lato su cui il pignone scorrevole incontra la prima (RECONSTRUCTED). Non c'è fermo dei secondi.

## Che cosa proteggono i test

`tests/breguet569/` conta le alternanze di un giro della gabbia sul motore in marcia; segue sui solidi la ruota di scappamento attorno alla gabbia, le maglie della catena una dopo l'altra e il gancio del cono; conta 20 e 120 denti sulle ruote disegnate; confronta i solidi di tutti i 177 pezzi, con la gabbia fatta girare per intero, a corona inserita ed estratta e a conoide pieno, a metà e vuoto. Dei 24 guasti introdotti di proposito nel codice il 28 dicembre 2026 i test ne hanno scoperti 24.

## Che cosa non è simulato

La gravità, e quindi la ragione stessa del tourbillon: nessuna marcia dipende dalla posizione dell'orologio. Forze, coppia, attrito e urti. Le quattro viti d'oro non si muovono, perciò la marcia non si può cambiare. La curva Breguet è disegnata dalla forma misurata e segue le spire con una regola di disegno; il modello elastico è piano.
