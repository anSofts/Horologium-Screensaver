# ETA/Unitas 6497-1: analisi cinematica

[English](../../../calibres/eta-6497-1/kinematic-analysis.md) | **Italiano**

Le fonti sono elencate in [specifications.md](specifications.md), le prove di ogni conteggio in [geometry-reconstruction.md](geometry-reconstruction.md). I versi sono visti dal quadrante.

## Treno del tempo e minuteria

| Albero | Calcolo | Giri all’ora |
| --- | --- | --- |
| Ruota di centro | un giro all’ora, porta il pignone calzante | 1 |
| Ruota mediana | 1 × 80 / 10 | 8 |
| Ruota dei secondi | 8 × 60 / 8 | 60 |
| Ruota di scappamento | 60 × 70 / 7 | 600 |
| Bilanciere | 600 × 2 × 15 | 18.000 alternanze |
| Bariletto | 1 × 12 / 88 | 0,1364, un giro in 7 h 20 min |
| Ruota di minuteria | 1 × 12 / 36 | 1/3 |
| Ruota delle ore | 1/3 × 10 / 40 | 1/12 |

La lancetta dei piccoli secondi avanza di 1,2° a ogni alternanza, cinque volte al secondo. ETA non pubblica una tabella dei denti: i conteggi sono letti sui suoi disegni. Fa eccezione la ruota di scappamento, con 15 denti contro i 18 del disegno del pezzo: [perché](geometry-reconstruction.md).

`tests/eta6497/seconds-and-escapement.test.ts` protegge questa catena. Conta i denti sui solidi disegnati (ruota di scappamento 15, suo pignone 7, ruota dei secondi 70), ne ricava 18.000 alternanze e poi misura sul modello che la ruota dei secondi fa un giro in 60 secondi con 300 alternanze.

## Carica

- **Solo a mano.** Il pignone di carica, 13 denti, muove la ruota a corona, 35, e questa il rocchetto, 56: un giro di corona dà 13/56 = 0,232 giri dell’albero del bariletto.
- **Riserva.** 52 h, il valore tipico di ETA, usano 7,09 giri del bariletto, cioè 30,5 giri di corona. Il modello ne prende 35 per la carica completa (ESTIMATED), che all’arresto lasciano un giro nella molla. I 21 giri di ETA sono un minimo.
- **Carica completa.** L’estremità esterna della molla è agganciata (RECONSTRUCTED), quindi nulla slitta: la corona si ferma. La simulazione rifiuta il giro esattamente dove la molla è piena; all’indietro la corona gira ancora.

## Messa all’ora

| Simulazione | ETA | Albero | In senso orario da fuori | In senso antiorario |
| --- | --- | --- | --- | --- |
| 0 | 1 | premuto | carica | gira a vuoto |
| 1 | 2 | estratto di 0,90 mm | lancette avanti | lancette indietro |

- Il pignone scorrevole, 10 denti, incontra il primo rinvio, 16; il gemello, 16, passa il moto alla ruota di minuteria, 36, e questa al pignone calzante, 12, che slitta sull’albero di centro. Un giro di corona sposta le lancette di 10/12 d’ora, 50 minuti.
- **Non c’è fermo dei secondi.** Ruotismo, bilanciere e piccoli secondi proseguono durante la messa all’ora. I due rinvii sono sempre ingranati con le lancette; a corona estratta lo è anche l’albero, che le lancette fanno girare lentamente.
- Premendo la corona, la lancetta dei minuti resta dove è stata lasciata. Non si allinea al secondo, come invece nei calibri che fermano il bilanciere.

## Regolazione

La freccia gira direttamente la racchetta. Le spinette accorciano o allungano la parte di spirale che lavora, e la frequenza segue la radice quadrata della rigidezza della lamina. La corsa di ±4° appartiene al modello (ESTIMATED): ETA non ne indica alcuna.

## Che cosa non è simulato

Forze, coppie, attriti, urti e gravità; la perdita d’ampiezza nelle posizioni verticali; la piccola resistenza della molla che si sente vicino alla carica completa.
