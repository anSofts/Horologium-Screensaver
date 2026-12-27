# ETA 6497-1: ricostruzione della geometria

[English](../../../calibres/eta-6497-1/geometry-reconstruction.md) | **Italiano**

Sistema di riferimento: X = ore 3 (corona), Y = ore 12, Z = lato quadrante. Le profondità sono millimetri sotto il piano d’appoggio del quadrante. Fonti: **CT** = Comunicazione tecnica CT 6497-1, rev. 13; **IH** = Informazioni per il fabbricante IH 6497-1, rev. 04; **CT2** = Comunicazione tecnica CT 6497-2, rev. 06. Classi: VERIFIED = stampato da ETA o misurato senza ambiguità sui suoi disegni; RECONSTRUCTED = dedotto da indizi; ESTIMATED = supposto.

## Metodo

- **Viste in pianta** (CT p. 1, i due lati): grafica vettoriale. I cerchi di Ø 37,20, 36,60 e 36,30 mm danno un’unica scala, 4,057 punti per millimetro, entro lo 0,05 %. Gli assi sono centri di cerchi interpolati.
- **Viste oblique** (CT p. 6-23): proiezioni parallele a 45°. I cerchi diventano ellissi con assi nel rapporto 0,707; dividendo per questo valore si ritrova la pianta di un pezzo piano, e le altezze appaiono ridotte dello stesso fattore. La scala di ogni figura viene da una distanza nota dalle viste in pianta. Controllo: la ruota dei secondi misura 0,30 mm di spessore qui e nella sezione di IH.
- **Sezione** Z0028408 (IH p. 10): disegno vettoriale attraverso gli assi del centro e dei secondi, con le linee primitive dei pignoni; scala dal Ø 2,00 mm della ruota delle ore.
- **Denti**: numero di punte lungo il contorno dell’intera ruota dopo avere annullato la proiezione, controllato con il termine più forte del suo spettro angolare.

I contorni in `src/calibres/eta6497/data/outlines.ts` sono poligoni di pochi punti; nessun disegno di ETA è riprodotto.

## Assi

Incertezza ± 0,02 mm; i due lati differiscono al massimo di 0,02 mm.

| Asse | X | Y | Letto su | Classe |
| --- | --- | --- | --- | --- |
| Centro | 0 | 0 | due lati | VERIFIED |
| Bariletto | 4,49 | -8,37 | due lati | VERIFIED |
| Ruota mediana | -6,29 | -2,38 | due lati | VERIFIED |
| Ruota dei secondi | -10,25 | 0 | due lati; 10,25 stampato in IH p. 8 | VERIFIED |
| Ruota di scappamento | -10,69 | 4,40 | due lati | VERIFIED |
| Ancora | -7,99 | 6,82 | due lati | VERIFIED |
| Bilanciere | -4,31 | 10,11 | due lati | VERIFIED |
| Ruota della minuteria | 2,46 | 4,47 | lato quadrante | VERIFIED |
| Ruota a corona | 11,16 | 0 | lato fondello | VERIFIED |
| Rinvio | 9,97 | 0 | lato quadrante | VERIFIED |
| Rinvio intermedio | 7,63 | 2,49 | lato quadrante | VERIFIED |

## Ingranaggi

| Coppia | Denti | Interasse | Modulo | Prova |
| --- | --- | --- | --- | --- |
| Bariletto / pignone del centro | 88 / 12 | 9,50 | 0,190 | 88 contati, CT p. 15; 12 dalla linea primitiva nella sezione (raggio 1,14 mm; 12 denti danno 1,14) |
| Ruota di centro / pignone della mediana | 80 / 10 | 6,73 | 0,149 | contati entrambi, CT p. 13 |
| Ruota mediana / pignone dei secondi | 60 / 8 | 4,62 | 0,136 | 60 contati; 8 dalla linea primitiva (0,54 mm) e da un giro al minuto |
| Ruota dei secondi / pignone di scappamento | 70 / 7 | 4,42 | 0,115 | contati entrambi, CT p. 13 |
| Pignone calzante / ruota della minuteria | 12 / 36 | 5,11 | 0,213 | 36 contati, CT p. 11; 12 dalla linea primitiva (1,28 mm) |
| Pignone di minuteria / ruota delle ore | 10 / 40 | 5,11 | 0,204 | contati, CT p. 1, 11 e 23; linea primitiva della ruota delle ore 4,08 mm |
| Ruota a corona / rocchetto | 35 / 56 | 10,70 | 0,235 | contati entrambi, CT p. 17 |
| Pignone di carica / ruota a corona | 13 / 35 | ad angolo retto | 0,235 | 13 contati, CT p. 9 |
| Rinvio / rinvio intermedio | 16 / 16 | 3,41 | 0,213 | contati, CT p. 11; pezzi identici |
| Rinvio intermedio / ruota della minuteria | 16 / 36 | 5,54 | 0,213 | come sopra |
| Pignone scorrevole / rinvio | 10 / 16 | ad angolo retto | – | 10 contati, CT p. 9 |

Il ruotismo chiude esattamente: 80/10 × 60/8 = 60 giri della ruota dei secondi all’ora, × 70/7 = 600 giri della ruota di scappamento, × 2 × 15 = 18.000 alternanze. La minuteria dà 12/36 × 10/40 = 1/12.

### Ruota di scappamento: 15 denti, contro il disegno

La ruota ha **15 denti**. Tre elementi concordano:

- **Ruotismo e frequenza.** 80/10 × 60/8 × 70/7 = 600 giri della ruota di scappamento all’ora. ETA stampa 18.000 alternanze, due per ogni dente: 18.000 / (2 × 600) = 15.
- **Leve dell’ancora.** Nella vista in pianta di CT p. 1 le leve abbracciano 60,3° attorno all’asse di scappamento: due passi e mezzo di una ruota di 15 denti (60°). Con 18 denti sarebbero tre passi interi, e uno scappamento ad ancora non può funzionare con un numero intero.
- **Conteggio visivo indipendente.** Il 27 dicembre 2026 il proprietario del progetto ha contato i denti a occhio, separatamente da questa analisi, e ne ha trovati 15. La registrazione non dice quale esemplare o immagine sia stato contato.

**Da dove viene il 18.** Non è una svista di conteggio. Il disegno del singolo pezzo in CT p. 13 (posizione 12) mostra davvero 18 denti: si contano uno per uno sulla pagina, e l’analisi del suo contorno vettoriale dà 18 punte, in media a 20° l’una dall’altra. I denti visibili accanto alle leve in CT p. 1 hanno la stessa spaziatura. Quel numero è stato letto solo sul disegno e mai usato nel modello: con questo ruotismo 18 denti darebbero 21.600 alternanze, contro le 18.000 dello stesso documento. Per questo pezzo il disegno è quindi un’illustrazione e non una prova. ETA non spiega la differenza. 21.600 è la frequenza del 6497-2, ma l’unico conteggio pubblicato trovato per quel calibro dà anch’esso 15 denti, con un altro rapporto del ruotismo (120/10): che il disegno venga dal calibro gemello resta un’ipotesi.

Classe: RECONSTRUCTED, confermata dal conteggio visivo.

### Riserva di marcia e giri della corona

Il bariletto compie un giro in 88/12 = 7,33 h: 46 h richiedono 6,27 giri, 52 h ne richiedono 7,09. Un giro di corona fa ruotare il rocchetto di 13/56, quindi sono 27,0 e 30,5 giri di corona. IH p. 5 chiede «21 giri minimo», che danno 4,88 giri del rocchetto e circa 36 h. Le due indicazioni non descrivono la stessa cosa; il modello tiene 21 come minimo documentato e 35 giri per la carica completa (ESTIMATED: un giro del bariletto resta nella molla quando l’orologio si ferma).

## Altezze

| Elemento | Profondità, mm | Incertezza | Classe |
| --- | --- | --- | --- |
| Platina, flangia | da 0 a 2,25, da 0 a 0,50 | stampato | VERIFIED, IH p. 6 e 8 |
| Ponti | fino a 4,20 | stampato (1,95 sopra la platina) | VERIFIED |
| Altezza totale | 4,50 | stampato | VERIFIED |
| Asse dell’albero di carica; corsa | 1,85; 0,90 | stampato | VERIFIED |
| Ruota delle ore; pignone calzante | 0,05-0,35; 0,35-0,85 | 0,02 | VERIFIED, sezione |
| Rubino del centro, lato quadrante; pignone del centro; ruota di centro; rubino nel ponte | 1,10-1,55; 1,80-3,20; 3,20-3,44; 3,54-3,99 | 0,02 | VERIFIED, sezione |
| Rubino dei secondi, lato quadrante; pignone dei secondi; ruota dei secondi; rubino nel ponte | 0,30-0,60; 0,85-2,15; 2,15-2,45; 3,60-3,95 | 0,02 | VERIFIED, sezione |
| Ruota mediana; tratti dentati del suo pignone | 0,89-1,19; 1,19-1,70 e 2,74-3,50 | 0,1 | RECONSTRUCTED: lunghezze da CT p. 13, posizione dai due ingranamenti. La ruota dei secondi passa nella gola fra i due tratti |
| Ruota di scappamento; pignone | 1,11-1,37; 1,37-3,00 | 0,15 | RECONSTRUCTED allo stesso modo |
| Bariletto; i suoi denti | 0,85-2,90; 2,05-2,90 | 0,2 | RECONSTRUCTED: alti 2,05 e 0,85 mm, CT p. 15; posizione: vedi sotto |
| Tasca del bariletto nella platina; gradino sotto i denti | 0,42; 1,58 | 0,1 | RECONSTRUCTED, CT p. 6 |
| Rocchetto; ruota a corona | 3,63-4,18; 3,25-4,22 | 0,1 | RECONSTRUCTED: spessore da CT p. 17, incavi da CT p. 15 |
| Meccanismo di messa all’ora: fondo delle tasche | 1,00 | 0,1 | RECONSTRUCTED, CT p. 7 |
| Scatto del tiretto; leve e ruote sottostanti | 0,08-0,47; 0,50-0,98 | 0,1 | RECONSTRUCTED: spessori da CT p. 7 e 11 |
| Ponte dell’ancora; la sua parte sottile | 1,25-1,90; 1,57-1,90 | 0,15 | RECONSTRUCTED, CT p. 6 e 19 |
| Ancora | 1,09-1,40 | 0,1 | RECONSTRUCTED: spessa 0,31 mm, al livello della ruota di scappamento |
| Corona del bilanciere | 2,30-3,10 | 0,2 | altezza di 0,80 mm misurata, posizione ESTIMATED fra platina e ruota di centro |
| Spirale, disco, racchetta, porta-pitone, freccia | vedi `layout.ts` | – | ESTIMATED, sovrapposti senza contatto |

**Posizione del bariletto.** Il fondo della sua tasca si trova 0,42 mm sotto il piano d’appoggio del quadrante, ma il tamburo non vi si appoggia: CT2 p. 8 mostra uno spallamento sul coperchio. In CT p. 15 il quadro dell’albero termina 1,21 mm sopra i denti e deve attraversare il rocchetto (da 3,63 a 4,18). Un tamburo appoggiato al fondo della tasca finirebbe a circa 2,5 e il suo quadro a 3,7, senza raggiungere il rocchetto. Il tamburo è quindi collocato fra 0,85 e 2,90, appena sotto il ponte del bariletto a 3,00.

## Forme

| Pezzo | Base | Classe |
| --- | --- | --- |
| Ponti del ruotismo, del bariletto e del bilanciere | vista in pianta, CT p. 1; la parete è posta 0,2 mm fuori dal bordo disegnato dello smusso | VERIFIED |
| Ponte dell’ancora, ancora, cricco | CT p. 17 e 19, sovrapposti alla vista in pianta | VERIFIED |
| Limiti della parte sottile del ponte dell’ancora | dai due gradini del suo bordo | RECONSTRUCTED |
| Tiretto, bascula, piastra dello scatto del tiretto | CT p. 7 e 11; coincidono con la vista in pianta entro 0,1 mm | VERIFIED |
| Braccio elastico dello scatto del tiretto | vista in pianta: sotto carico si scosta fino a 0,3 mm dalla forma del pezzo libero | VERIFIED |
| Molla della bascula, molla del cricco | linee d’asse, CT p. 10 (figura C) e p. 17; ultimo tratto della seconda adattato al suo foro | RECONSTRUCTED |
| Tasche della platina | lato quadrante: vista in pianta; lato fondello: CT p. 6 riproiettata, entro 0,15 mm | RECONSTRUCTED |
| Chiavi del quadrante | incavi sul lato fondello, fondo a 1,55 stampato in IH p. 8 | VERIFIED |
| Bilanciere | raggi 6,98 e 6,45 mm, tre razze | VERIFIED |
| Spirale | spire distanti 0,235 mm, da 0,62 a 3,64 mm, 12,9 giri, arco terminale di 4,24 mm di raggio; verso l’esterno in senso orario vista dal quadrante | RECONSTRUCTED |
| Racchetta | spine a 213,9°, pitone a 153,5°, freccia a 34,2° attorno all’asse del bilanciere (± 0,5°) | VERIFIED; corsa di ± 4° ESTIMATED |
| Viti | posizioni e teste da CT p. 1, altezze dalle viste laterali dei pezzi | VERIFIED; profondità ESTIMATED |

## Meccanismo di messa all’ora

A riposo il perno del tiretto sta nella prima tacca del suo scatto, a 3,50 mm dal centro di rotazione. La seconda tacca dista 20,4°. Questa rotazione sposta il dito del tiretto di 0,79 mm lungo l’albero di carica; con gli 0,11 mm di gioco che il disegno mostra nella gola si ottengono gli 0,90 mm di corsa stampati da ETA.

## Disaccordi fra le fonti

- Ruota di scappamento: il disegno del pezzo in CT p. 13 mostra 18 denti; ruotismo, frequenza, leve e un conteggio visivo indipendente ne danno 15 (vedi sopra).
- Giri della corona: 21 come minimo, 27 necessari per 46 h (vedi sopra).
- La pagina horology-student indica 120 / 10 e 15 denti per la ruota dei secondi e lo scappamento del 6497-2. CT disegna 70 / 7. Entrambi chiudono per la propria frequenza; solo CT descrive il 6497-1.
- Le ruote di CT2 sono illustrazioni: bariletto, ruota di centro, mediana e dei secondi sono tutte disegnate con 84 denti. Non sono servite per il conteggio.
- IH p. 10: la sporgenza disegnata del perno dei secondi è 0,70 mm, quella stampata 0,75 mm. Si usa il valore stampato.

## Non misurato

Interno del bariletto e molla motrice; profilo delle leve dell’ancora oltre le facce visibili; angoli di riposo, tirata e caduta; altezze di disco, spirale e racchetta; gioco delle spine della racchetta; filettature delle viti.
