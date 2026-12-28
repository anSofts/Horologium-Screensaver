# ETA/Valjoux 7750: analisi cinematica

[English](../../../calibres/eta-7750/kinematic-analysis.md) | **Italiano**

Non è un documento ufficiale ETA o Swatch Group. ETA non pubblica una tabella dei numeri di denti. I numeri qui sotto sono stati contati sui contorni dei disegni ETA o ricavati dalla chiusura dei rapporti. Le classi sono definite in [specifications.md](specifications.md).

## Come sono stati contati i denti

S1 mostra i pezzi come proiezioni CAD fatte di linee vettoriali. Una ruota piana appare come un'ellisse alta circa 0,707 volte la larghezza.

1. Leggere dai dati vettoriali il contorno chiuso della faccia dentata.
2. Allungarlo lungo l'asse corto finché l'ellisse diventa un cerchio (rettifica affine).
3. Calcolare la distanza di ogni punto dal centro.
4. Contare quante volte il contorno attraversa, verso l'esterno, un cerchio a metà altezza dei denti. Un attraversamento è un dente.
5. Ripetere al 35 % e al 65 % dell'altezza del dente. Tre conteggi uguali sono un buon segno.

Tutti i conteggi sono stati ripetuti per questo documento sul PDF di S1. Quando il contorno è interrotto da linee nascoste sono stati usati due metodi più deboli: l'adattamento alle punte visibili e l'analisi armonica della sagoma. Sulla grande mediana e sulla mediana l'adattamento alle punte ha dato circa il doppio del numero reale, quindi lì non è stato usato.

## Tabella degli ingranaggi

| Ruota o pignone | Denti | Prova | Classe |
| --- | --- | --- | --- |
| Bariletto | 102 | S1 p.11: 101,5 dalle punte, 102,2 dall'analisi armonica; chiuso da 102/17 = 6 | RECONSTRUCTED |
| Pignone del bariletto (contatore ore) | 20 | S1 p.10 dettaglio B, in parte nascosto; chiuso dalle 12 h | RECONSTRUCTED |
| Pignone della grande mediana | 17 | S1 p.10 e p.11, tre conteggi uguali | VERIFIED |
| Grande mediana | 72 | S1 p.11, tre conteggi uguali; p.10 dà 72 a due altezze | VERIFIED |
| Pignone della mediana | 12 | S1 p.10 e p.11, tre conteggi uguali | VERIFIED |
| Mediana | 75 | S1 p.11, tre conteggi uguali; p.10 dà 75-76 | VERIFIED |
| Pignone dei secondi | 9 | 9 nello schema S1 p.37, che è generico; chiuso dalla minuteria | RECONSTRUCTED |
| Ruota dei secondi | 120 | S1 p.11: 115-120 dal contorno, 120,1 dalle punte; chiuso | VERIFIED |
| Pignone di scappamento | 10 | nascosto; lo schema di S1 p.37 ne disegna 8; 10 deriva solo dalla chiusura | RECONSTRUCTED |
| Ruota di scappamento | 20 | S1 p.37, contorno completo, schema generico; circa 20 a p.11; chiuso | RECONSTRUCTED |
| Pignone conduttore | 25 | S1 p.27, p.37, p.38 | VERIFIED |
| Ruota della minuteria | 45 | S1 p.27, p.37, p.38 | VERIFIED |
| Pignone della minuteria | 10 | S1 p.27 | VERIFIED |
| Calzante | 30 | in parte nascosto dal tubo; chiuso da un giro all'ora | RECONSTRUCTED |
| Ruota delle ore | 80 | S1 p.27, p.38 | VERIFIED |
| Ruota intermedia del datario | 32 | S1 p.27, p.38 | VERIFIED |
| Pignone intermedio del datario | 12 | S1 p.27, letto sul disegno ingrandito; chiuso dalle 24 h | VERIFIED |
| Ruota della data, ruota dei giorni | 60 ciascuna | S1 p.27, p.38 | VERIFIED |
| Pignone oscillante, inferiore | 15 | in parte visibile in S1 p.21; chiuso da un giro al minuto | RECONSTRUCTED |
| Pignone oscillante, superiore | 25 | S1 p.39, contorno completo. Lo schema di p.37 ne disegna 24. | VERIFIED |
| Ruota del cronografo | 200 | S1 p.37 e p.39. Altri disegni ne mostrano 72 o 180, vedi [sources.md](sources.md). | VERIFIED |
| Conduttrice del contatore dei minuti | 20 | S1 p.37 e p.41 | VERIFIED |
| Contatore dei minuti | 30 | S1 p.37 e p.41; deve fare 30 passi per giro | VERIFIED |
| Ruota a frizione del contatore delle ore | 48 | S1 p.28 dettaglio A, circa 48 dal passo dei denti frontali; chiuso dalle 12 h | RECONSTRUCTED |
| Rocchetto | 50 | S1 p.12 e p.13 | VERIFIED |
| Ruota a corona | 45 | S1 p.12 e p.13 | VERIFIED |
| Conduttrice del rocchetto | 65 | S1 p.17 | VERIFIED |
| Ruota di riduzione | 54 | S1 p.21 | VERIFIED |
| Rinvio di messa all'ora | 24 | S1 p.9 | VERIFIED |
| Rinvio intermedio | 30 | S1 p.9, 30-32 | RECONSTRUCTED |
| Anello della data | 31 denti interni | S2 p.7 n. 62, contorno completo | VERIFIED |
| Disco dei giorni | 14 nomi, due settimane | S2 p.7 n. 69, S1 p.32 | VERIFIED |
| Pignone di carica 16, pignone conduttore del rocchetto 7, pignone di riduzione 10, inversione 28 e 11, dentatura del rotore 36 | - | nascosti o parziali; dagli interassi | ESTIMATED |

## Chiusura dei rapporti

Le velocità derivano solo dalla frequenza e dai denti.

```text
Scappamento          28 800 / (2 x 20)     = 720 giri/h
Secondi              720 x 10/120          = 60 giri/h       uno al minuto
Mediana              60 x 9/75             = 7,2 giri/h
Grande mediana       7,2 x 12/72           = 1,2 giri/h      uno in 50 min
Bariletto            1,2 x 17/102          = 0,2 giri/h      uno in 5 h
Minuteria            1,2 x 25/45           = 0,6667 giri/h
Calzante             0,6667 x 45/30        = 1 giro/h
Ruota delle ore      0,6667 x 10/80        = 1/12 giro/h
Intermedia datario   1/12 x 80/32          = 0,20833 giri/h
Data, giorno         0,20833 x 12/60       = 1/24 giro/h     uno in 24 h
Pignone oscillante   60 x 120/15           = 480 giri/h
Ruota cronografo     480 x 25/200          = 60 giri/h       uno al minuto
Contatore ore        0,2 x 20/48           = 1/12 giro/h     uno in 12 h
```

La grande mediana **non** fa un giro all'ora. Gira in 50 minuti ed è fuori centro. Il pignone conduttore, trattenuto per frizione sul suo asse, e la ruota della minuteria portano il calzante a un giro all'ora.

Contatore dei minuti: una volta per giro, un dito sull'asse del cronografo sposta di un dente la ruota conduttrice. Il contatore avanza di 1/30 di giro. Nel modello il passo è risolto sui contorni disegnati: il dito spinge da 58,08 s e lo scatto finisce a 59,97 s. Il moto di camma, leve e cuori è descritto in [chronograph-state-machine.md](chronograph-state-machine.md).

Carica automatica: 36/28 x 11/54 x 10/65 x 7/50 = 0,00564. Un giro del rocchetto richiede circa 177 giri del rotore. Cinque di questi otto numeri sono stimati.

## Versi di rotazione

Visti dal quadrante. Dal fondello ogni verso è invertito.

| Pezzo | Verso dal quadrante |
| --- | --- |
| Bariletto | antiorario |
| Grande mediana, pignone conduttore | orario |
| Mediana | antiorario |
| Ruota e sfera dei piccoli secondi | orario |
| Ruota di scappamento | antiorario |
| Ruota della minuteria | antiorario |
| Calzante, ruota delle ore e sfere | orario |
| Ruota intermedia del datario | antiorario |
| Ruota della data, ruota dei giorni | orario |
| Anello della data (denti interni) | orario |
| Disco dei giorni | antiorario |
| Pignone oscillante | antiorario |
| Ruota e sfera del cronografo | orario |
| Conduttrice del contatore dei minuti | antiorario, a passi |
| Ruota e sfera del contatore dei minuti | orario, a passi |
| Ruota e sfera del contatore delle ore | orario |
| Rocchetto durante la carica | antiorario |
| Rotore nel verso di carica | antiorario |

Due controlli indipendenti:

- Sull'anello della data disegnato in S2 p.7 i numeri crescono in senso antiorario, quindi un anello che gira in senso orario porta alla finestra il numero seguente. Sul disco dei giorni i nomi si susseguono in senso orario, quindi un disco che gira in senso antiorario porta il giorno seguente.
- S7 mostra che il rocchetto carica in senso orario visto dal fondello. La catena di ingranaggi dà al rotore lo stesso verso. S8, S10 e S11 riportano lo stesso verso.

## Regolazione fine

L'asta ruota di un angolo a, fino a 21° per lato. Il suo perno, a e = 0,26 mm dall'asse, muove il braccio a forcella della racchetta, il cui asse dista D = 5,32 mm: la racchetta ruota di atan(e sen a / (D + e cos a)), meno di un grado. Le spine scorrono lungo l'ultimo arco della spirale e ne cambiano la lunghezza attiva L, circa 110 mm; la frequenza va come 1/√L.

| Asta | Racchetta | Lunghezza attiva | Marcia |
| --- | --- | --- | --- |
| -21° | -0,96° | 109,94 mm | -18,6 s/g |
| una tacca, +3,5° | +0,17° | 109,88 mm | +3,2 s/g |
| +21° | +0,96° | 109,84 mm | +18,6 s/g |

Treno, lancette, calendario, riserva e cronografo prendono tutti questa marcia dal bilanciere.

## Che cosa non è determinabile

- I denti dei pignoni nascosti della carica automatica e il funzionamento del dispositivo a senso unico dentro la ruota d'inversione.
- Gli angoli di riposo, caduta e impulso dello scappamento. È documentata solo l'alzata di 49°.
- Il momento esatto del cambio di giorno e data. Il modello muove i due dischi dalle 22:30 a mezzanotte; ETA indica solo l'intervallo 20:00-02:00.
- La coppia di slittamento delle frizioni, la coppia della molla e la variazione di ampiezza.
- Il numero di date per giro di corona in posizione 2. Il modello ne usa 4.
