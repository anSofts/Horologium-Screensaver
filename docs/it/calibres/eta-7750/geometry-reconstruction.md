# ETA/Valjoux 7750: ricostruzione della geometria

[English](../../../calibres/eta-7750/geometry-reconstruction.md) | **Italiano**

Non è un documento ufficiale ETA o Swatch Group. ETA non pubblica disegni quotati dei pezzi. Tranne i valori indicati come documentati, ogni dimensione è una misura presa su un disegno. Il codice è in `src/calibres/eta7750/data/layout.ts` e `levers.ts`.

## Sistema di riferimento

Millimetri. X punta alle ore 3 (corona), Y alle ore 12, Z verso il quadrante. L'appoggio del quadrante è a Z = 3,00, quindi il lato fondello è a Z = 3,00 - 7,90 = -4,90. La "profondità" è la distanza sotto l'appoggio del quadrante: Z = 3,00 - profondità.

ETA e il brevetto disegnano le piante con la corona in alto.

| Vista | A destra nella pagina | In alto nella pagina |
| --- | --- | --- |
| Lato ponti | +Y (ore 12) | +X (ore 3) |
| Lato quadrante | -Y (ore 6) | +X (ore 3) |

## Viste in pianta e scale

| Disegno | Scala | Nota |
| --- | --- | --- |
| Platina, lato quadrante, S2 p.6 n. 1 | 2,588 pt/mm | adattata su 13 assi |
| Ponte del bariletto, S2 p.6 n. 18 | 2,582 pt/mm | adattata su 7 assi |
| Brevetto fig. 1 | 53,4 px/mm lungo X, 51,6 px/mm lungo Y | immagine più stretta di circa il 3,4 % lungo Y; corretta con le due scale |
| Brevetto fig. 5 | 75 px/mm | lato quadrante, posta sull'asse del contatore delle ore |

La prima scala viene dal diametro di 30,00 mm. Come controllo separato, i centri dei cerchi sono stati riletti dai dati vettoriali di S2 p.6. Sono stati poi adattati agli assi del modello con una sola scala e una sola traslazione.

| Adattamento | Assi | Errore medio (rms) | Errore massimo |
| --- | --- | --- | --- |
| Ponte del bariletto | 7 | 0,029 mm | 0,040 mm (ruota conduttrice del rocchetto) |
| Platina | 13 | 0,031 mm | 0,056 mm (ruota di scappamento) |

Le due scale differiscono dello 0,2 %. Con queste scale il raggio massimo del contorno disegnato è 15,0 mm sul ponte e 15,2 mm sulla platina. La scala assoluta è quindi incerta di circa l'1 %, cioè 0,1 mm sul bordo.

## Assi

"Platina" e "ponte" indicano che l'asse è stato ritrovato come cerchio nell'adattamento indipendente. "A occhio" indica che è stato letto su una pianta renderizzata, o posto a partire da una ruota, senza conferma dell'adattamento.

| Asse | X | Y | Raggio | Come |
| --- | --- | --- | --- | --- |
| centro (cronografo, calzante, ore, rotore) | 0 | 0 | 0 | origine |
| bariletto, rocchetto | 2,56 | -7,24 | 7,68 | a occhio, sulla sede del rocchetto nel ponte |
| grande mediana, pignone conduttore | -5,25 | -4,57 | 6,96 | platina e ponte |
| ruota mediana | -9,73 | -4,09 | 10,55 | platina e ponte |
| ruota dei secondi | -8,05 | 0 | 8,05 | ponte |
| ruota di scappamento | -11,05 | 2,87 | 11,42 | platina e ponte |
| ancora | -8,80 | 4,82 | 10,03 | platina |
| bilanciere | -6,40 | 6,93 | 9,43 | platina |
| ruota della minuteria | -4,40 | -0,48 | 4,43 | platina |
| ruota intermedia del datario | 0 | 5,55 | 5,55 | platina |
| ruota della data | 3,45 | 5,67 | 6,64 | platina |
| ruota dei giorni | -2,90 | 3,60 | 4,62 | platina |
| contatore dei minuti | 0 | 8,00 | 8,00 | platina |
| ruota conduttrice dei minuti | 2,06 | 3,65 | 4,19 | ponte |
| contatore delle ore | 0 | -8,00 | 8,00 | a occhio, e brevetto fig. 1 |
| pignone oscillante, ingranato | -3,85 | 0,96 | 3,97 | platina (perno inferiore) |
| ruota a corona, camma | 7,94 | 0 | 7,94 | a occhio; sull'asse dell'albero, come richiede S6 |
| ruota conduttrice del rocchetto | -2,54 | -9,10 | 9,45 | ponte |
| ruota di riduzione | 1,30 | -7,92 | 8,03 | a occhio |
| ruota d'inversione | 1,25 | -4,83 | 4,99 | a occhio |
| rinvio di messa all'ora | 3,10 | 0,72 | 3,18 | platina |
| rinvio intermedio | 6,20 | 0 | 6,20 | a occhio |

## Controllo con interassi e moduli

Due ruote che ingranano hanno lo stesso modulo: m = 2a / (z1 + z2). Assi e denti sono stati ottenuti separatamente: un errore negli uni o negli altri darebbe moduli discordi lungo la catena.

| Ingranamento | Interasse a, mm | Modulo, mm |
| --- | --- | --- |
| bariletto 102 / pignone grande mediana 17 | 8,25 | 0,1387 |
| grande mediana 72 / pignone mediana 12 | 4,51 | 0,1073 |
| mediana 75 / pignone secondi 9 | 4,42 | 0,1053 |
| secondi 120 / pignone di scappamento 10 | 4,15 | 0,0639 |
| secondi 120 / pignone oscillante 15 | 4,31 | 0,0638 |
| pignone conduttore 25 / minuteria 45 | 4,18 | 0,1194 |
| minuteria 45 / calzante 30 | 4,43 | 0,1180 |
| calzante 30 / rinvio 24 | 3,18 | 0,1179 |
| rinvio 24 / rinvio intermedio 30 | 3,18 | 0,1179 |
| pignone minuteria 10 / ruota delle ore 80 | 4,43 | 0,0984 |
| ruota delle ore 80 / intermedia del datario 32 | 5,55 | 0,0991 |
| pignone intermedio 12 / ruota della data 60 | 3,45 | 0,0959 |
| pignone intermedio 12 / ruota dei giorni 60 | 3,49 | 0,0971 |
| pignone oscillante 25 / ruota del cronografo 200 | 3,97 | 0,0353 |
| conduttrice dei minuti 20 / contatore dei minuti 30 | 4,81 | 0,1925 |
| pignone del bariletto 20 / contatore delle ore 48 | 2,67 | 0,0785 |
| ruota a corona 45 / rocchetto 50 | 9,02 | 0,1899 |
| pignone conduttore del rocchetto 7 / rocchetto 50 | 5,43 | 0,1905 |
| pignone di riduzione 10 / conduttrice del rocchetto 65 | 4,02 | 0,1071 |
| pignone d'inversione 11 / riduzione 54 | 3,09 | 0,0951 |
| dentatura del rotore 36 / inversione 28 | 4,99 | 0,1559 |

Tre gruppi sono veri controlli incrociati, perché una ruota ingrana con altre due:

- Ruota dei secondi: 0,0639 e 0,0638. Differenza dello 0,2 %.
- Minuteria, calzante e rinvio: 0,1194, 0,1180 e 0,1179. Differenza massima dell'1,3 %.
- Rocchetto: 0,1899 e 0,1905. Differenza dello 0,3 %. Le 7 ali sono state scelte da questo interasse, quindi il controllo non è indipendente.

Le ultime tre righe contengono denti stimati. Sono coerenti, non dimostrate.

Scappamento: l'interasse fra ruota e ancora è 2,98 mm, fra ancora e bilanciere 3,20 mm. Il modello usa una ruota di scappamento di raggio 2,545 mm, 0,855 del primo interasse.

## Regolatore e spirale

Fonti: S2 p.6, n. 27-27-5, vera pianta del ponte del bilanciere montato e di ogni pezzo; S1 p.14 e p.15 per gli strati e la spirale. Scala 2,585 pt/mm: con questa il foro della vite del ponte cade sul foro corrispondente della platina nello stesso disegno.

| Elemento | Posizione attorno all'asse del bilanciere | Come |
| --- | --- | --- |
| Pitone | 142,3°, raggio 2,82 mm | forcella del portapitone, S2 |
| Spine | 198,1°, raggio 2,82 mm | blocchetto di ottone, S2 |
| Asse dell'asta | 66,9°, 5,32 mm | foro nel ponte, S2 |
| Scala | centrata sull'asse dell'asta, 6 tacche per lato, una ogni 3,5° | S2 |
| Perno dell'asta | 0,26 mm oltre il suo asse, dalla parte opposta alla punta | prospettiva di S1 p.14 |

Gli angoli sono antiorari dal quadrante, 0 verso le ore 3. Dal pitone la spirale passa fra le spine e si avvolge verso l'interno in senso antiorario dal quadrante, orario dal fondello, come mostra S1 p.15. Il segno + inciso è una conferma indipendente: spingendo l'asta da quella parte le spine si allontanano dal pitone, e l'orologio accelera solo se la spirale ha questo verso.

## Quote in altezza

### Misurate sul disegno Z0048782 (S2 p.23)

La sezione non dichiara una scala. L'asse della ruota del cronografo, lungo 9,13 mm, dà 91,3 px/mm sull'immagine usata qui. Gli 1,95 mm del calzante risultano allora 1,96 mm, quindi la sezione è misurabile.

| Elemento | Profondità misurata, mm | Profondità nel modello, mm |
| --- | --- | --- |
| Ruota delle ore, disco dentato | 1,39-1,59 | 1,40-1,60 |
| Calzante, denti | 1,64-2,09 | 1,65-2,10 |
| Tubo centrale, estremità inferiore | 3,29 | 3,30 |
| Ponte vicino al centro | 3,69-4,72 | blocco del ponte 3,30-5,13, con incavi |
| Ruota del cronografo | 5,60-5,80 | 5,60-5,81 |
| Cuore del cronografo | 5,86-6,33 | 5,84-6,28 |
| Estremità inferiore dell'asse del cronografo | 6,74 | 6,74 |

Due valori derivano dai numeri stampati: la ruota delle ore termina a 3,00 - 1,40 = 1,60 mm, il calzante a 4,05 - 1,95 = 2,10 mm.

### Ordine degli strati dalla fig. 4 del brevetto

La fig. 4 dà l'ordine dei pezzi, non lo spessore esatto. Dal quadrante al fondello:

1. disco del contatore delle ore 25, cuore 24, ruota a frizione 21;
2. platina 18, ruota dei secondi 4, bariletto 23;
3. ponte 14, ruota a corona 40 con nocciolo 39;
4. ruota conduttrice dei minuti 12, ruota contatrice dei minuti 15;
5. leva di comando 26, camma inferiore 38 e invertitore 29;
6. ruota del cronografo 1, poi cuore 7 e martello 8 al livello della camma 37 e della leva d'innesto 5;
7. martello 10 al livello della camma 36, poi il ponte superiore e la massa oscillante 58.

Il disegno del pezzo in S1 p.28 dettaglio A mostra lo stesso ordine per il contatore delle ore: disco dentato verso il quadrante, cuore al centro, ruota a frizione verso il movimento.

### Livelli principali nel modello

Profondità sotto l'appoggio del quadrante, da `layout.ts`. Tranne i pezzi della prima tabella, sono stime che rispettano l'ordine qui sopra.

| Pezzo | Profondità, mm |
| --- | --- |
| Disco dei giorni / anello della data | 0,02-0,17 / 0,34-0,50 |
| Tavola del calendario | 0-1,30 |
| Ruote di giorno e data, dita | 1,05-1,25; 0,52-0,78 |
| Contatore ore: disco, cuore, ruota a frizione | 1,03-1,13; 1,16-1,42; 1,60-1,95 |
| Blocco ore / martello delle ore e suo comando | 1,02-1,14 / 1,17-1,40 |
| Platina | 1,30-3,30 |
| Grande mediana / suo pignone | 2,15-2,30 / 3,72-4,30 |
| Mediana / suo pignone | 2,85-3,00 / 2,10-2,44 |
| Ruota dei secondi / suo pignone | 2,50-2,62 / 2,70-3,10 |
| Ruota di scappamento / suo pignone | 2,22-2,34 / 2,42-2,80 |
| Ancora | 2,20-2,40 |
| Bariletto | 2,42-4,50 |
| Bilanciere / spirale | 3,20-3,75 / 3,95-4,20 |
| Ponte del bariletto | 3,30-5,13 |
| Rocchetto / ruota a corona | 4,85-5,10 / 4,70-5,20 |
| Conduttrice / contatore dei minuti | 5,00-5,35 / 5,06-5,30 |
| Leva di comando / invertitore | 5,24-5,50 / 5,52-5,80 |
| Camma: inferiore, media, superiore | 5,42-5,82; 5,84-6,24; 6,26-6,50 |
| Freno / leva d'innesto | 5,50-5,76 / 5,90-6,12 |
| Molla del martello | 5,88-6,04 |
| Doppio martello / martello | 5,90-6,24 / 6,28-6,48 |
| Ponte del cronografo / ponte automatico | 5,15-5,85 / 6,78-7,02 |
| Massa oscillante | 6,10-7,90 |

Nel contatore delle ore il disco sta verso il quadrante, il cuore al centro e la ruota a frizione verso il movimento, come in entrambe le fonti. Il disco è disegnato con un bordo a denti fini. Le due leve seguono: il blocco lavora al livello del disco, il martello a quello del cuore.

## Leve

Le leve del cronografo sono state digitalizzate a mano dalle fig. 1 e 5 del brevetto e poi spostate sugli assi misurati nei disegni ETA. I contorni sono quelli del 1973-1975. Le leve attuali di S1 p.17-23 hanno la stessa funzione e forme simili, ma non identiche. Per esempio, S1 p.39 mostra una molla d'innesto ripiegata, mentre il brevetto disegna una lama diritta.

Il livello inferiore della camma e l'invertitore partono dai contorni del brevetto. Le due sedi, il naso e la fessura del disimpegno sono stati poi completati con l'inviluppo dei pezzi che vi lavorano, in modo che i contatti si chiudano sulle superfici disegnate. Questi due contorni sono quindi in parte calcolati.

## Differenze note rispetto ai disegni ETA

| Pezzo | Nel modello | Nelle fonti |
| --- | --- | --- |
| Grande mediana e pignone della mediana | la grande mediana gira fra platina e bariletto, quindi il pignone della mediana sta sul lato quadrante della sua ruota | S1 p.10-11 mostra il pignone sull'altro lato della ruota. Denti e velocità non cambiano |
| Molla del martello | a 5,88-6,04 mm, sotto il martello | S1 p.22 la monta dopo il martello |
| Ruota di scappamento | cinque razze | S1 p.11 ne disegna quattro |
| Disco dei giorni | 7 nomi in inglese, stella a 7 punte | S1 p.32 e S2 p.7 disegnano 14 nomi |
| Correttore doppio | disegnato, ma non raggiunge la stella dei giorni | il pezzo reale agisce su data e giorno |
| Molla dell'innesto | forma da S1 p.39, posizione stimata | il brevetto disegna una lama diritta |

## Limiti

- Nessuna forma è verificata. La posizione è nota entro circa 0,05 mm rispetto al disegno ed entro circa 0,1 mm in assoluto.
- I perni della leva stop, della bascula del rinvio e dei due scatti del calendario sono stimati.
- Lunghezza delle viti, 7 sfere del cuscinetto e 12 spire della spirale sono stimate.
- Profili dei denti, raccordi, smussi e sedi dei rubini non sono misurati.
- Spessori interni e forma delle molle a riposo sono stimati. Quasi tutte le molle non si flettono, vedi [ipotesi](assumptions.md).
- Le tre posizioni della camma distano 13,5° nel modello. Il valore è stato misurato sulle figure del brevetto.
