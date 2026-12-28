# Miyota 9075: analisi cinematica

[English](../../../calibres/miyota-9075/kinematic-analysis.md) | **Italiano**

Le fonti sono in [specifications.md](specifications.md), le prove di ogni conteggio in [geometry-reconstruction.md](geometry-reconstruction.md). I versi sono visti dal quadrante.

## Un ruotismo, due ore

| Albero | Calcolo | Giri all'ora |
| --- | --- | --- |
| Ruota di centro | muove il pignone della mediana | 1 |
| Ruota mediana | 1 × 60 / 10 | 6 |
| Ruota dei secondi | 6 × 90 / 9 | 60 |
| Ruota di scappamento | 60 × 84 / 7 | 720 |
| Bilanciere | 720 × 2 × 20 | 28.800 alternanze |
| Bariletto | 1 × 15 / 96 | 0,156, un giro in 6 h 24 min |
| Ruota conduttrice della calzante | 6 × 10 / 60 | 1 |
| Ruota delle ore, **ora di casa** | 1 × 14 / 35 × 10 / 48 | 1/12 |
| Lancetta delle 24 ore, ora di casa | 1/12 × 48 / 24 × 15 / 60 | 1/24 |
| Ruota a stella, **ora locale** | tenuta sulla ruota delle ore da stella e scatto | 1/12 |
| Ruota della data, ora locale | 1/12 × 36 / 18 × 12 / 48 | 1/24 |

Ruota delle ore e ruota a stella girano insieme finché la corona non muove la seconda. Minuti, secondi e lancetta delle 24 ore dipendono dalla prima, lancetta delle ore e data dalla seconda. Il programma non corregge nessuna lancetta: quella delle ore si sposta perché si è spostata la stella.

## Il salto di un'ora

- La stella ha 12 punte: una tacca vale 30° della lancetta delle ore, cioè un'ora.
- In posizione B la corona arriva alla ruota a stella attraverso il rinvio e tre correttori sempre ingranati. Un giro vale 12/36 di giro della lancetta: **quattro ore**.
- L'angolo dello scatto non è una formula. È risolto sui contorni di becco e stella: la molla chiude lo scatto fin dove la stella lo permette. Oltre la punta, a mezza tacca, la molla prende il comando e trascina lancetta, correttori e albero di carica.
- Con la corona in B anche il movimento in marcia fa girare l'albero, un giro ogni quattro ore.

## La data

La ruota della data gira in senso antiorario dentro il disco e lo spinge nello stesso verso. Lo dicono due fatti indipendenti: il numero degli ingranaggi e i fianchi ripidi dei denti sulla tavola, rivolti in senso orario.

- **In avanti.** La posizione del disco è risolta dal contatto fra dito e dente. Il dito incontra il dente verso le 21:55 dell'ora locale e lo porta alla cresta dello scatto poco prima di mezzanotte; lo scatto completa il passo.
- **All'indietro.** Il dito è rigido e riporta indietro il disco. Miyota indica che la data ritorna fra le 21:00 e mezzanotte; il modello la fa tornare alle 21:00, con moto uniforme fino a quel punto (approssimazione: è risolto solo il contatto in avanti).

## Carica

- **Corona.** 18 → 18 → 13 → 24, 15 → 50: un giro dà 18/24 × 15/50 = 0,225 giri del rocchetto. I 40 giri indicati da Miyota per la carica completa sono 9 giri dell'albero; 42 ore ne usano 6,56, pari a 29,2 giri di corona.
- **Rotore.** 51 → 46, 18 → 37 | 10 → 26, 8 → 37 → 35, 8 → 50: circa 132 giri del rotore per uno del rocchetto. Carica in senso orario visto dal fondello; nell'altro verso la ruota superiore dell'invertitore gira a vuoto.
- **Le due cariche non si disturbano.** Quando carica il rotore, la prima ruota scorrevole esce dall'ingranamento, e corona e albero restano fermi. La sua corsa è ESTIMATED (0,7 mm).
- **Carica completa.** L'estremità esterna della molla slitta (RECONSTRUCTED).

## Corona

| Posizione | Albero | Orario da fuori | Antiorario | Secondi |
| --- | --- | --- | --- | --- |
| A | inserito | carica | gira a vuoto | in marcia |
| B | estratto di 0,43 mm | lancetta delle ore indietro, 4 h a giro | lancetta delle ore avanti | in marcia |
| C | estratto di 0,87 mm | tutte le lancette indietro | tutte le lancette avanti | fermati dalla leva di arresto |

In C un giro vale 12/14 d'ora, 51 minuti. Lancetta delle ore e lancetta delle 24 ore mantengono la loro differenza.

## Che cosa proteggono i test

`tests/miyota9075/` misura i giri di ogni albero sul motore in marcia; segue becco e stella per salti interi, e dito e dente durante il cambio della data, sulle forme disegnate; confronta i solidi di tutti i 126 pezzi nelle tre posizioni della corona e mentre carica il rotore. Dei 24 guasti introdotti di proposito nel codice il 28 dicembre 2026 (denti, assi, versi, contatti, tasche) i test ne hanno scoperti 24.

## Che cosa non è simulato

Forze, coppia, attrito, urti e gravità sul bilanciere; la forza elastica degli scatti; il gioco delle lancette.
