# ETA/Valjoux 7750: macchina a stati del cronografo

[English](../../../calibres/eta-7750/chronograph-state-machine.md) | **Italiano**

Non è un documento ufficiale ETA o Swatch Group. La sequenza segue la descrizione e le fig. 1-6 del brevetto US 3,890,779 (S6). I numeri fra parentesi sono quelli del brevetto. Le funzioni attuali di ETA (S1 p.34, p.41) concordano. I tempi dei pulsanti sono ESTIMATED: nessuna fonte li indica. Le corse delle leve sono calcolate sui contorni del brevetto (RECONSTRUCTED).

## La memoria è la camma

Il 7750 non ha ruota a colonne. Lo stato è la posizione di una camma a tre livelli (36, 37, 38) che gira sul nocciolo della ruota a corona. Uno scatto (43) la trattiene in una di tre tacche, distanti circa 13,5°.

Ordine delle tacche: **azzerato - fermo - in marcia**. Vista dai ponti, l'AVVIO gira la camma in senso orario; ARRESTO e AZZERAMENTO la girano in senso antiorario.

| Livello della camma | Agisce su |
| --- | --- |
| Inferiore (38) | tacche dello scatto, invertitore, leva di azzeramento, freno (50), disimpegno (47) |
| Medio (37) | leva d'innesto (5), che porta il perno superiore del pignone oscillante |
| Superiore (36) | martello (10): lo tiene sollevato in ogni posizione tranne azzerato |

## Posizione dei pezzi in ogni stato

| Pezzo | Azzerato | In marcia | Fermo |
| --- | --- | --- | --- |
| Pignone oscillante (2) | disinnestato | ingranato con la ruota del cronografo | disinnestato |
| Freno (50) | sollevato | sollevato | sulla ruota del cronografo |
| Martello (10, 8) | appoggiato sui due cuori | sollevato | sollevato |
| Blocco del contatore ore (63) | sul disco | lontano dal disco | sul disco |
| Martello delle ore (60) | lontano dal cuore | lontano | lontano |

Il freno è sollevato in posizione azzerata, altrimenti il martello non potrebbe riportare la ruota a zero.

## Diagramma

```mermaid
stateDiagram-v2
    [*] --> RESET_IDLE
    RESET_IDLE --> START_TRANSITION: pulsante superiore
    START_TRANSITION --> RUNNING: camma nella tacca di marcia
    RUNNING --> STOP_TRANSITION: pulsante superiore
    STOP_TRANSITION --> STOPPED: camma nella tacca centrale
    STOPPED --> START_TRANSITION: pulsante superiore
    STOPPED --> RESET_TRANSITION: pulsante inferiore
    RESET_TRANSITION --> RESET_IDLE: martello sui due cuori
    RUNNING --> RUNNING: pulsante inferiore, camma non raggiunta
    RESET_IDLE --> RESET_IDLE: pulsante inferiore, nessun cambiamento
```

I nomi sono quelli usati dal codice. I tre stati TRANSITION sono intervalli di movimento, non posizioni stabili.

## Stato e azione

| Stato | Pulsante superiore | Pulsante inferiore |
| --- | --- | --- |
| Azzerato | parte da zero | nulla cambia; il martello delle ore colpisce un cuore già a zero |
| In marcia | arresta | **nulla**: la leva si muove ma non raggiunge la camma |
| Fermo | riparte dal tempo mostrato | riporta a zero i tre contatori |

## Transizioni

### Avvio, da azzerato o da fermo

1. Il pulsante superiore fa ruotare la leva di comando (26) sul suo perno (27).
2. La leva porta l'invertitore (29). Il becco 29a incontra la superficie 56 della camma inferiore.
3. La camma gira fino alla tacca di marcia. Partendo da azzerato supera la tacca centrale senza fermarsi.
4. La camma superiore solleva il martello dai cuori. Partendo da fermo è già sollevato.
5. La camma inferiore solleva il freno o lo tiene sollevato. Ruota anche il disimpegno.
6. La camma media libera la leva d'innesto. La sua molla (5a) porta in presa il pignone oscillante.
7. La ruota del cronografo gira. Sul lato quadrante il disimpegno sposta il martello delle ore, e questo libera il disco dal blocco.

Il brevetto descrive in dettaglio la pressione da azzerato. Per la ripartenza da fermo, lo stesso becco e lo stesso verso sono la conseguenza diretta dei disegni (RECONSTRUCTED).

### Arresto, dalla marcia

1. Il pulsante superiore muove la stessa leva. Con la camma in posizione di marcia, l'altro becco, 29b, si trova davanti alla superficie 59.
2. La camma torna indietro. Il suo naso 38a incontra il becco 29a, che la ferma nella tacca centrale.
3. La camma media spinge la leva d'innesto: il pignone lascia la ruota.
4. Il naso del freno cade nella sua tacca (52): il freno trattiene la ruota del cronografo.
5. Il disimpegno riporta il blocco sul disco delle ore.
6. Il martello resta sollevato e le sfere mostrano il tempo misurato.

### Azzeramento, da fermo

1. Il pulsante inferiore fa ruotare la leva di azzeramento (31). Il suo braccio 31a spinge la camma inferiore nella tacca di azzeramento.
2. Il freno si solleva e la camma superiore libera il martello.
3. La molla del martello (55) lo fa cadere. Il doppio martello (8) ruota sulla sua articolazione (9), così le due facce poggiano su entrambi i cuori (7, 17).
4. I cuori girano fino al punto più basso: le sfere dei secondi e dei minuti tornano a zero.
5. Sul lato quadrante la stessa leva muove il comando delle ore (65). Il martello delle ore (60) colpisce il cuore (24), e il blocco lascia il disco durante la corsa.
6. Al rilascio del pulsante il martello resta sui cuori di secondi e minuti. Il martello delle ore è ritirato dalla sua molla (67), e il blocco torna sul disco.

### Azzeramento inibito, durante la marcia

La camma è ruotata lontano dal braccio 31a. Il braccio le passa davanti senza contatto. Sul lato quadrante il disimpegno ha spostato il perno del martello delle ore, e il naso del comando gli passa davanti. La misura continua. È un'inibizione meccanica: il pulsante non è bloccato, e il 7750 non è un cronografo flyback.

## Contatti nel modello

I pezzi delle coppie risolte si muovono perché una superficie ne spinge un'altra. Il modello lo calcola sui contorni disegnati, senza forze, attriti o inerzia.

| Contatto | Come è risolto | Risultato |
| --- | --- | --- |
| Pulsante superiore, AVVIO | leva, invertitore, camma e telaio formano un quadrilatero articolato, con la punta del becco in una sede della camma | la leva ruota di 6,4°. Il becco a porta la camma a +13,5°. La incontra al 9 % della corsa partendo da azzerato e al 45 % partendo da fermo |
| Pulsante superiore, ARRESTO | stesso quadrilatero, becco b | la camma torna a 0° dopo il 62 % della corsa completa della leva, circa 4,0°. Lì il suo naso incontra il becco a, come dice il brevetto |
| Pulsante inferiore, da fermo | braccio della leva di azzeramento contro la camma | la leva ruota di 20,9°; il braccio incontra la camma a 14,2° |
| Pulsante inferiore, durante la marcia | stesso braccio | passa davanti alla camma con 0,24 mm di gioco |
| Martelli sui cuori | retta della faccia del martello in rotazione contro il cuore; il doppio martello può oscillare di 0,12 rad | ogni cuore gira finché entrambi i lobi toccano la faccia |
| Dito del contatore dei minuti | contorni del dito e della ruota conduttrice | contatto a 58,08 s; lo scatto subentra a 59,90 s e finisce a 59,97 s |
| Disimpegno | angoli letti dalle figure del brevetto, fessura della camma modellata su di essi | +38° in azzerato, -32° in marcia |

Il freno è sollevato dalla camma e cade per la sua molla in 0,04 s (ESTIMATED). Quando l'AVVIO attraversa la posizione centrale, il freno quindi non arriva alla ruota.

Sulle mesh disegnate la compenetrazione di queste coppie risolte è inferiore a 0,01 mm. Il valore è stato rimisurato per questo documento in tutti e cinque i tipi di pressione.

Semplificazioni dichiarate:

- **Martello delle ore.** Parte quando la sua leva lo raggiunge, al 44 % della corsa. Da lì la sua corsa segue una tabella, e alla fine resta fra i due un gioco fino a circa 0,13 mm.
- **Molla delle ore.** Non si flette, quindi il martello ne attraversa il braccio durante la corsa di azzeramento.
- **Altri pezzi mossi dalla camma.** La leva d'innesto segue una tabella di contatto con il livello intermedio, e il bordo del livello superiore che sostiene il martello è modellato sul martello stesso. Scatto e freno seguono l'angolo della camma con funzioni semplici. Un test mantiene la compenetrazione di tutti e quattro sotto 0,03 mm in ogni spinta. Restano due coppie non risolte. La leva di azzeramento entra nel comando delle ore per circa 0,4 mm, e la leva d'innesto nella sua molla per circa 0,2 mm.

## Contatori

**Secondi.** Il pignone oscillante prende il moto dalla ruota dei secondi. All'avvio i denti possono incontrarsi punta contro punta e la sfera può fare un piccolo salto. Il modello non simula questo effetto.

**Minuti.** Il contatore è semi-istantaneo. Per quasi tutto il giro resta fermo, trattenuto dal suo scatto. Verso la fine del minuto il dito dell'asse del cronografo spinge la ruota conduttrice. Quando il dente supera la cima dello scatto, lo scatto completa il passo. S1 p.41 richiede un salto netto. L'inizio della spinta, 58,08 s nel modello, è risolto a partire dal dito disegnato. La forma di quel dito è ESTIMATED. Dopo 30 minuti il contatore torna al punto di partenza e non si ferma.

**Ore.** Il contatore è mosso dal bariletto, non dalla ruota del cronografo. Una molla a frizione collega la ruota dentata all'asse. Quando il blocco trattiene l'asse, la ruota continua a girare e slitta. Il moto è continuo: un giro in 12 h.

## Arresto dei secondi e molla scarica

Il cronografo non ha una propria fonte di energia. I contatori di secondi e minuti prendono il moto dalla ruota dei secondi, quello delle ore dal bariletto.

| Evento | Sfere del cronografo | Stato della camma |
| --- | --- | --- |
| Corona in posizione 3 (bilanciere fermo) durante la marcia | si fermano con i piccoli secondi | resta RUNNING, pignone in presa |
| Corona rimessa in posizione 1 | riprendono dallo stesso punto | invariato |
| Molla scarica durante la marcia | si fermano | resta RUNNING |
| Orologio ricaricato | riprendono | invariato |
| Pulsanti usati a treno fermo | le leve funzionano; dopo l'AVVIO la sfera attende il treno; l'azzeramento funziona | cambia normalmente |

Nell'ultimo caso l'energia viene dalla mano dell'utente e dalle molle delle leve. Questo comportamento segue dal meccanismo descritto in S6. Nessun testo ETA lo dichiara (RECONSTRUCTED).
