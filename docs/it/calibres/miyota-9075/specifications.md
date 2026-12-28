# Miyota 9075: specifiche e fonti

[English](../../../calibres/miyota-9075/specifications.md) | **Italiano**

Non è un documento ufficiale Miyota o Citizen.

- **VERIFICATO**: stampato da Miyota, oppure contato o visto senza ambiguità sui suoi disegni e su fotografie.
- **RICOSTRUITO**: ricavato da un disegno, da una fotografia o da un vincolo cinematico.
- **STIMATO**: ipotesi plausibile.

## Quale variante

Il modello riproduce il **Miyota 9075**, un automatico con secondi al centro, data, una lancetta delle 24 ore e una lancetta delle ore che si sposta a ore intere. La lancetta delle 24 ore conserva l'ora di casa e quella delle ore indica l'ora locale: questo schema si chiama flyer, true o traveller's GMT. Un caller GMT funziona al contrario e non è simulato.

| Calibro | Indicazioni | Rapporto con questo modello |
| --- | --- | --- |
| 9015 | ore, minuti, secondi, data | movimento base. Secondo S7 i due sono identici dal lato dei ponti, a parte la scritta sul rotore. Usato per vedere ciò che le fotografie del 9075 nascondono |
| 9039 | ore, minuti, secondi | gemello del 9015 senza data, non usato |
| **9075** | ore, minuti, secondi, data, lancetta delle 24 ore | **il calibro riprodotto**, con la data a ore 3 come in S1 e S2 |

L'elenco parti indica il disco della data come 108-P7XX: gli ultimi caratteri stanno per le versioni della stampa. Quadrante e lancette del modello sono originali.

## Movimento

| Voce | Valore | Classe | Fonte |
| --- | --- | --- | --- |
| Misura | 11 ½ linee, Ø 26,00 mm | VERIFICATO | S1 p.1, S4 p.1 |
| Incassaggio | Ø 25,60 mm | VERIFICATO | S4 p.1 |
| Spessore | 4,92 mm | VERIFICATO | S1 p.1. S4 p.1 concorda: contando dal lato quadrante dell'anello distanziale, il rotore finisce a 4,92 mm. I 5,12 mm che vi sono quotati sono lo spazio richiesto dal movimento, 0,20 mm in più; questa lettura è dedotta |
| Rubini | 24 | VERIFICATO | S1 p.1 |
| Posto dei rubini | sei nella platina (bariletto, ruota di centro, mediana, scappamento, ancora, ruota d'inversione); tre nel ponte della ruota di centro (ruota di centro, ruote di riduzione 2 e 3); sette nel ponte grande (bariletto, mediana, ruota dei secondi, scappamento, inversione, riduzioni 2 e 3); uno nel ponte dell'ancora; quattro negli ammortizzatori; due levate; un'ellisse | RICOSTRUITO | 17 si vedono in fotografia: 14 sul 9075 (S6), tre sul ponte della ruota di centro del 9015 (S9); quelli degli ammortizzatori e le levate sono in S3 e S5; l'ellisse è data per scontata. La somma dà i 24 dichiarati |
| Frequenza | 28.800 alternanze all'ora, 4 Hz | VERIFICATO | S1 p.1 |
| Angolo di levata | 51° | VERIFICATO | S1 p.1 |
| Riserva di marcia | circa 42 h | VERIFICATO | S1 p.1 |
| Precisione | da -10 a +30 s al giorno; differenza fra le posizioni sotto i 30 s | VERIFICATO | S1 p.1 |
| Carica con il rotore | un solo verso, orario visto dal lato del rotore | VERIFICATO | S1 p.1 e p.2, frecce |
| Carica a mano | corona in senso orario; 40 giri per la carica completa, da 15 a 20 per avviare l'orologio | VERIFICATO | S1 p.2, S2 p.1 |
| Estremità esterna della molla | brida slittante | RICOSTRUITO | richiesta dalla carica automatica; Miyota non la descrive |
| Ruota d'inversione | accoppiamento chiuso all'interno, probabilmente a satelliti | RICOSTRUITO | S8, sul 9015; l'autore non ha potuto aprirla senza danni |
| Cricco | il suo becco poggia contro il bordo della ruota d'inversione | RICOSTRUITO | fotografie S6 e S9. Che trattenga la molla attraverso il ruotismo automatico è dedotto |
| Regolatore | racchetta con due spinette, scala sul ponte, porta-pitone mobile con una vite | VERIFICATO | S3, S5 p.1, S6 |
| Ammortizzatori | controperno e rubino forato, ognuno in una molla | VERIFICATO | S3. Il nome Parashock viene da fonti secondarie sul 9015 (S8, S9) |
| Albero di carica | asse 2,55 mm sotto il piano del quadrante, filetto S0.9 con passo 0,225 mm, lungo 19,92 mm | VERIFICATO | S4 p.1 e p.3 |
| Sedi delle lancette | 24 ore Ø 2,00 mm, ore Ø 1,52 mm, minuti Ø 1,00 mm, secondi Ø 0,17 mm, dal quadrante verso l'alto | VERIFICATO | S4 p.1 per i diametri; l'ordine segue da S5 p.2 e p.3 |
| Quadrante | spesso 0,40 mm, foro centrale Ø 2,50 mm, due piedini Ø 0,70 mm, finestra della data 2,70 × 2,00 mm | VERIFICATO | S4 p.2 |
| Stella della lancetta delle ore | 12 punte | VERIFICATO | S5 p.2, S6 |
| Numeri di denti | vedi l'analisi cinematica | VERIFICATO / RICOSTRUITO | contati; Miyota non pubblica una tabella |

## Corona

| Posizione | Funzione | Classe | Fonte |
| --- | --- | --- | --- |
| A, premuta | carica la molla | VERIFICATO | S2 p.1 |
| B, intermedia | sposta la lancetta delle ore a ore intere nei due versi, e con lei la data; le altre lancette proseguono | VERIFICATO | S2 p.2; S7 e S10 per i due versi |
| C, tutta estratta | regola minuti e lancetta delle 24 ore, e con loro la lancetta delle ore; i secondi si fermano | VERIFICATO | S2 p.2 per la regolazione; leva di arresto in S3 e S5 p.1; S10 per l'arresto |

Non c'è una correzione rapida separata della data: due giri della lancetta delle ore la spostano di un giorno. Quando la lancetta torna indietro oltre la mezzanotte la data ritorna in ritardo. Miyota dice che fra le 21:00 e mezzanotte bisogna continuare a girare indietro finché la data cambia (S2 p.2). Il modello prende le 21:00 come momento del ritorno: è una stima, perché Miyota indica solo l'intervallo.

La simulazione numera 0, 1 e 2 le tre posizioni.

Nel modello le lancette vanno contro la corona: vista da fuori, in B e in C il senso antiorario le porta avanti. Segue dal lato in cui il pignone scorrevole incontra il rinvio; Miyota non lo indica (RICOSTRUITO).

## Come restano separate le due ore

1. Il pignone della ruota di minuteria muove la dentatura superiore del gruppo della ruota delle ore. Questa segna l'ora di casa, e da lei la ruota intermedia 087-C22 muove la lancetta delle 24 ore.
2. La lancetta delle ore sta sulla ruota inferiore, che ha una stella a dodici punte. Lo scatto, portato dalla ruota superiore e spinto dalla sua molla, trattiene la stella.
3. La dentatura della ruota a stella ingrana sempre con il ruotismo del correttore. La dentatura superiore della ruota intermedia 1 muove la ruota con il dito della data: la data segue l'ora locale.
4. In posizione B la corona gira il rinvio, che incontra la ruota intermedia 2 del correttore; in posizione C la leva lo ha spostato sulla ruota di minuteria.

S7 descrive gli stessi percorsi in base al proprio smontaggio, e S5 p.2 concorda.

**Nomi.** La «24hour wheel» di Miyota (103-A28) comanda la **data**. La **lancetta** delle 24 ore sta sulla «Hour wheel (Second)» (075-B43). La tavola usa il nome «Hour wheel (Second)» anche per la ruota superiore del gruppo della ruota delle ore. In questo progetto i pezzi si chiamano ruota conduttrice della data, ruota della lancetta delle 24 ore e ruota delle ore.

Il brevetto Citizen [JP6180296B2](https://patents.google.com/patent/JP6180296B2/en) mostra lo stesso principio: una stella a dodici denti, una leva imperniata e una molla separata. Nessuna fonte lo collega al 9075, e non è usato come prova.

## Fonti

| Id | Documento | Uso | Attendibilità |
| --- | --- | --- | --- |
| S1 | [Miyota, Cal. 9075, scheda tecnica](https://miyotamovement.com/uploads/product/product_q7oxcb0QX4ifOT9vmZ.pdf) | valori della tabella, versi di carica | primaria |
| S2 | [Miyota, Cal. 9075 Instruction manual](https://miyotamovement.com/uploads/product/product_8r5cxz6kJWKDGSpU3w.pdf) | posizioni della corona, data | primaria |
| S3 | [Miyota, Cal. 9075 Parts List](https://miyotamovement.com/uploads/product/product_awnkd0rbXJcW2B3ExM.pdf) | nomi, numeri e quantità | primaria |
| S4 | [Miyota, disegni del Cal. 9075](https://miyotamovement.com/uploads/product/product_m9YtwqQGFnByRxrUZS.pdf) | ingombro per la cassa, quadrante, albero, anello d'incassaggio | primaria; nessun pezzo interno. Porta le scritte «provisional» e «confidential», ma Miyota la pubblica sul suo sito |
| S5 | Miyota, Assembly - Disassembly chart, pagine [1](https://miyotamovement.com/uploads/product/product_odLsJm09HtPzC2UfXx.jpg), [2](https://miyotamovement.com/uploads/product/product_jT5rGU3dvbZk2iF17Q.jpg) e [3](https://miyotamovement.com/uploads/product/product_ZnhaG105zCpMNbQe7s.jpg) | pezzi, ordine di montaggio, assi e denti | primaria; è un'illustrazione, quindi forme e conteggi sono controllati altrove |
| S6 | [Monochrome Watches, smontaggio di un 9075](https://monochrome-watches.com/miyota-9075-automatic-true-traveller-gmt-movement-deconstruction-history-miyota-manufacture-technical-perspective/) | fotografie nitide | secondaria; le fotografie sono una buona prova, il testo chiama «24-hour wheel» il pezzo con il dito della data, come Miyota |
| S7 | [Watch movements, The Miyota 9075 with true GMT function](https://watch-movements.eu/blog/en/2023/01/29/the-miyota-9075-with-true-gmt-function/) | quali ruote girano in B e in C | secondaria; uno smontaggio reale. L'altezza di 4,95 mm della sua tabella è un refuso, che l'autore corregge in 4,92 mm |
| S8 | [Watch movements, Inside the Miyota 9015](https://watch-movements.eu/blog/en/2016/12/04/inside-the-miyota-9015/) | ruotismo di carica e ruota d'inversione del movimento base | secondaria, in tedesco |
| S9 | [Monochrome Watches, smontaggio di un 9015](https://monochrome-watches.com/miyota-9015-automatic-movement-deconstruction-history-miyota-manufacture-technical-perspective) | rubini sotto il bariletto e il ponte | secondaria; movimento base, non il 9075 |
| S10 | [Jack Mason, manuale d'uso JM-D303](https://cdn.shopify.com/s/files/1/0027/2357/7914/files/WI_JM-D303-001.pdf) | secondi fermi, data nei due versi | secondaria; manuale di un orologio con questo calibro |

La [pagina prodotto](https://miyotamovement.com/product/9075/) di Miyota è attendibile e porta a S1-S5. La [pagina generale dei documenti](https://miyotamovement.com/downloads/) non ha file dedicati al solo 9075.

Nessun documento, disegno o fotografia è incluso nel progetto.
