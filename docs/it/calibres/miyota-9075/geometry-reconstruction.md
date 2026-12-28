# Miyota 9075: ricostruzione della geometria

[English](../../../calibres/miyota-9075/geometry-reconstruction.md) | **Italiano**

Riferimento: X = ore 3 (corona), Y = ore 12, Z = lato quadrante. Le profondità sono millimetri sotto l'appoggio del quadrante. Classi: VERIFIED = stampato da Miyota, oppure misurato o contato senza ambiguità; RECONSTRUCTED = dedotto da prove; ESTIMATED = ipotizzato.

Fonti, citate e mai riprodotte: **disegno** = [907500C0, 907500D0, A05000S0](https://miyotamovement.com/uploads/product/product_m9YtwqQGFnByRxrUZS.pdf); **tavola** = tavola di montaggio, pagine [1](https://miyotamovement.com/uploads/product/product_odLsJm09HtPzC2UfXx.jpg), [2](https://miyotamovement.com/uploads/product/product_jT5rGU3dvbZk2iF17Q.jpg), [3](https://miyotamovement.com/uploads/product/product_ZnhaG105zCpMNbQe7s.jpg); [elenco delle parti](https://miyotamovement.com/uploads/product/product_awnkd0rbXJcW2B3ExM.pdf); [specifica](https://miyotamovement.com/uploads/product/product_q7oxcb0QX4ifOT9vmZ.pdf); **fotografie** = Monochrome Watches, [9075](https://monochrome-watches.com/miyota-9075-automatic-true-traveller-gmt-movement-deconstruction-history-miyota-manufacture-technical-perspective/) e [9015](https://monochrome-watches.com/miyota-9015-automatic-movement-deconstruction-history-miyota-manufacture-technical-perspective), il secondo soprattutto per le parti con lo stesso numero nei due elenchi.

## Metodo

- **Un'unica proiezione isometrica.** I cerchi della tavola sono ellissi di rapporto 0,577 (misurato da 0,572 a 0,579). Allungando la pagina di √3 le facce orizzontali diventano viste in pianta; le altezze spostano i punti solo in verticale.
- **Scala.** Quattro elementi con posizione stampata (bariletto, due fori delle grappe, foro per togliere l'albero) danno a pagina 1 24,53 px/mm e un azimut di 40,03°, con residui di 0,03 px. I bordi di Ø 26,00 e 23,40 mm danno da 24,52 a 24,58 px/mm.
- **Assi senza ipotesi sulle altezze.** Le pagine 1 e 2 mostrano i due lati della platina. Il posto orizzontale sulla pagina non dipende dall'altezza, quindi due pagine danno X e Y; il posto verticale dà poi la profondità. Le parti viste da un solo lato sono localizzate su guardie sottili, allineate con fori noti.
- **Denti.** Si segue in pianta il bordo della faccia superiore, si contano i denti e si calcola il periodo sui soli archi visibili. Un conteggio indipendente di un altro lettore concorda.
- **Fotografie.** Adattate a 17 fori del ponte lasciano uno scarto quadratico medio di 0,04 mm; a 18 punti del lato quadrante, ad altezze diverse, 0,12 mm.

## Assi

± 0,03 mm dove sono stati usati i due lati, ± 0,06 altrove. I valori sono in `src/calibres/miyota9075/data/layout.ts`.

| Asse | X; Y | Letto su | Classe |
| --- | --- | --- | --- |
| Bariletto | 1,710; 6,381 | stampato | VERIFIED |
| Ruota di centro / scappamento / bilanciere / minuti / invertitore | -4,60; 3,51 / -2,14; -2,01 / 1,57; -6,39 / 2,17; -1,97 / -7,02; 0,90 | due lati | VERIFIED |
| Ruota terza | -2,83; 1,05 | pagina 1, due distanze uguali dalle sue ruote da 60, fotografie | VERIFIED |
| Ancora | -0,35; -4,19 | ponte dell'ancora, con due spine viste dai due lati | VERIFIED |
| Intermedia delle 24 ore / ruota della data | -3,39; -1,30 / 6,36; 0,13 | platina del calendario / guardia del disco della data | VERIFIED |
| Correttore / intermedie 1 e 2 | 2,15; 2,34 / 4,14; 2,98 / 5,60; 1,48 | guardia della ruota dei minuti | VERIFIED |
| Scorrevole 2 / riduzioni 2, 3, 4 | 5,28; 4,85 / -6,87; 2,93 / -5,28; 4,56 / -1,62; 5,14 | ponte e guardie | VERIFIED |
| Ruota di corona / scorrevole 1 / riduzione 1 | 6,24; 0 / 5,13; 2,07 / -5,48; -1,66 | sull'asse dell'albero / centro dell'asola / pagina 1 e fotografia | RECONSTRUCTED |

## Ingranaggi

| Coppia | Denti | Interasse | Modulo | Prova |
| --- | --- | --- | --- | --- |
| Bariletto / pignone di centro | 96 / 15 | 6,94 | 0,125 | fotografia (9015, stessa parte) / tavola; vedi sotto |
| Ruota di centro / pignone terzo | 60 / 10 | 3,02 | 0,086 | tavola / nascosto, chiuso dal treno |
| Ruota terza / pignone dei secondi | 90 / 9 | 3,02 | 0,061 | tavola / in parte nascosto, chiuso dal treno |
| Ruota dei secondi / pignone di scappamento | 84 / 7 | 2,94 | 0,065 | tavola / fotografia |
| Pignone terzo / ruota motrice del calzante | 10 / 60 | 3,02 | 0,086 | come sopra / tavola |
| Pignone calzante / ruota dei minuti | 14 / 35 | 2,93 | 0,120 | per metà nascosto, chiuso da 1/12 / tavola |
| Pignone dei minuti / ruota delle ore | 10 / 48 | 2,93 | 0,101 | tavola |
| Ruota delle ore / intermedia delle 24 ore | 48 / 24 | 3,62 | 0,101 | tavola; 24 in parte nascosto, chiuso da 1/24 |
| Pignone intermedio / ruota della lancetta 24 ore | 15 / 60 | 3,62 | 0,097 | tavola |
| Ruota a stella / correttore | 36 / 17 | 3,17 | 0,120 | tavola |
| Correttore / intermedia 1 / intermedia 2 | 17 / 18 / 17 | 2,10; 2,09 | 0,120 | tavola; per il 18 vedi sotto |
| Pignone dell'intermedia 1 / ruota della data | 12 / 48 | 3,62 | 0,120 | tavola |
| Pignone di carica / ruota di corona | 18 / 18 | angolo retto | 0,152 | tavola; un dente del pignone è coperto, ± 1 |
| Ruota di corona / scorrevoli 1 / 2 | 18 / 13 / 24 | 2,35; 2,78 | 0,151 | tavola |
| Pignone della scorrevole 2 / rocchetto | 15 / 50 | 3,88 | 0,119 | fotografia, quattro denti deboli / tavola |
| Dentatura del rotore / riduzione 1 | 51 / 46 | 5,72 | 0,118 | fotografia (9015) e tavola, ± 1 / tavola |
| Pignone della riduzione 1 / invertitore | 18 / 37 | 2,98 | 0,108 | fotografia / tavola |
| Pignone dell'invertitore / riduzione 2 | 10 / 26 | 2,04 | 0,113 | fotografia / tavola |
| Pignone della riduzione 2 / riduzione 3 / riduzione 4 | 8 / 37 / 35 | 2,28; 3,71 | 0,101; 0,103 | fotografia / tavola / tavola |
| Pignone della riduzione 4 / rocchetto | 8 / 50 | 3,55 | 0,123 | fotografia / tavola |

Chiusure esatte: 60/10 × 90/9 = 60 giri dei secondi all'ora; × 84/7 × 2 × 20 = 28.800 alternanze (20 denti di scappamento sulla tavola). Pignone calzante 60/10 × 10/60 = 1. Ruota delle ore 14/35 × 10/48 = 1/12; lancetta 24 ore × 48/24 × 15/60 = 1/24. Ruota della data dalla lancetta delle ore 36/18 × 12/48 = 1/2: un giro in 24 ore di tempo **locale**, nei due sensi. In B pignone scorrevole e rinvio hanno 12 denti ciascuno: un giro di corona è 12/36 della lancetta delle ore, **quattro ore**.

Carica: il bariletto fa un giro in 6,4 h, quindi 42 h sono 6,56 giri, 29,2 della corona (0,225 di rocchetto ciascuno) oppure 865 del rotore. I 40 giri di corona della specifica vanno oltre; la briglia scorrevole lo permette.

I sensi come controllo: con queste coppie il rotore carica quando gira in senso orario visto dal fondello, come mostra la freccia della specifica.

- **Bariletto, 96.** La tavola ammette 95 o 96. Su una fotografia quasi frontale dello stesso bariletto (001-992) la fase della dentatura seguita per tutto il giro dà 96; 95 compare solo in una fascia dove il segnale svanisce. Il modulo con 15 ali è allora 0,125.
- **Intermedia 1 del correttore, 18.** La sola tavola ammette 18 o 19, perché il pignone copre parte della ruota. Il modulo di 0,120 comune a tutto il ruotismo correttore richiede 18, e con 19 la data si sposterebbe di oltre un'ora al giorno.
- **Rocchetto.** I suoi pignoni da 8 e 15 ali danno moduli di 0,123 e 0,119. I conteggi sono chiari; un profilo corretto del pignone piccolo è una ragione possibile, non dimostrata.

## Che cosa si è capito del meccanismo

- In B il rinvio incontra la **ruota intermedia 2 del correttore**; quella chiamata time corrector wheel sta accanto alla ruota a stella. Le due intermedie hanno assi separati.
- Il **cricco agisce sulla ruota inferiore dell'invertitore**, non sul rocchetto: lo mostrano due fotografie. Il ruotismo di riduzione resta ingranato con il rocchetto e così trattiene la molla.
- Il pignone terzo riceve il moto dalla ruota di centro e lo dà alla ruota motrice del pignone calzante.
- Il braccio della leva di arresto sta nella gola del pignone scorrevole; la punta riposa a circa 1,1 mm dal bordo del bilanciere.
- 17 rubini di perno, due leve dell'ancora, il rubino del disco e quattro negli antiurto fanno i 24 documentati.

## Altezze

L'appoggio del quadrante è il lato quadrante del distanziale 212-B12, da cui conta il disegno: il rotore finisce così ai 4,92 documentati.

| Elemento | Profondità, mm | Classe |
| --- | --- | --- |
| Distanziale; bordo della platina del calendario; platina; flangia; asse dell'albero | 0-0,40; 0,40-1,00; 1,20-2,85; 1,70-2,20; 2,55 | VERIFIED, disegno |
| Ripiano del ponte; cima del ponte; massa del rotore | 2,85-3,35; 4,42; 3,62-4,91 | VERIFIED, disegno |
| Rubini della platina, faccia verso il treno: bariletto, centro, terza, scappamento, ancora, invertitore | 1,76; 1,43; 1,32; 2,05; 1,68; 1,87 | RECONSTRUCTED, ± 0,05 |
| Rubini del ponte: bariletto e riduzioni 2, 3; terza; scappamento; invertitore | 4,31; 3,83; 4,02; 3,92 | RECONSTRUCTED, ± 0,05 |
| Bariletto; i suoi denti, verso il quadrante | 2,00-3,10; 2,00-2,35 | RECONSTRUCTED, ± 0,1 |
| Altre ruote, leve, molle | `layout.ts` | ESTIMATED, da ± 0,1 a 0,2: impilate nell'ordine di montaggio |

Le parti rotanti, trattate come cilindri, e le parti piane ricalcate sono state confrontate a coppie: occupano la stessa profondità solo dove ingranano, scorrono, o dove è previsto un incavo, un'apertura o un gomito. Il controllo non comprende gli incavi della platina, che non sono stati misurati.

## Meccanismo di carica e messa all'ora

- Il tiretto gira in (9,40; -1,94), il foro per togliere l'albero nel disegno. Il suo braccio riempie la gola dell'albero, da 8,405 a 9,55 mm dal centro.
- Le tacche della sua molla distano circa 12,5°: corsa dell'albero 0,43 e 0,87 mm, RECONSTRUCTED, ± 0,1.
- L'asola della leva di comando ha un livello per A e B e un altro per C, circa 10° di rotazione; gli interassi richiedono 7,2° fra l'intermedia 2 e la ruota dei minuti.
- Controllo: una fotografia mostra la posizione B. Rinvio e perni delle due leve stanno entro 0,2 mm dai posti calcolati.
- Il pignone scorrevole tocca il rinvio dal lato quadrante dell'albero, quindi la corona girata in senso orario da fuori muove le lancette all'indietro in B e in C: RECONSTRUCTED dalle altezze, non visto in un documento.

## Forme

I contorni seguono le facce superiori della tavola (VERIFIED nella forma, posti ± 0,1 mm); il rotore viene dal disegno. La molla del tiretto è rifilata fino a 0,1 mm accanto all'intermedia 2; le asole di bascula e leva di comando sono lette a occhio. Raggi del bilanciere 4,23 e 3,75 mm, due razze: RECONSTRUCTED. Regolatore: spinette 161°, pitone 216,7°; la spirale va verso l'esterno in senso antiorario vista dal quadrante; spire e lamina ESTIMATED. Le 31 viti sono localizzate entro ± 0,1 mm; dimensioni e profondità ESTIMATED.

## Che cosa non si sa

Altezze interne oltre a quelle elencate; interno del bariletto; quale ruota dell'invertitore gira libera (assunta: la superiore) e i denti di quella inferiore (assunti: 37); denti Breguet del pignone scorrevole; suo posto lungo l'albero (± 0,2); angoli di riposo, tiro e caduta; incavi della platina; filettature.

## Correzioni fatte costruendo i solidi

- **Dito della data.** La sua piastrina sta 0,35 mm sopra i denti della ruota, perciò sulla tavola isometrica appare spostata. Tracciato attorno al centro dei denti, il dito sarebbe entrato nel disco della data; attorno al proprio perno la punta sta a 2,17 mm, contro i 2,18 misurati a parte.
- **Mensola destra del ponte grande.** Il tracciato esce fino a 0,5 mm dal cerchio di incassatura, cosa impossibile: il modello lo taglia lì. Lo stesso vale per le estremità del ponte del bilanciere e della platina del calendario, di 0,2 mm al massimo.
- **Rubino inferiore della ruota di scappamento.** Posto 0,1 mm più in profondità della misura, per liberare la ruota conduttrice della calzante.
- **Bascula e leva di comando.** Ridotte di 0,2 mm al massimo dove passano accanto alla ruota di minuteria e al bariletto.
- **Razze delle ruote.** Contate sulla pagina 1 della tavola: cinque su ruota di centro, mediana e dei secondi, quattro sulla ruota di scappamento.
