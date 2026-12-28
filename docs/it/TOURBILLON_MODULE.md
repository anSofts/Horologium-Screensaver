# Modulo tourbillon

Nucleo comune di un tourbillon classico: un solo asse, una gabbia mossa dal ruotismo, una ruota fissa, uno scappamento ad ancora svizzera e un bilanciere dentro la gabbia. Non appartiene ad alcun calibro e nel catalogo non c’è nulla che lo riguardi. Le due serie di denti usate dai test sono **sintetiche**: numeri plausibili, non dati di un orologio reale.

## Che cosa contiene

| File | Contenuto |
|---|---|
| `src/calibres/common/tourbillon/cage.ts` | `CageSpec` (ciò che un calibro dichiara), `CageModel` (cinematica), `cageGears` (ruote per il grafo degli ingranaggi), `writeCage` (stato del motore). Senza three.js |
| `src/movement/MovementPart.ts` | `ride(axis, arbor)`: la parte è portata da un’altra che gira. `place(out)`: dove si trova ora la sua sede |
| `tests/tourbillon/` | movimenti sintetici, misure sui solidi in posa, guasti introdotti di proposito |

## Due riferimenti

Lo scappamento comune lavora fra assi fermi. In un tourbillon sono fermi solo per chi li guarda stando sulla gabbia. Il modulo usa quindi due riferimenti:

- **gabbia**: scappamento, ancora e bilanciere si muovono qui esattamente come in un orologio normale;
- **movimento**: gli stessi angoli più l’angolo della gabbia. Qui la ruota fissa è ferma.

Gli angoli sono positivi in senso antiorario visti dal quadrante, come in tutto il progetto.

## Cinematica

`F` = denti della ruota fissa, `p` = denti del pignone di scappamento, `T` = denti della ruota di scappamento, `A` = alternanze all’ora, `C` = angolo della gabbia, `W` = angolo della ruota di scappamento rispetto alla gabbia.

Vista dalla gabbia, la ruota fissa gira di `-C`. Il pignone vi rotola senza strisciare, quindi i due cerchi primitivi percorrono la stessa lunghezza:

| Ruota fissa | Nella gabbia | Nel movimento |
|---|---|---|
| esterna (pignone fuori) | `W = +C F / p` | `W + C = C (F / p + 1)` |
| interna (pignone dentro) | `W = -C F / p` | `W + C = -C (F / p - 1)` |

La ruota di scappamento avanza di un dente ogni due alternanze: un giro della gabbia richiede `2 T F / p` alternanze e

    periodo = 2 T (F / p) · 3600 / A   secondi

Esempio (sintetico A): `F = 70`, `p = 7`, `T = 15`, `A = 18.000`. Un giro richiede `2 · 15 · 10 = 300` alternanze, a 5 al secondo: 60 s. In quel minuto la ruota di scappamento fa 10 giri rispetto alla gabbia e 11 nel movimento. Con `F = 72` il periodo sarebbe 61,7 s.

Esempio (sintetico B): interna, `F = 96`, `p = 8`, `T = 15`, `A = 21.600`. `2 · 15 · 12 = 360` alternanze a 6 al secondo: 60 s. Nel movimento la ruota di scappamento fa 11 giri nell’altro senso.

`CageModel.timing(vph)` riporta periodo e verso che seguono dai denti, e dice se coincidono con quelli dichiarati. I valori dichiarati sono solo confrontati: non muovono nulla.

## Verso, e scappamento capovolto

Una gabbia che porta la lancetta dei secondi gira in senso orario vista dal quadrante. La tabella fissa allora il verso della ruota di scappamento rispetto alla gabbia: orario con la ruota fissa esterna, antiorario con quella interna. Lo scappamento comune gira sempre in senso antiorario. Con una ruota fissa esterna il calibro ha quindi lo stesso scappamento capovolto, e dichiara `escapementFace: 'caseback'`:

- `CageModel.escapement(dimensions)` dà alla macchina comune l’immagine speculare della disposizione (`y` cambiata di segno);
- gli angoli della macchina cambiano segno;
- i solidi disegnati dalla sua geometria (ruota di scappamento, leve, ancora) fanno mezzo giro attorno a X, `rotateX(Math.PI)`, dopo essere stati costruiti fra i livelli `-z1` e `-z0`; la linea dell’ancora è `hand * lineAngle`.

Mezzo giro è un movimento reale di un solido, quindi i denti conservano la forma giusta. Quale faccia sia quella giusta lo decide il calibro reale: va letto nelle fotografie, non supposto.

## Percorso dell’energia

bariletto → ruotismo → pignone della gabbia → **gabbia** → pignone di scappamento, portato attorno alla ruota fissa → ruota di scappamento → ancora → bilanciere.

La gabbia è un anello del ruotismo, non un ornamento. Quando lo scappamento blocca, si fermano con lui la gabbia e tutto il ruotismo: la gabbia avanza a scatti, uno per alternanza. Non c’è una quarta ruota che muova il pignone di scappamento da un asse fermo.

## Che cosa deve fornire un calibro

1. Una `CageSpec`: denti con prova e attendibilità, posizioni all’angolo di riferimento, faccia dello scappamento, periodo e verso dichiarati.
2. Le dimensioni dello scappamento, passate attraverso `CageModel.escapement`.
3. Un grafo degli ingranaggi con `cageGears(spec)` aggiunto al proprio ruotismo, compresi gli assi `cage` ed `escape`. L’ingranamento con la ruota fissa vale nel riferimento della gabbia, quindi i suoi alberi restano separati dal ruotismo.
4. In `write()`: `const cage = writeCage(state, model, this.writeEscapement())`, una volta sola, poi ogni ruota del ruotismo come `cage * graph.requireRatio('cage', id)`. `state.balance`, `state.fork` e `angles.escape` sono relativi alla gabbia: la spirale, che ha il pitone sulla gabbia, non richiede modifiche.
5. Nei costruttori: `part.ride(spec.axis)` per tutto ciò che sta sulla gabbia. Posizione, posa e geometria si scrivono con la gabbia all’angolo zero. Anche le parti che girano solo con la gabbia usano `ride`, oppure `spin('cage')` se la loro sede è sul suo asse.
6. Fasi dei denti: `pinionPhase` dà quella del pignone di scappamento per i due tipi di ingranamento; il grafo la trova solo per quello esterno.
7. Velocità per l’interfaccia: `turnsPerHour(arbor, frame, vph)`, con la frequenza moltiplicata per il fattore del regolatore, se c’è.

## Controlli

I test misurano i solidi in posa, senza leggere gli angoli del modello: velocità nei punti primitivi, giri e alternanze in un minuto, denti che passano davanti all’ancora, distanza del dente bloccato dalla sua leva in ogni posizione della gabbia, oscillazione del bilanciere attorno al punto morto, ellisse nella forchetta. `violations()` in `tests/tourbillon/measure.ts` li riunisce. Nove guasti, per ogni serie di denti, devono essere trovati: verso sbagliato, ancora, bilanciere o ruota di scappamento non portati, denti sbagliati con una dichiarazione giusta, uno slittamento dell’1 % della gabbia o del ruotismo, uno scappamento sulla faccia sbagliata, l’angolo della gabbia sommato due volte.

## Che cosa non è simulato

- **Gli errori che un tourbillon compensa in media non sono simulati.** Non ci sono gravità, difetto di equilibrio del bilanciere, cedimento della spirale né una marcia che dipende dalla posizione. Il modello mostra come si muove la gabbia; non può mostrare che l’orologio va meglio, e nessun testo deve lasciarlo intendere.
- Massa e inerzia della gabbia, e l’energia spesa per avviarla e fermarla a ogni alternanza.
- Attriti, giochi e coppie.
- Più di un asse, e gabbie mosse in altro modo. Un bilanciere accanto all’asse della gabbia è possibile, ma solo per la cinematica: nessun test lo copre.
