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

## Aperti, su tutti i calibri

**Pagina sospesa per più di 12 ore.** Il motore confronta le ore del giorno, non le date. Le lancette sono giuste, la riserva no: 14 ore non consumano nulla, 26 ore contano come 2. Dopo un multiplo quasi esatto di 24 ore anche la data resta indietro, fino al successivo allineamento delle lancette. Per correggerlo serve la data completa dall'orologio del dispositivo.

**Residui dopo un azzeramento.** `reset()` non azzera il punto a cui è arrivata la dimostrazione del rotore né, sull'NH35A, l'alzata della ruota scorrevole, che torna da sola in meno di un secondo. Ora, riserva e ingranaggi non ne risentono.

## Quando se ne modifica uno

- Il test in `tests/regression` deve fallire solo dove previsto. Dopo aver controllato la differenza, aggiornare il riferimento con `npm run fingerprint:update`, conservare le righe dei calibri che non devono cambiare e indicarlo nel commit.
- Controllare lo screensaver, che usa lo stesso motore, i testi dell'interfaccia e il modello meccanico.
