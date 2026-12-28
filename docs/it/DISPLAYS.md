# Quadranti, movimenti e casse

[English](../DISPLAYS.md) | **Italiano**

Quarta fase del refactoring. Il movimento non costruisce più il proprio quadrante: dichiara i punti che offre, e su quelli si monta un design di quadrante e lancette.

## Tre contratti

| Contratto | File | Che cosa dice |
|---|---|---|
| `DialMount` | `src/calibres/common/mounts.ts` | Appoggio e spessore del quadrante, foro per il cannone, piedini, finestra del calendario e, per ogni lancetta, il pezzo che la porta, il suo albero, l'asse e il calettamento |
| `CaseMount` | stesso file | Raggio di incassatura e flangia, altezza dell'appoggio del quadrante e del fondello, asse e corsa dell'albero di carica, punti dei pulsanti. **Solo dichiarato: non ci sono casse** |
| `DisplayDesign` | `src/calibres/common/display.ts` | Che cosa porta un design: identificativo, nome, voci del registro dei componenti, solidi con i loro materiali |

Ogni calibro scrive i suoi due attacchi in `data/mount.ts`, con i valori del proprio layout. I suoi design stanno in `display/` e sono elencati in `display/index.ts`; viene mostrato il primo.

## Chi conosce chi

- Un design legge il proprio attacco e gli strumenti di costruzione. Non può raggiungere pezzi, ingranaggi, motore o stato, quindi non può cambiare la meccanica. È il movimento a far girare le lancette: `mountDisplay` dà a ciascuna l'albero del suo attacco.
- I costruttori del movimento non sanno che esistono i quadranti. Solo l'assemblaggio del calibro (`movement/<Calibro>Movement.ts` e `index.ts`) unisce le due parti.
- Un calibro non conosce gli altri, e i moduli condivisi non ne conoscono nessuno.

`tests/architecture.test.ts` controlla questi confini sugli import, compresi quelli dei tipi. `tests/display.test.ts` controlla ogni design di ogni calibro: fori delle lancette e cannoni, lancette libere fra loro e dal quadrante, finestra e foro aperti, e un movimento che resta identico, pezzo per pezzo, sotto un design diverso.

## Aggiungere un design

1. Scrivi `display/<nome>.ts` con un `DisplayDesign`: la voce `dial`, una voce per ogni lancetta dell'attacco, e `build()`.
2. Aggiungilo a `display/index.ts`. Non cambia altro: ingranaggi, motore e registro del movimento restano come sono.
3. `definition.dressed('<id>')` dà il calibro con quel design. L'interfaccia non ha ancora un comando per sceglierlo.

## Parti meccaniche scritte una volta sola

`src/calibres/common/parts/` contiene le costruzioni uguali in più movimenti, con le misure come parametri: molla motrice nel bariletto, spirale piana con racchetta, scappamento ad ancora su assi fissi, antiurto, cuscinetto a sfere del rotore. `AssembledMovement`, `LayeredContext` e `register.ts` sostituiscono le copie che ogni calibro aveva di assemblaggio, contesto di costruzione e notazione del registro.

Ciò che è fisicamente diverso resta separato: gabbia, conoide e catena del 569, scatto delle ore del 9075, cronografo del 7750, magic lever dell'NH35A, spirale con curva sopraelevata, invertitori e messa all'ora di ciascun movimento.

## Per lo screensaver

I suoi adattatori funzionano senza modifiche. Il primo pezzo di un quadrante è la sua lastra, e il primo pezzo di una lancetta è il metallo: le modalità ad alto contrasto e scheletro li ricolorano per posizione. `buildMotionWorks` dell'NH35A costruisce ancora insieme minuteria, quadrante e lancette.
