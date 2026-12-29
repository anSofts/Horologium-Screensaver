# IWC 79261: specifiche e limiti

[English](../../../calibres/iwc-79261/specifications.md) | **Italiano**

Il modello è una ricostruzione didattica, non un prodotto IWC. Prove di ogni valore: [fonti](sources.md). Come si muove: [cinematica](kinematic-analysis.md).

| Caratteristica | Valore | Prova |
| --- | --- | --- |
| Tipo | Cronografo automatico con calendario perpetuo, piccoli secondi a ore 9 | documentato |
| Frequenza | 28.800 alternanze all'ora (4 Hz) | documentata |
| Rubini | 39; il modello ne mostra 30, quelli del 7750 e i cinque degli scatti | documentati; gli altri nove non sono localizzati |
| Riserva di marcia | 44 ore | documentata |
| Movimento di base | Valjoux 7750, modificato da IWC | documentato; le modifiche no |
| Calendario | Blocco di 81 pezzi; il modello ne ha 31, viti comprese | documentato |
| Diametro | 30,0 mm il movimento, 29,0 mm il blocco | quello del 7750; misurato sul brevetto |
| Spessore | 9,2 mm: 7,9 del 7750 e 1,3 del blocco | stimato |

## Che cosa mostra

Giorno e piccoli secondi a ore 9, luna e trenta minuti a ore 12, data a ore 3, mese e dodici ore a ore 6, anno a quattro cifre fra le 7 e le 8.

## Che cosa fa la corona

| Posizione | Senso orario | Senso antiorario |
| --- | --- | --- |
| 0 | carica | gira a vuoto |
| 1 | fa avanzare tutto il calendario, un giorno alla volta | gira a vuoto |
| 2, bilanciere fermo | lancette indietro | lancette avanti; passata la mezzanotte il calendario segue |

Il calendario non torna mai indietro. Dalle 20:00 alle 02:00 IWC vieta la correzione, e l'interfaccia lo dice.

## Limiti del calendario

- **1° marzo 2100.** Il disco a gradini ha una tacca per il 29 febbraio ogni quattro anni. Il 2100 non è bisestile e il modello, come l'orologio, mostra un giorno che non esiste. Resta poi indietro di un giorno finché qualcuno gira la corona.
- **Dopo il 2199.** Il cursore porta 19, 20 e 21. IWC ne ha previsto un altro, con 22, 23 e 24, che il modello non ha: nel 2200 mostra 2100.
- **Istante del cambio.** Le 0:00:01 sono una scelta del modello. Il manuale dice solo fra le 0:00 e l'1:00.
- **Luna.** Un giorno in 122 anni, per il rapporto delle ruote.

## Che cosa non c'è nel modello

- Le modifiche di IWC al 7750, la sua finitura e i nove rubini non localizzati.
- Le forze: non è calcolato se la leva basti alla fine di febbraio.
- Il quadrante di IWC. Quadrante e lancette sono un disegno originale, argento, con il calendario in blu e il cronografo in rosso. L'unico nome che portano è il logo di questo progetto.

## Calibro e modulo

Il movimento è quello della cartella `eta7750`: `iwc79261` la importa, ed è l'unico calibro a cui è permesso importarne un altro. `ChronographEngine` contiene ciò che i due hanno in comune; i dischi di giorno e data del 7750 restano nel suo motore. Il blocco del calendario sta in `common/perpetual/` e non appartiene a nessun calibro: chiede un anello di 31 passi, le posizioni di quattro fori e un kit di funzioni di costruzione.
