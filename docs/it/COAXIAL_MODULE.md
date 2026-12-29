# Modulo dello scappamento co-assiale

[English](../COAXIAL_MODULE.md) | **Italiano**

Lo scappamento inventato da George Daniels, come modulo che non appartiene a nessun calibro: `src/calibres/common/coaxial/`. Un calibro consegna dei numeri e riceve uno scappamento funzionante. L'Omega 8800 è il primo a usarlo; un altro calibro, con frequenza, misure o lato diversi, darebbe altri numeri e qui non cambierebbe nulla.

## Che cosa contiene

| File | Contenuto |
|---|---|
| `CoaxialGeometry.ts` | `CoaxialSpec` (ciò che un calibro dichiara) e il disegno chiuso: levate, cadute, contatti. Senza three.js |
| `CoaxialEscapement.ts` | Moto di ruota, ancora e bilanciere in dieci fasi, dietro il contratto condiviso `Escapement` |
| `shapes.ts` | Pianta di ogni pezzo |
| `build.ts`, `rows.ts` | Solidi ai livelli scelti dal calibro, e voci del suo registro |
| `tests/coaxial/` | Test su due serie di numeri: le proporzioni dei disegni Omega, e un caso di prova specchiato, ruotato, a 4 Hz |

Il codice condiviso conosce solo `Escapement`: fasi, percorso dell'energia, contatti. `src/simulation` non sa che questo modulo esiste, e il modulo non importa alcun calibro. I test controllano entrambe le cose.

## I pezzi

Una ruota con due corone di otto denti sullo stesso albero. La corona grande è trattenuta da due levate di riposo dell'ancora e spinge il bilanciere attraverso una levata del disco. La corona piccola spinge una terza levata dell'ancora. Il disco porta anche il perno che muove la forchetta.

I pezzi che in pianta si incrocerebbero stanno a livelli diversi: corona piccola e disco del perno, ancora, corona grande e disco.

## Dieci fasi

Visto dal quadrante, ruota in senso orario, con l'ancora a sinistra della linea dalla ruota al bilanciere:

| Fase | Bilanciere | Ruota |
|---|---|---|
| riposo sulla levata d'entrata | libero | ferma |
| disimpegno | antiorario, muove l'ancora | cede un poco: tiraggio |
| caduta | antiorario | libera |
| **impulso diretto** | spinto da un dente grande | motrice |
| caduta | antiorario | libera, fino alla levata d'uscita |
| riposo sulla levata d'uscita | libero | ferma |
| disimpegno | orario | cede un poco |
| caduta | orario | libera |
| **impulso indiretto** | spinto dalla forchetta | un dente piccolo muove l'ancora |
| caduta | orario | libera, fino alla levata d'entrata |

## Nulla è aggiustato a posteriori

Il bilanciere oscilla; tutto il resto segue da che cosa tocca che cosa:

- **ancora**: dal perno dentro la forchetta; fuori dall'angolo di levata sta sul suo arresto;
- **ruota bloccata o in via di liberazione**: dal punto in cui un dente incontra la faccia della levata, ovunque sia l'ancora;
- **ruota durante un impulso**: dal triangolo fra i due assi e la punta del dente su una faccia radiale;
- **caduta**: dalla fine di un contatto all'inizio del successivo, lungo una curva che parte da ferma. La sua durata è un numero dichiarato, non calcolato.

I disegni danno le proporzioni ma non chiudono: quelli di Omega mostrano la ruota già bloccata dove l'impulso dovrebbe ancora continuare. Perciò si dichiarano solo i punti che un disegno può dare, e il resto si risolve: estremità delle facce di riposo dall'angolo di disimpegno, lunghezza delle levate d'impulso dagli archi che devono coprire, loro fase dal mezzo passo fra i due riposi. Una serie di numeri che lascia meno di mezzo grado a una delle quattro cadute viene rifiutata.

Risolte con le proporzioni dei disegni Omega a tre livelli, le estremità delle levate di riposo cadono entro 0,02 della distanza fra gli assi da quelle disegnate, e le levate d'impulso risultano più corte di circa 0,03.

## Che cosa deve fornire un calibro

Tre assi, alternanze l'ora, denti di una corona, raggi delle due corone e del perno, angolo di levata, e sei piccoli angoli: disimpegno, tiraggio, caduta, corsa, fase e anticipo. Poi i livelli, i fori e il proprio pignone sull'albero della ruota. Il lato su cui sta l'ancora si legge dagli assi; lo scappamento specchiato gira nell'altro verso.

## Limiti

- Solo cinematica: nessuna forza, urto, attrito o lubrificazione. Lo scorrimento del dente sulle levate è nella geometria e si può misurare; quanto costi non è calcolato.
- Non si afferma che i due impulsi durino lo stesso tempo: ogni mezzo passo fra due riposi è esattamente mezzo passo.
- La sicurezza contro il disimpegno accidentale (dardo) non è modellata.
- Le spine di arresto sulla coda dell'ancora sono quelle dei brevetti.
- Un solo numero di denti per le due corone. Uno scappamento a due livelli richiederebbe un altro disegno del disco.

Fonti: [EP 0 018 796 B1](https://patents.google.com/patent/EP0018796B1/en) (Daniels), [EP 1 045 297](https://patents.google.com/patent/EP1045297A1/en) ed [EP 1 998 236](https://patents.google.com/patent/EP1998236A1/en) (Omega), Omega Working Instruction 54.
