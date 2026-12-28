# Breguet 569: ricostruzione della geometria

[English](../../../calibres/breguet-569/geometry-reconstruction.md) | **Italiano**

Sistema di riferimento: X = ore 3 (corona), Y = ore 12, Z = lato quadrante, origine = centro della platina. Le profondità sono millimetri sotto la faccia della platina dal lato quadrante; ciò che sta sopra ha profondità negativa. Classi: VERIFIED = stampato, oppure contato o misurato senza ambiguità su fotografie frontali; RECONSTRUCTED = dedotto da indizi; ESTIMATED = supposto. I numeri delle immagini sono quelli di The Naked Watchmaker (S3 nelle [specifiche](specifications.md)), nell’ordine della pagina.

**Non esiste un disegno tecnico pubblicato.** Tutte le misure qui sotto vengono da fotografie. Sono meno precise di un disegno: circa 0,05 mm in pianta e 0,1 mm in altezza per ciò che si vede bene, molto peggio per ciò che è nascosto. Nessuna immagine è riprodotta nel progetto e le scritte del costruttore sono omesse.

## Metodo

- **Scala.** Il bordo della platina, Ø 36,1 mm (16 linee; il costruttore stampa 36). La sua immagine è rotonda entro lo 0,4 % nelle foto 19, 57 e 58, che quindi sono frontali.
- **Parallasse.** In una fotografia i pezzi ad altezze diverse si spostano e si ingrandiscono. Posizione e inclinazione della fotocamera sono state calcolate per tredici foto, insieme alla posizione nello spazio dei punti visibili in più di una (perni, rubini, spine, fori). Quattro mostrano il lato fondello (57, 58, 84, 85), nove il lato quadrante (19, 21, 22, 29, 34, 35, 37, 62, 63). L’errore residuo è di circa un pixel, 0,03 mm, sul lato fondello e da due a cinque sul lato quadrante; singoli punti sull’alto albero della lancetta dei minuti sbagliano fino a 21.
- **Legame fra i due lati.** I due gruppi hanno in comune solo assi e fori, che non fissano la distanza fra le facce. Questa viene dallo spessore del bordo della platina in 21 e 35, 3,1 mm.
- **Pezzi separati** (gabbia 41, 43, 45, 53; bilanciere 47; conoide 75, 76; tamburo 71; ruotismo 83; catena 73): la scala viene da un diametro già noto.
- **Viste esplose** (44, 68, 72, 74, 78): sono disegni al computer. Servono per i numeri di denti e per l’ordine dei pezzi, non per le misure, a meno che una fotografia concordi.
- **Controllo per sovrapposizione.** Contorni, ruote e cerchi sono stati riproiettati su 19, 45, 57 e 58 e guardati: ponti, leve e ruote cadono sui loro bordi entro 0,1 mm, singoli spigoli entro 0,2.

## Assi

Le posizioni sono prima misurate e poi spostate di 0,05 mm al massimo, 0,07 per la gabbia e 0,12 per la ruota della minuteria, in modo che ogni interasse sia esattamente quello dei suoi due ingranaggi.

| Asse | X | Y | Letto su | Incertezza | Classe |
| --- | --- | --- | --- | --- | --- |
| Gabbia, bilanciere | 4,04 | 7,85 | 19, 34, 63 | 0,1 | RECONSTRUCTED |
| Seconda ruota | 2,07 | 3,52 | 57, 58, 84, 85 | 0,05 | VERIFIED |
| Ruota grande | -2,43 | -1,03 | 57, 58, 85 | 0,05 | VERIFIED |
| Conoide | 5,19 | -7,07 | due lati | 0,05 | VERIFIED |
| Tamburo | -9,86 | -0,23 | due lati | 0,05 | VERIFIED |
| Albero dei minuti, quadrante | -4,53 | -7,44 | due lati | 0,05 | VERIFIED |
| Ruota della minuteria | -7,03 | -10,41 | 29, 34, 35 | 0,2 | RECONSTRUCTED |
| Ruota di carica a denti frontali | 13,45 | 0 | 57 | 0,05 | VERIFIED |
| Rinvio di carica | 9,70 | -2,58 | 57 | 0,05 | VERIFIED |
| Ruote della rimessa, da 1 a 5 | 10,39; 13,15; 14,11; 9,66; 3,05 | 0; -3,03; -6,66; -9,62; -11,92 | 57, 58, 84, 85 | 0,05 | VERIFIED |
| Colonna della rimessa | -2,56 | -12,95 | 57, 58, 63 | 0,05 | VERIFIED |
| Stella d’arresto | 1,54 | -15,90 | 19 | 0,1 | VERIFIED |

Sulla gabbia ruota di scappamento, ancora e bilanciere sono in linea retta: l’ancora dista 2,85 mm dal bilanciere e 2,80 dalla ruota di scappamento (45, 53; ± 0,05). All’angolo di riferimento del modello lo scappamento punta alle ore 6, quasi come nella foto 19.

## Ingranaggi

Il primo interasse è quello misurato, prima di ogni aggiustamento.

| Coppia | Denti | Interasse misurato | Interasse usato | Modulo |
| --- | --- | --- | --- | --- |
| Ruota del conoide / pignone della ruota grande | 144 / 18 | 9,74 | 9,72 | 0,120 |
| Ruota del conoide / pignone dell’albero dei minuti | 144 / 18 | 9,77 | 9,72 | 0,120 |
| Ruota grande / pignone della seconda | 140 / 20 | 6,40 | 6,40 | 0,080 |
| Seconda ruota / pignone della gabbia | 120 / 14 | 4,83 | 4,76 | 0,071 |
| Ruota fissa / pignone di scappamento | 120 / 16 | 5,65 | 5,65 | 0,083 |
| Dentatura piana di carica / rinvio | 28 / 37 | 4,59 | 4,55 | 0,140 |
| Rinvio / ruota sull’albero del conoide | 37 / 54 | 6,40 | 6,37 | 0,140 |
| Rimessa 1 / 2 | 44 / 38 | 4,13 | 4,10 | 0,100 |
| Rimessa 2 / 3 | 38 / 37 | 3,77 | 3,75 | 0,100 |
| Rimessa 3 / 4 | 37 / 70 | 5,38 | 5,35 | 0,100 |
| Rimessa 4 / 5 | 70 / 70 | 7,01 | 7,00 | 0,100 |
| Rimessa 5 / colonna | 70 / 44 | 5,70 | 5,70 | 0,100 |
| Colonna / ruota della minuteria | 55 / 72 | 5,15 | 5,14 | 0,081 |
| Pignone calzante / ruota della minuteria | 24 / 72 | 4,00 | 3,89 | 0,081 |
| Pignone della minuteria / ruota delle ore | 12 / 48 | 4,00 | 3,89 | 0,130 |

Interassi che nessuno aveva aggiustato danno moduli tondi: 0,12, 0,08, 0,10 e 0,14. È il controllo più forte di conteggi e posizioni insieme, perché un dente o una scala sbagliati lo guasterebbero.

### Come sono stati contati i denti

I bordi sono stati srotolati lungo la loro ellisse e contati in due modi separati, segnando ogni dente e con la fase del segnale periodico. I conteggi sono di due agenti. Non erano del tutto alla cieca: per le ruote principali esisteva già un primo elenco. Prova e classe di ogni ingranaggio sono in `src/calibres/breguet569/data/layout.ts`.

| Punto dubbio | Che cosa si è visto | Decisione |
| --- | --- | --- |
| Pignone di scappamento | solo di fianco, 41 e 54: da 13 a 16; il modulo dà 16,3 ± 0,7 | 16: 18.000 alternanze con 120 e 20 denti non permettono altro |
| Pignone della gabbia | solo di fianco, 41: le linee visibili si accordano meglio con 12 o 13 | 14: il diametro dà da 13,4 a 13,8, e solo 14 dà 60 giri all’ora. Le linee possono essere riflessi |
| Pignone dell’albero dei minuti | 63 e 74: da 16 a 18 | 18: un giro all’ora dalla ruota del conoide |
| Rinvio di carica | un conteggio aveva dato prima 38 | 37: tutti i denti trovati uno per uno in 61, e interassi con modulo 0,14 |
| Dentatura piana di carica | 28 ± 1 | 28: interasse misurato 4,59, 28 denti danno 4,55 e 29 danno 4,62, quindi 29 non è escluso |
| Pignone calzante | in nessuna fotografia; in 74, 24 ± 1 | 24, con 72, 12 e 48 per esattamente 12 a 1. Il pignone della minuteria non si vede affatto: ESTIMATED |
| Pignone del satellite nel conoide | nascosto ovunque | 14 ± 1 dal suo interasse |
| Pignone di carica e pignone scorrevole | di taglio | 14, ESTIMATED |

La ruota del conoide e il conoide non sono un pezzo solo: il differenziale fra i due fa girare il conoide 0,844 volte la velocità della ruota, un giro in 9,47 h. Con 13 o 15 ali sul pignone del satellite sarebbero 9,35 o 9,60 h.

## Verso dello scappamento

In 45, ripresa dal lato quadrante, i denti a clava della ruota di scappamento pendono in senso orario. La gabbia gira in senso orario e la sua ruota fissa è esterna: anche questo richiede una ruota di scappamento oraria rispetto alla gabbia. Le due cose concordano: lo scappamento comune, che gira in senso antiorario, è usato capovolto (`escapementFace: 'caseback'`).

Le leve dell’ancora abbracciano 61° attorno all’asse di scappamento, tre passi e mezzo di 20 denti (63°). Angolo di levata, riposo, tiraggio e caduta non sono pubblicati e non si possono misurare: ESTIMATED.

## Conoide, catena e tamburo

- **Catena incrociata.** In 62 e 63 la catena lascia il conoide da un lato e incontra il tamburo dall’altro, quindi i due girano in versi opposti: durante la marcia il tamburo in senso orario, il conoide in senso antiorario. VERIFIED.
- **Gola.** In 76 sale in senso antiorario dal suo gancio. Raggi della catena 7,2 al piede e 5,2 in cima (± 0,1), 0,54 mm di altezza a ogni giro. La gola è lunga da 6,1 a 6,6 giri; il modello ne usa sei, numero suggerito anche dalla stella d’arresto a sette posti. Classe: RECONSTRUCTED per il numero di giri.
- **Catena.** 73 mostra circa 152 maglie, alternate di 2,05 e 1,22 mm fra i ribattini, 248 mm in tutto. Questo numero non è servito a costruire il modello. Con sei giri sul conoide la lunghezza necessaria è di 249 mm.
- **Tamburo.** Corpo Ø 12,8, coperchi Ø 13,2 e 13,8. La catena è agganciata in alto; sul tamburo dell’orologio scarico l’ultimo giro è in basso, di fronte al piede del conoide. Per sei giri del conoide il tamburo ne fa 5,46. Le due molle si vedono solo nella vista esplosa: ESTIMATED.

## Altezze

| Elemento | Profondità, mm | Incertezza | Classe |
| --- | --- | --- | --- |
| Platina, campo rialzato e campo basso del lato fondello | da 0 a 3,1; da 0 a 1,8 | 0,1; 0,2 | RECONSTRUCTED: bordo in 21, 22, 35, 62 |
| Ponte della rimessa all’ora, faccia esterna | 4,44 | 0,1 | RECONSTRUCTED, 21 |
| Punta dell’albero dei minuti | -6,46 | da -6,2 a -6,5 | RECONSTRUCTED |
| Quadrante, faccia superiore; ponte del quadrante | -5,5; -5,05 | 0,1 | RECONSTRUCTED, 21, 22, 35 |
| Ponte della gabbia, faccia superiore | -6,15 | 0,1 | RECONSTRUCTED, 19 con 21 e 22 |
| Conoide: flangia; cima | da -0,6 a 0,42; -4,15 | 0,1 | RECONSTRUCTED, tre fotografie |
| Tamburo: coperchio inferiore; superiore | -0,1; -4,2 | 0,1 | RECONSTRUCTED, 37, 62 |
| Gabbia, da perno a perno | lunga 9,1 | 0,15 | RECONSTRUCTED, 41, dove i due perni sono tagliati dal bordo |
| Denti della ruota fissa | da -0,2 a 0,12 | 0,1 | RECONSTRUCTED, 22, 35, 62 |
| Ruota grande, seconda ruota, ruote della rimessa | `layout.ts` | 0,2 | ESTIMATED, impilate fra le facce misurate di platina e ponti |
| Interno di tamburo e conoide; minuteria | `layout.ts` | 0,3 | ESTIMATED, nell’ordine delle viste esplose |

**Altezza totale.** I pezzi sopra la platina arrivano a 6,2-6,5 mm e quelli sotto a 4,44: da 10,7 a 10,9 mm. Il costruttore stampa 10,9. Le altezze sono state misurate prima di fare la somma; poi la punta dell’albero è stata messa all’estremo superiore del suo intervallo.

**Spazio per la gabbia.** Il suo anello passa sopra la flangia del conoide, a 0,6 mm dalla catena sul cono; la ruota di scappamento passa a 0,1 mm o meno dal secondo giro della catena. Questo gioco è più piccolo dell’incertezza della misura.

## Forme

| Pezzo | Base | Classe |
| --- | --- | --- |
| Ponti, cricchi, molle, leve della rimessa all’ora | contorni in 57 e 58, proiettati alla loro altezza | VERIFIED in pianta |
| Ponte di tamburo, conoide e quadrante | bracci e piedi in 19; parete fra disco e platina da 21, 66 e 67 | VERIFIED per i bracci, RECONSTRUCTED per la parete |
| Ponte della gabbia, stella d’arresto e scatto, scala della riserva | 19 | VERIFIED |
| Gabbia | 45 e 53 in pianta, 41 in altezza; anello Ø 16,7 (S4 stampa 17) | VERIFIED |
| Bilanciere | 47; Ø 13,4 (S4 stampa 13); quattro interruzioni a 45° con le viti d’oro | VERIFIED |
| Spirale | 47: 13,1 spire piane da 0,65 a 3,22 mm, antioraria verso l’esterno | VERIFIED; spessore e altezza della lamina ESTIMATED |
| Curva superiore | 47, con la spirale fuori dall’orologio: 294° dalla piastrina di unione al pitone. Pitone collocato con 43 | RECONSTRUCTED |
| Ancora | in 45 solo corna e leve di rubino | ESTIMATED fra l’uno e le altre |
| Cavità della platina | lato fondello: cerchi in 85, con centri entro 0,3 mm da quelli delle ruote; lato quadrante: 34 e 63 | RECONSTRUCTED; profondità ± 0,2 |
| Viti | 62, da 19, 43, 45, 57, 58, 63; quelle dentro tamburo e conoide dalle viste esplose | posizioni VERIFIED o RECONSTRUCTED una per una; gambi ESTIMATED |

**La curva Breguet nel modello.** Curva Breguet e spire piane sono un'unica lamina elastica con la forma misurata, 15,8 mm su 176, trattenuta dal piedino nel pitone e dalla virola. Conserva la lunghezza e si flette in pianta; le due altezze sono solo disegnate. La piastrina di giunzione, lunga 0,55 mm, si flette come la lamina. Una curva terminale che mantiene le spire esattamente concentriche ha il baricentro in un punto dato dalla condizione di Phillips. La curva misurata non la rispetta: la spirale è stata fotografata fuori dall'orologio. Nel modello le spire si spostano quindi ancora di lato, fino a 0,3 mm.

**Gabbia e porta-pitone.** Fotografie 43, 44 e 48. I piedini della gabbia superiore si assottigliano sull'anello e sono tenuti in linea da due spinette d'acciaio ciascuno. Il porta-pitone è un anello aperto attorno al collare della gabbia, allargato in un settore; sopra vi è una piastrina lucida con due viti incassate. Le sue altezze sono stimate. Le viti di regolazione hanno la testa squadrata. Il rubino del ponte della gabbia è montato in un castone dorato, fotografia 30.

**Estremità della spirale.** Si vedono nelle fotografie 44 e 47. All'interno, una virola di silicio con tre lobi aperti, in un solo pezzo con le spire. All'esterno, un piedino di silicio a T, il cui collo entra in una fessura del pitone di ottone. Anello e fori della virola sono stimati.

## Leva accanto alla ruota fissa, e arresto

La leva accanto alla ruota fissa (32, 33) non ferma il bilanciere. Il testo di S3 la descrive come una sicurezza che impedisce alla gabbia di sollevarsi dopo un urto violento. Nessuna immagine mostra un arresto dei secondi.

Il pezzo accanto al conoide è una stella con sei denti corti e un dito lungo, tenuta da uno scatto (19, 28, 63). Conta i giri del conoide. Non si vede come la flangia muova i denti corti.

## Conflitti e punti aperti

- Pignoni della gabbia e di scappamento: il conteggio di fianco non concorda con il numero che chiude il ruotismo (vedi sopra).
- Indicatore della riserva: anelli di 54 e 80 denti, contati in 68. Con satelliti semplici la freccia farebbe 1,7 giri. La scala è lunga solo circa 24° e richiede un ulteriore rapporto di 3/2 nei satelliti, che sono nascosti. RECONSTRUCTED.
- Giri di corona per una carica completa: 112 secondo le ruote, con un pignone di carica solo ESTIMATED. Nessuna fonte dà un numero.
- In 57 una vite sta nella cavità del cricco del tamburo, in 58 nello stesso punto c’è un foro vuoto. Il suo compito non è noto e la vite è omessa.
- Sotto i satelliti dell’indicatore della riserva la vista esplosa mostra qualcosa di rosso. Se sono rubini, l’elenco dei 43 va cambiato ([specifiche](specifications.md)).

## Non misurati

Interno del tamburo e delle molle; faccia inferiore dei ponti, tranne 61, 66 e 67; seconda tacca dello scatto della tiretta e corsa dell’albero di carica (0,8 mm, ESTIMATED); forma delle corna e del disco; gioco dei perni; spessore dei rubini; filettature.

## Modifiche fatte costruendo i solidi

- **Tiretto e bascula.** Le loro dita passano sotto l'albero di carica, da 0,25 a 0,6 mm più in profondità del resto del pezzo. Sulle fotografie se ne vede solo il contorno.
- **Anello di ritegno del conoide.** Il foro è di 13,96 mm invece di 12,4, perché i tre appoggi di rubino vi stiano dentro.
- **Piede della gabbia.** La base è aperta attorno al pignone di scappamento; il piede con il suo rubino pende da due pareti ai suoi lati.
- **Vite del ponte della seconda ruota.** Il gambo (sempre una stima) è lungo 0,65 mm, per non toccare la ruota fissa.
- **Molla del cricco del conoide.** Termina sulla coda del cricco, prima della vite che la linea tracciata attraverserebbe.
