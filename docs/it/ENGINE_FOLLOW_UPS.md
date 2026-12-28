# Interventi successivi sul motore

[English](../ENGINE_FOLLOW_UPS.md) | **Italiano**

I tre calibri condividono la stessa base del motore, `src/calibres/common/WatchEngine.ts`.

## Chiuse: due differenze dell'NH35A

Il refactoring aveva mantenuto apposta due casi in cui l'NH35A non si comportava come i calibri ETA. Dal 27 dicembre 2026 segue le stesse regole, e la base non ha più opzioni per distinguerli.

| | Prima, solo NH35A | Ora, tutti i calibri |
|---|---|---|
| **Rotore in pausa** | Continuava a girare e caricava la molla: 33 rad e 11 minuti di riserva in 10 secondi | Si ferma, tranne quando lo si gira a mano |
| **Riserva mentre le lancette si allineano all'ora di sistema** | Non si consumava | Si consuma per il tempo trascorso: 2 ore dopo una pagina sospesa per 2 ore |

`tests/shared-behaviour.test.ts` controlla entrambe su ogni calibro. Il riferimento salvato dell'NH35A è cambiato in quattro scenari: pausa con rotore, ora civile, ora civile interrotta, pagina sospesa. In altri due sono cambiati solo i residui del primo (vedi sotto). I riferimenti dei calibri ETA non sono cambiati.

## Chiusa: pagina sospesa per più di 12 ore

Il motore confrontava le ore del giorno, non gli istanti: 14 ore non consumavano riserva, 26 ore contavano come 2 e dopo un multiplo quasi esatto di 24 ore la data restava indietro. Ora l'orologio del dispositivo fornisce anche l'istante (`instant` in `WallTime`), e il motore marcia per il tempo davvero trascorso. `tests/suspension.test.ts` controlla ogni calibro.

- Se la sospensione dura più della riserva, l'orologio si ritrova fermo all'ora in cui la molla si è scaricata. Una volta caricato, riprende l'ora del dispositivo.
- Il passaggio all'ora legale o a un altro fuso sposta le lancette senza consumare la riserva.
- Chiedere l'ora di sistema corregge anche il giorno, pure quando le lancette sono già giuste. Anche un orologio con la molla scarica viene impostato, una volta sola, e resta fermo finché non lo si carica.
- Un cronografo lasciato in marcia misura tutta la sospensione, finché dura la riserva.

I riferimenti salvati dei tre calibri sono cambiati solo nello scenario della riserva, dal momento in cui un orologio con la molla scarica riceve l'ora di sistema.

Un programma che mette le lancette all'ora da sé con `setWallTime`, come lo screensaver, non consuma riserva per il tempo precedente. Uno che non fornisce l'istante ha il confronto precedente tra le ore del giorno.

## Aperti, su tutti i calibri

**Residui dopo un azzeramento.** `reset()` non azzera il punto a cui è arrivata la dimostrazione del rotore né, sull'NH35A, l'alzata della ruota scorrevole, che torna da sola in meno di un secondo. Ora, riserva e ingranaggi non ne risentono.

## Quando se ne modifica uno

- Il test in `tests/regression` deve fallire solo dove previsto. Dopo aver controllato la differenza, aggiornare il riferimento con `npm run fingerprint:update`, conservare le righe dei calibri che non devono cambiare e indicarlo nel commit.
- Controllare lo screensaver, che usa lo stesso motore, i testi dell'interfaccia e il modello meccanico.
