# ETA 2824-2: analisi cinematica

[English](../../../calibres/eta-2824-2/kinematic-analysis.md) | **Italiano**

Le fonti sono elencate in [specifications.md](specifications.md). I versi sono visti dal quadrante.

## Numeri di denti

ETA non pubblica una tabella dei denti. I conteggi vengono dall'adattamento di una funzione periodica al contorno vettoriale di ogni ruota di S1, su tutta la circonferenza. I pignoni piccoli sono stati contati a occhio su ingrandimenti. L'autore di S4 ha contato il ruotismo in modo indipendente, su fotografie al microscopio.

| Ruota | Disegno S1 | Fotografie S4 | Modello |
| --- | --- | --- | --- |
| Bariletto | 101 | 101 | 101 |
| Ruota intermedia / pignone | 77 / in parte nascosto | 77 / 17 | 77 / 17 |
| Ruota mediana / pignone | 89-91 / nascosto | 90 / 13 | 90 / 13 |
| Ruota dei secondi / pignone | 107-108 / nascosto | 108 / 9 | 108 / 9 |
| Ruota di scappamento / pignone | visibile, non adattata | 20 / 9 | 20 / 9 |
| Conduttore della calzante / calzante | 78 / in parte nascosta | 78 / 16 | 78 / 16 |
| Ruota di minuteria / pignone | 36 / 12 | – | 36 / 12 |
| Ruota delle ore | 64 | – | 64 |
| Ruota intermedia della data / pignone | 24 / 12 | – | 24 / 12 |
| Ruota conduttrice della data | 64 | – | 64 |
| Rocchetto | 63 | – | 63 |
| Ruota a corona, pignone di carica | 26, 14 | – | 26, 14 |
| Ruota conduttrice del rocchetto / pignone | 61 / 9 | – | 61 / 9 |
| Ruota di riduzione / pignone | 47 / in parte nascosto | – | 47 / 9 |
| Pignone d'inversione | 11 | – | 11 |
| Corone superiori delle invertitrici | 38 o 39 | – | 39 |
| Corone libere delle invertitrici | 29 o 30 | – | 30 |
| Dentatura del rotore | 37 o 38 | – | 38 |
| Correttore della data, rinvio | 19, 12 | – | 19, 12 |
| Denti a corona del pignone scorrevole | nascosti | – | 12, STIMATO |

## Ruotismo e minuteria

| Albero | Calcolo | Giri all'ora |
| --- | --- | --- |
| Ruota di scappamento | 28.800 / (2 × 20) | 720 |
| Ruota dei secondi | 720 × 9 / 108 | 60 |
| Ruota mediana | 60 × 9 / 90 | 6 |
| Ruota intermedia | 6 × 13 / 77 | 1,013, un giro in 59 min 14 s |
| Bariletto | 1,013 × 17 / 101 | 0,1705, un giro in 5 h 51 min 54 s |
| Conduttore della calzante | 6 × 13 / 78 | 1 |
| Ruota delle ore | 16 / 36 × 12 / 64 | 1/12 |
| Ruota conduttrice della data | 1/12 × 64 / 24 × 12 / 64 | 1/24 |

Il pignone della mediana fa due lavori: riceve il moto dalla ruota intermedia e muove la ruota a frizione della calzante. La lancetta dei secondi avanza di 0,75° a ogni alternanza, otto volte al secondo.

## Carica

- **Manuale.** I 14 denti del pignone di carica muovono i 26 della ruota a corona. La distanza fra ruota a corona e rocchetto, 6,68 mm, e i raggi misurati concordano solo se ogni dente della ruota a corona copre due passi del rocchetto. Un giro di corona dà quindi 28/63 = 0,444 giri del rocchetto.
- **Dal rotore.** 38/30 × 11/47 × 9/61 × 9/63 = 1/160,04. I 1.250 giri di ETA fanno così 7,81 giri del rocchetto: è la carica completa del modello.
- **Nei due versi.** Il rotore muove le corone libere di entrambe le invertitrici. In senso antiorario si accoppia la ruota d'inversione; in senso orario la gemella, che la muove tramite le corone superiori, 39 su 39. La ruota di riduzione gira sempre nello stesso verso.
- **Riserva.** 42 h consumano 7,16 giri del bariletto; all'arresto nella molla restano 0,65 giri.

## Meccanismo di corona

Il rinvio gira su un perno della leva del correttore. Il suo asse è calcolato dai contatti, non prescritto: 2,15 mm dal correttore nella posizione 2, 3,33 mm dalla ruota di minuteria nella posizione 3. Il pignone scorrevole avanza finché la punta della leva stop tocca l'orlo del bilanciere.

| Posizione | Albero | Rinvio | Corona in senso orario, vista da fuori |
| --- | --- | --- | --- |
| 1, premuta | 0 mm | libero | carica |
| 2 | 0,30 mm | sul correttore della data | fa avanzare la data, circa 1,26 giorni a giro (STIMATO) |
| 3 | 0,80 mm | sulla ruota di minuteria; bilanciere fermo | lancette all'indietro, 45 minuti a giro (STIMATO) |

Il verso della correzione della data segue dal lato su cui i denti a corona incontrano il rinvio, e concorda con S6.

## Spirale e regolazione fine

La spirale è trattenuta dal pitone, passa fra le due spinette della racchetta e finisce sulla virola. Fra spinette e virola è risolta a ogni fotogramma come linea elastica piana di lunghezza costante: la curvatura varia secondo una funzione lineare della posizione, e le tre incognite seguono da luogo e direzione dell'estremità interna. La lamina resta quindi fra le spinette per equilibrio, non per una correzione, e la sua forma dipende soltanto dall'angolo del bilanciere e dalla racchetta.

La vite eccentrica gira nella forcella della racchetta. La racchetta muove le spinette lungo l'arco, concentrico al bilanciere: la lamina vi scorre e cambia solo la lunghezza attiva. La frequenza segue la radice della rigidezza, proporzionale a 1 / lunghezza, e il motore fa marciare lo scappamento a quella frequenza: `marcia = 86.400 × (f / 4 − 1)`.

| Vite, ° | Racchetta, ° | Lunghezza attiva, mm | Frequenza, Hz | Marcia, s/giorno |
| --- | --- | --- | --- | --- |
| -90 | -0,906 | 111,205 | 3,999146 | -18,4 |
| -30 | -0,447 | 111,181 | 3,999579 | -9,1 |
| 0 | 0 | 111,158 | 4,000000 | 0 |
| +30 | +0,447 | 111,134 | 4,000421 | +9,1 |
| +90 | +0,906 | 111,110 | 4,000854 | +18,5 |

L'intervallo risulta da un'eccentricità stimata, non è un valore indicato da ETA. Punto morto e gioco delle spinette sono regolazioni distinte e sono fissi.

## Scappamento

Ancora svizzera con 20 denti. Gli interassi letti sul disegno (2,85 e 2,83 mm) e un raggio di 2,42 mm danno levate che abbracciano 3,5 denti. Gli angoli di riposo, impulso e tiraggio sono STIMATI; la macchina a stati analitica è la stessa degli altri calibri.
