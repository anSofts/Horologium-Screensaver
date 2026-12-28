# Modello meccanico

[English](../MECHANICAL_MODEL.md) | **Italiano**

## Riferimento

1 unità = 1 mm. L'origine è sull'asse delle sfere, alla quota dell'asse dell'albero di carica. +Z va verso il quadrante, −Z verso il fondello, +X verso la corona (ore 3), +Y verso le ore 12. L'appoggio del quadrante è a +1,92, il fondello a −3,40.

## Treno del tempo

| Ingranamento | Denti | Rapporto |
| --- | --- | --- |
| bariletto → pignone centrale | 98:14 | 7 |
| centrale → pignone terza | 64:10 | 6,4 |
| terza → pignone quarta | 75:8 | 9,375 |
| quarta → pignone scappamento | 84:7 | 12 |

- Centrale → quarta: 6,4 × 9,375 = **60**, quindi un giro dei secondi al minuto.
- Ruota di scappamento: 15 denti, un giro in 5 s.
- Frequenza: 60 × 12 × 15 × 2 = **21.600 alternanze/ora** = 6 al secondo = 3 Hz.
- Minuteria: (45/15) × (48/12) = **12**.
- Data: 48:24 e 11:44, un giro ogni 24 ore.

I versi di rotazione derivano dal grafo degli ingranaggi. Dal quadrante le sfere girano in senso orario.

## Scappamento

Macchina a otto fasi: disimpegno, impulso, caduta e riposo, per ciascuna delle due leve. La ruota avanza di 12° per alternanza e resta ferma per gran parte del tempo. L'impulso è diviso come nell'ancora svizzera: prima il becco del dente scorre sulla faccia obliqua del rubino (5,5° di ancora), poi lo spigolo del rubino scorre sul tallone del dente (2,5°). L'ampiezza è regolabile, 270° all'avvio. Il pulsante di passo si ferma all'inizio della fase successiva.

## Tempo e velocità

La simulazione è separata dai fotogrammi: 30, 60 e 144 fps danno lo stesso stato. Oltre 2× bilanciere e ancora sono disegnati su un orologio visivo rallentato, perché a schermo l'oscillazione reale sembrerebbe ferma o invertita.

### Ora di sistema

A velocità 1× il movimento segue l'orologio del dispositivo. I minuti interi agiscono sul pignone calzante, i secondi sul treno, così la sfera dei secondi resta legata allo scappamento e avanza a sei scatti al secondo. Lo scarto rispetto all'ora reale è inferiore a 0,2 s.

Pausa e rallentatore sospendono la sincronia, che riprende tornando a 1×. La pausa ferma anche il rotore, tranne quando lo si gira a mano. Dopo una sospensione della pagina l'orologio recupera come se avesse continuato a marciare, e il tempo trascorso si toglie dalla riserva. Se la riserva finisce prima, l'orologio si ritrova fermo in quel momento e riprende l'ora di sistema quando lo si carica. Nei mesi di meno di 31 giorni il disco passa a mezzanotte dal 30 al 31, come nel movimento reale; la data corretta torna alla sincronizzazione successiva.

In un movimento con secondo fuso orario si può scegliere da sola l'ora di ciascuna lancetta. La scelta è conservata come distanza in ore intere dall'orologio del dispositivo: l'ora di sistema corregge minuti, secondi e data e lascia le due ore come sono state scelte, mentre azzerare la simulazione le cancella. La lancetta dei minuti è comune alle due ore, perciò non si possono mostrare insieme fusi con mezz'ore. Scegliere un'ora imposta direttamente le lancette; i pulsanti e la corona mostrano come lo fa il movimento.

## Energia

- Molla piena: 8 giri. Il bariletto fa un giro in 7 ore.
- 41 ore consumano 5,857 giri. All'arresto ne restano circa 2,14.
- Carica manuale: 55 giri di corona riempiono una molla scarica, come indicato da TMI. Poi la briglia slitta.
- Carica automatica: rotore 55:55, eccentrico, Magic Lever e ruota a 157 denti di arpione. La carica avviene nei due versi.
- Dal modello risultano circa 1.620 giri del rotore per la carica completa. La prova TMI (30 giri/min per 60 min) ne prevede 1.800.

## Corona

| Posizione | Orario | Antiorario |
| --- | --- | --- |
| 0 | carica | a vuoto |
| 1 | a vuoto | avanza la data |
| 2 | sfere avanti, 64 min per giro | sfere indietro |

I versi sono visti dall'esterno. In posizione 2 la leva tocca il bilanciere e ferma i secondi. Quando si richiude la corona, la sfera dei minuti si riallinea a quella dei secondi, con una correzione di 30 secondi al massimo.

## Calendario

Il dito inizia a spingere alle 22:30, porta il disco a 0,55 passi e il saltarello completa lo scatto a mezzanotte. Riportare le sfere prima di mezzanotte non riporta indietro la data. Fra le 21:00 e le 04:00 la correzione rapida è vietata da TMI: il programma avvisa ma non la impedisce.
