# Interventi successivi sul motore

[English](../ENGINE_FOLLOW_UPS.md) | **Italiano**

I tre calibri condividono la stessa base del motore, `src/calibres/common/WatchEngine.ts`. In due casi l'NH35A si comporta ancora in modo diverso dai calibri ETA. Il refactoring ha mantenuto apposta entrambe le differenze, per non cambiare alcuna funzione. Sono aperte: ciascuna richiede una decisione e una modifica a sé.

| | NH35A | 7750 e 2824-2 | Dichiarato da |
|---|---|---|---|
| **1. Rotore in pausa** | Continua a girare e carica la molla | Si ferma, tranne quando lo si gira a mano | `pauseHoldsRotor` |
| **2. Riserva mentre le lancette si allineano all'ora di sistema** | Non si consuma | Si consuma per il tempo trascorso | `runsWhileSet` |

## 1. Rotore in pausa

Misura con una pausa di 10 secondi, rotore in modalità dimostrativa e mezza riserva: il rotore dell'NH35A percorre 33 rad e aggiunge 11 minuti di riserva. Sui calibri ETA entrambi i valori sono zero.

## 2. Riserva durante l'allineamento delle lancette

Misura con la pagina sospesa per 2 ore mentre segue l'ora di sistema: le lancette concordano sui tre calibri, ma la riserva resta uguale sull'NH35A e cala di 2 ore sui calibri ETA, come in un orologio che ha continuato a funzionare. Il [modello meccanico](MECHANICAL_MODEL.md#ora-di-sistema) descrive il comportamento dell'NH35A.

## Quando se ne modifica una

- Cambiare il valore in `src/calibres/nh35a/simulation/KinematicEngine.ts`; se poi tutti i calibri concordano, togliere l'opzione dalla base.
- Il test in `tests/regression` deve fallire solo per l'NH35A. Dopo aver controllato la differenza, aggiornare il riferimento con `npm run fingerprint:update` e indicarlo nel commit.
- Controllare lo screensaver, che usa lo stesso motore, i testi dell'interfaccia e il modello meccanico.
