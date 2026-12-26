# Report di validazione meccanica

[English](../../../calibres/eta-2824-2/validation-report.md) | **Italiano**

Scritto da `npm run validate`; non va modificato a mano. I controlli sono in `tests/validation/` ed entrano anche in `npm test`.

Ogni controllo confronta un numero con un valore atteso. Tolleranze e motivi fanno parte del controllo. Sono stati fissati prima della misura, salvo in quattro controlli sbagliati in sé e riformulati dopo la prima esecuzione: GEO-01 leggeva radianti come giri, SPR-04 supponeva che si muovesse solo la virola, REG-03 moltiplicava per 24 il passo delle lancette, ed ESC-2 scambiava il tiraggio dell’ancora per un moto durante l’arresto, ora misurato a parte da ESC-8. Il modello non è cambiato per questi. I risultati provano che geometria e cinematica concordano con il modello descritto nella documentazione; non sono una prova fisica su un movimento reale.

**PASS 116 · FAIL 0 · NOT TESTED 1**

## GEO

| Codice | Calibro | Componente | Condizioni e metodo | Atteso | Misurato | Tolleranza | Unità | Esito | Motivo della tolleranza | Limiti |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| GEO-01 | ETA 2824-2 | Spirale | A riposo: giri dalla virola verso l’esterno, + = antiorario dal quadrante | -12 | -12.161111 | 0.5 | turns | PASS | L’arco terminale aggiunge meno di mezzo giro; conta il segno | Verso letto su CT p. 14; il numero di spire è ricostruito |
| GEO-02 | ETA 2824-2 | Pitone | Angolo attorno all’asse del bilanciere rispetto al disegno CT p. 14 | 147.31306 | 147 | 3 | ° | PASS | Errore di lettura di 0,15 mm a 3 mm dall’asse | – |
| GEO-03 | ETA 2824-2 | Spinette | Angolo attorno all’asse del bilanciere rispetto al disegno CT p. 14 | 210.25644 | 210 | 3 | ° | PASS | Errore di lettura di 0,15 mm a 3 mm dall’asse | – |
| GEO-04 | ETA 2824-2 | Arco terminale | Raggio rispetto alla lamina visibile nella fotografia ETA del fondello | 3 | 3 | 0.1 | mm | PASS | Tre pixel della fotografia | – |
| GEO-05 | ETA 2824-2 | Arco terminale | Massima distanza da un cerchio attorno all’asse del bilanciere, dal pitone a 2° oltre le spinette | ≤ 0 | 9.48e-7 | 0.0001 | mm | PASS | La racchetta scorre senza spostare la lamina solo se l’arco è concentrico; un decimo di micron non ha effetti | – |
| GEO-06 | ETA 2824-2 | Racchetta 24-3 | Gioco su ogni lato fra lamina e spinette | 0.018 | 0.018 | 1.00e-9 | mm | PASS | Arrotondamento dei numeri in doppia precisione | Valore stimato: ETA prescrive come regolarlo, non quanto |
| GEO-07 | ETA 2824-2 | Eccentrico e forcella | Distanza del centro della testa dalla mezzeria della forcella, in 9 posizioni della vite | ≤ 0 | 2.78e-17 | 1.00e-9 | mm | PASS | Arrotondamento dei numeri in doppia precisione | – |
| GEO-08 | ETA 2824-2 | Ordine verticale | Minima altezza fra spirale e bracci del bilanciere o ponte | ≥ 0.1 | 0.15 | 0 | mm | PASS | Spazio per il gioco assiale dell’asse, pochi centesimi di millimetro | Le altezze di questi pezzi sono stimate |
| GEO-09 | ETA 2824-2 | Gruppo di regolazione | Massimo volume in comune fra gli 8 pezzi del regolatore e ogni altro pezzo, in 5 posizioni della vite | ≤ 0 | 0 | 0.005 | mm³ | PASS | Risoluzione del modello solido, celle di 0,08 mm | – |

## SPR

| Codice | Calibro | Componente | Condizioni e metodo | Atteso | Misurato | Tolleranza | Unità | Esito | Motivo della tolleranza | Limiti |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SPR-01 | ETA 2824-2 | Spirale | Spostamento della lamina alle spinette. 4332 stati: ampiezze 90, 200, 290, 315°, vite a -90, 0, +90°, 360 stati per oscillazione | ≤ 0 | 0 | 1.00e-9 | mm | PASS | Arrotondamento dei numeri in doppia precisione | Linea elastica senza massa bloccata dalle spinette: il contatto alterno con le due spinette non è simulato |
| SPR-02 | ETA 2824-2 | Spirale | Distanza dell’estremità interna dal suo posto sulla virola. 4332 stati: ampiezze 90, 200, 290, 315°, vite a -90, 0, +90°, 360 stati per oscillazione | ≤ 0 | 6.80e-11 | 1.00e-6 | mm | PASS | Il calcolo si ferma a 1e-10; quattro ordini di margine | – |
| SPR-03 | ETA 2824-2 | Spirale | Variazione della lunghezza attiva durante la flessione. 4332 stati: ampiezze 90, 200, 290, 315°, vite a -90, 0, +90°, 360 stati per oscillazione | ≤ 0 | 2.05e-12 | 1.00e-6 | mm | PASS | Una lamina che si flette soltanto conserva la lunghezza | – |
| SPR-04 | ETA 2824-2 | Spirale | Massimo spostamento di un punto fra due stati. 4332 stati: ampiezze 90, 200, 290, 315°, vite a -90, 0, +90°, 360 stati per oscillazione | ≤ 0.23029077 | 0.093914478 | 0 | mm | PASS | Nessun punto può muoversi più in fretta della spira esterna se girasse rigida con il bilanciere; un salto della forma lo supererebbe | – |
| SPR-05 | ETA 2824-2 | Spirale | Distanza della lamina dal centro fra le spinette. 4332 stati: ampiezze 90, 200, 290, 315°, vite a -90, 0, +90°, 360 stati per oscillazione | ≤ 0 | 8.73e-7 | 0.018 | mm | PASS | Oltre il gioco di 0,018 mm attraverserebbe una spinetta | Linea elastica senza massa bloccata dalle spinette: il contatto alterno con le due spinette non è simulato |
| SPR-06 | ETA 2824-2 | Spirale | Distanza libera fra le altre spire e le spinette. 4332 stati: ampiezze 90, 200, 290, 315°, vite a -90, 0, +90°, 360 stati per oscillazione | ≥ 0 | 0.55890377 | 0 | mm | PASS | Ogni valore negativo è un’intersezione | – |
| SPR-07 | ETA 2824-2 | Spirale | Distanza libera fra spire vicine. 4332 stati: ampiezze 90, 200, 290, 315°, vite a -90, 0, +90°, 360 stati per oscillazione | ≥ 0 | 0.025262947 | 0 | mm | PASS | Ogni valore negativo è un’intersezione | – |
| SPR-08 | ETA 2824-2 | Spirale | Distanza libera fra le spire e il pitone. 4332 stati: ampiezze 90, 200, 290, 315°, vite a -90, 0, +90°, 360 stati per oscillazione | ≥ 0 | 0.46241705 | 0 | mm | PASS | Ogni valore negativo è un’intersezione | – |
| SPR-09 | ETA 2824-2 | Spirale | Massimo raggio della lamina rispetto all’orlo del bilanciere. 4332 stati: ampiezze 90, 200, 290, 315°, vite a -90, 0, +90°, 360 stati per oscillazione | ≤ 4.7 | 3.0229009 | 0 | mm | PASS | La lamina sta sopra i bracci e dentro l’orlo | – |
| SPR-10 | ETA 2824-2 | Spirale | Scarto della coppia dalla proporzionalità con angolo / lunghezza attiva. 4332 stati: ampiezze 90, 200, 290, 315°, vite a -90, 0, +90°, 360 stati per oscillazione | ≤ 0 | 0.022921344 | 0.05 | 1 | PASS | Una spirale piana senza curve terminali devia di qualche per cento; la frequenza usa la legge ideale | L’isocronismo non è simulato |
| SPR-11 | ETA 2824-2 | Spirale | Lo stesso angolo risolto di nuovo dopo altri angoli | ≤ 0 | 0 | 0 | mm | PASS | La forma dipende dallo stato, non dai fotogrammi precedenti | – |

## REG

| Codice | Calibro | Componente | Condizioni e metodo | Atteso | Misurato | Tolleranza | Unità | Esito | Motivo della tolleranza | Limiti |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| REG-01 | ETA 2824-2 | Eccentrico, racchetta, spirale | Racchetta rispetto al triangolo asse - vite - testa, in 9 posizioni della vite | ≤ 0 | 2.22e-16 | 1.00e-9 | ° | PASS | Arrotondamento dei numeri in doppia precisione | – |
| REG-02 | ETA 2824-2 | Eccentrico, racchetta, spirale | Marcia rispetto a 86400 (f / f0 - 1) con f dalla radice della lunghezza, in 9 posizioni della vite | ≤ 0 | 0 | 1.00e-6 | s/d | PASS | Arrotondamento dei numeri in doppia precisione | Intervallo ed eccentricità sono stime, non dati ETA |
| REG-03 | ETA 2824-2 | Eccentrico, racchetta, spirale | Anticipo delle lancette in 24 ore simulate rispetto alla marcia indicata, in 9 posizioni della vite | ≤ 0 | 0.061852682 | 0.13 | s/d | PASS | Le lancette avanzano a passi di un’alternanza, 0,125 s | – |
| REG-04 | ETA 2824-2 | Eccentrico, racchetta, spirale | Passi verso + in cui la racchetta avanza, la lunghezza attiva cala e frequenza e marcia salgono | 8 | 8 | 0 | 1 | PASS | Ogni passo deve concordare | – |
| REG-05 | ETA 2824-2 | Eccentrico, racchetta, spirale | Marcia con la vite tornata al centro dopo +90, -90 e +30° | 0 | 0 | 0 | s/d | PASS | Lo stato nominale deve tornare esatto | – |
| REG-06 | ETA 2824-2 | Eccentrico, racchetta, spirale | Massima variazione di marcia per mezzo grado della vite | ≤ 0.2 | 0.15845759 | 0 | s/d | PASS | 360 passi su circa 37 s/d danno 0,1 in media; un salto supererebbe il doppio | – |

## FRQ

| Codice | Calibro | Componente | Condizioni e metodo | Atteso | Misurato | Tolleranza | Unità | Esito | Motivo della tolleranza | Limiti |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FRQ-E1 | ETA 2824-2 | Bilanciere | Passaggi dal punto morto in 1 s di tempo simulato, senza rendering | 8 | 8 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| FRQ-E60 | ETA 2824-2 | Bilanciere | Passaggi dal punto morto in 60 s di tempo simulato, senza rendering | 480 | 480 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| FRQ-E3600 | ETA 2824-2 | Bilanciere | Passaggi dal punto morto in 3600 s di tempo simulato, senza rendering | 28800 | 28800 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| FRQ-EM | ETA 2824-2 | Bilanciere | Alternanze mancanti o duplicate in un’ora | 0 | 0 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| FRQ-ET | ETA 2824-2 | Bilanciere | Errore del tempo di scappamento dopo un’ora a piccoli passi | ≤ 0 | 1.16e-8 | 1.00e-6 | s | PASS | Somma di 363.600 arrotondamenti | – |
| FRQ-V1 | ETA 7750 | Bilanciere | Passaggi dal punto morto in 1 s di tempo simulato, senza rendering | 8 | 8 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| FRQ-V60 | ETA 7750 | Bilanciere | Passaggi dal punto morto in 60 s di tempo simulato, senza rendering | 480 | 480 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| FRQ-V3600 | ETA 7750 | Bilanciere | Passaggi dal punto morto in 3600 s di tempo simulato, senza rendering | 28800 | 28800 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| FRQ-VM | ETA 7750 | Bilanciere | Alternanze mancanti o duplicate in un’ora | 0 | 0 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| FRQ-VT | ETA 7750 | Bilanciere | Errore del tempo di scappamento dopo un’ora a piccoli passi | ≤ 0 | 1.16e-8 | 1.00e-6 | s | PASS | Somma di 363.600 arrotondamenti | – |
| FRQ-N1 | TMI NH35A | Bilanciere | Passaggi dal punto morto in 1 s di tempo simulato, senza rendering | 6 | 6 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| FRQ-N60 | TMI NH35A | Bilanciere | Passaggi dal punto morto in 60 s di tempo simulato, senza rendering | 360 | 360 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| FRQ-N3600 | TMI NH35A | Bilanciere | Passaggi dal punto morto in 3600 s di tempo simulato, senza rendering | 21600 | 21600 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| FRQ-NM | TMI NH35A | Bilanciere | Alternanze mancanti o duplicate in un’ora | 0 | 0 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| FRQ-NT | TMI NH35A | Bilanciere | Errore del tempo di scappamento dopo un’ora a piccoli passi | ≤ 0 | 1.16e-8 | 1.00e-6 | s | PASS | Somma di 363.600 arrotondamenti | – |
| FRQ-P | ETA 2824-2 | Bilanciere | Periodo fra passaggi nello stesso verso | 250 | 250 | 1.00e-6 | ms | PASS | Arrotondamento dei numeri in doppia precisione | – |
| FRQ-H | ETA 2824-2 | Bilanciere | Semioscillazione fra due passaggi | 125 | 125 | 1.00e-6 | ms | PASS | Arrotondamento dei numeri in doppia precisione | – |

## ESC

| Codice | Calibro | Componente | Condizioni e metodo | Atteso | Misurato | Tolleranza | Unità | Esito | Motivo della tolleranza | Limiti |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ESC-E1 | ETA 2824-2 | Scappamento ad ancora | Fasi fuori dall’ordine arresto, liberazione, impulso, caduta, a levate alterne; due oscillazioni, 40.000 stati | 0 | 0 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| ESC-E2 | ETA 2824-2 | Scappamento ad ancora | Moto della ruota mentre l’ancora appoggia al pilastrino; due oscillazioni, 40.000 stati | ≤ 0 | 0 | 1.00e-9 | rad | PASS | Arrotondamento dei numeri in doppia precisione | – |
| ESC-E8 | ETA 2824-2 | Scappamento ad ancora | Avanzamento della ruota fra arresto e pilastrino (tiraggio); due oscillazioni, 40.000 stati | ≤ 0.25 | 0.059186718 | 0 | ° | PASS | È lo stesso rinculo che la liberazione riprende | Gli angoli di riposo e tiraggio sono stimati |
| ESC-E3 | ETA 2824-2 | Scappamento ad ancora | Stati di impulso in cui ancora e bilanciere non girano in versi opposti; due oscillazioni, 40.000 stati | 0 | 0 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | Le forze non sono calcolate |
| ESC-E4 | ETA 2824-2 | Scappamento ad ancora | Avanzamento della ruota per alternanza, su un giro di ruota | 9 | 9 | 1.00e-9 | ° | PASS | Arrotondamento dei numeri in doppia precisione | – |
| ESC-E5 | ETA 2824-2 | Scappamento ad ancora | Rinculo della ruota alla liberazione in un passo; due oscillazioni, 40.000 stati | ≤ 0.25 | 0.0026038011 | 0 | ° | PASS | Il tiraggio fa arretrare la ruota di una frazione di grado; di più sarebbe un salto | – |
| ESC-V1 | ETA 7750 | Scappamento ad ancora | Fasi fuori dall’ordine arresto, liberazione, impulso, caduta, a levate alterne; due oscillazioni, 40.000 stati | 0 | 0 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| ESC-V2 | ETA 7750 | Scappamento ad ancora | Moto della ruota mentre l’ancora appoggia al pilastrino; due oscillazioni, 40.000 stati | ≤ 0 | 0 | 1.00e-9 | rad | PASS | Arrotondamento dei numeri in doppia precisione | – |
| ESC-V8 | ETA 7750 | Scappamento ad ancora | Avanzamento della ruota fra arresto e pilastrino (tiraggio); due oscillazioni, 40.000 stati | ≤ 0.25 | 0.061398095 | 0 | ° | PASS | È lo stesso rinculo che la liberazione riprende | Gli angoli di riposo e tiraggio sono stimati |
| ESC-V3 | ETA 7750 | Scappamento ad ancora | Stati di impulso in cui ancora e bilanciere non girano in versi opposti; due oscillazioni, 40.000 stati | 0 | 0 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | Le forze non sono calcolate |
| ESC-V4 | ETA 7750 | Scappamento ad ancora | Avanzamento della ruota per alternanza, su un giro di ruota | 9 | 9 | 1.00e-9 | ° | PASS | Arrotondamento dei numeri in doppia precisione | – |
| ESC-V5 | ETA 7750 | Scappamento ad ancora | Rinculo della ruota alla liberazione in un passo; due oscillazioni, 40.000 stati | ≤ 0.25 | 0.002674845 | 0 | ° | PASS | Il tiraggio fa arretrare la ruota di una frazione di grado; di più sarebbe un salto | – |
| ESC-N1 | TMI NH35A | Scappamento ad ancora | Fasi fuori dall’ordine arresto, liberazione, impulso, caduta, a levate alterne; due oscillazioni, 40.000 stati | 0 | 0 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| ESC-N2 | TMI NH35A | Scappamento ad ancora | Moto della ruota mentre l’ancora appoggia al pilastrino; due oscillazioni, 40.000 stati | ≤ 0 | 0 | 1.00e-9 | rad | PASS | Arrotondamento dei numeri in doppia precisione | – |
| ESC-N8 | TMI NH35A | Scappamento ad ancora | Avanzamento della ruota fra arresto e pilastrino (tiraggio); due oscillazioni, 40.000 stati | ≤ 0.25 | 0.050850931 | 0 | ° | PASS | È lo stesso rinculo che la liberazione riprende | Gli angoli di riposo e tiraggio sono stimati |
| ESC-N3 | TMI NH35A | Scappamento ad ancora | Stati di impulso in cui ancora e bilanciere non girano in versi opposti; due oscillazioni, 40.000 stati | 0 | 0 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | Le forze non sono calcolate |
| ESC-N4 | TMI NH35A | Scappamento ad ancora | Avanzamento della ruota per alternanza, su un giro di ruota | 12 | 12 | 1.00e-9 | ° | PASS | Arrotondamento dei numeri in doppia precisione | – |
| ESC-N5 | TMI NH35A | Scappamento ad ancora | Rinculo della ruota alla liberazione in un passo; due oscillazioni, 40.000 stati | ≤ 0.25 | 0.0019622994 | 0 | ° | PASS | Il tiraggio fa arretrare la ruota di una frazione di grado; di più sarebbe un salto | – |
| ESC-E6 | ETA 2824-2 | Ruota di scappamento e levate | Massima area in comune, 360 stati di un’oscillazione | ≤ 0 | 8.36e-9 | 0.004 | mm² | PASS | Un velo di 0,01 mm lungo un contatto di 0,4 mm | – |
| ESC-E7 | ETA 2824-2 | Scappamento e regolatore | Massima differenza fra alternanze e mezzi denti della ruota, vite a -90 e +90° | ≤ 1 | 1.0278557 | 0.05 | 1 | PASS | Dentro un’alternanza la ruota è al più mezzo dente avanti o indietro; il rinculo aggiunge pochi centesimi | – |

## TRN

| Codice | Calibro | Componente | Condizioni e metodo | Atteso | Misurato | Tolleranza | Unità | Esito | Motivo della tolleranza | Limiti |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TRN-1 | ETA 2824-2 | Tutti gli ingranamenti | Massimo errore relativo del rapporto, dopo 20.000 s e 300 rad del rotore | ≤ 0 | 3.33e-16 | 1.00e-9 | 1 | PASS | Arrotondamento dei numeri in doppia precisione | – |
| TRN-2 | ETA 2824-2 | Tutti gli ingranamenti | Ingranamenti che girano nel verso sbagliato | 0 | 0 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| TRN-E60 | ETA 2824-2 | Lancetta dei secondi | Rotazione in 60 s, + = antiorario dal quadrante | -360 | -360 | 1.00e-6 | ° | PASS | Arrotondamento dei numeri in doppia precisione | – |
| TRN-E3600 | ETA 2824-2 | Lancetta dei minuti | Rotazione in 3600 s, + = antiorario dal quadrante | -360 | -360 | 1.00e-6 | ° | PASS | Arrotondamento dei numeri in doppia precisione | – |
| TRN-E43200 | ETA 2824-2 | Lancetta delle ore | Rotazione in 43200 s, + = antiorario dal quadrante | -360 | -360 | 1.00e-6 | ° | PASS | Arrotondamento dei numeri in doppia precisione | – |
| TRN-EB | ETA 2824-2 | Lancetta dei secondi | Avanzamento medio per alternanza | 0.75 | 0.75 | 1.00e-9 | ° | PASS | Arrotondamento dei numeri in doppia precisione | – |
| TRN-V60 | ETA 7750 | Lancetta dei secondi | Rotazione in 60 s, + = antiorario dal quadrante | -360 | -360 | 1.00e-6 | ° | PASS | Arrotondamento dei numeri in doppia precisione | – |
| TRN-V3600 | ETA 7750 | Lancetta dei minuti | Rotazione in 3600 s, + = antiorario dal quadrante | -360 | -360 | 1.00e-6 | ° | PASS | Arrotondamento dei numeri in doppia precisione | – |
| TRN-V43200 | ETA 7750 | Lancetta delle ore | Rotazione in 43200 s, + = antiorario dal quadrante | -360 | -360 | 1.00e-6 | ° | PASS | Arrotondamento dei numeri in doppia precisione | – |
| TRN-VB | ETA 7750 | Lancetta dei secondi | Avanzamento medio per alternanza | 0.75 | 0.75 | 1.00e-9 | ° | PASS | Arrotondamento dei numeri in doppia precisione | – |
| TRN-N60 | TMI NH35A | Lancetta dei secondi | Rotazione in 60 s, + = antiorario dal quadrante | -360 | -360 | 1.00e-6 | ° | PASS | Arrotondamento dei numeri in doppia precisione | – |
| TRN-N3600 | TMI NH35A | Lancetta dei minuti | Rotazione in 3600 s, + = antiorario dal quadrante | -360 | -360 | 1.00e-6 | ° | PASS | Arrotondamento dei numeri in doppia precisione | – |
| TRN-N43200 | TMI NH35A | Lancetta delle ore | Rotazione in 43200 s, + = antiorario dal quadrante | -360 | -360 | 1.00e-6 | ° | PASS | Arrotondamento dei numeri in doppia precisione | – |
| TRN-NB | TMI NH35A | Lancetta dei secondi | Avanzamento medio per alternanza | 1 | 1 | 1.00e-9 | ° | PASS | Arrotondamento dei numeri in doppia precisione | – |
| TRN-48 | ETA 2824-2 | Lancette | Errore dell’ora dopo 48 h a passi di 1 s, con carica del rotore | ≤ 0 | 2.91e-11 | 0.001 | s | PASS | Meno di un centesimo di alternanza | – |
| TRN-49 | ETA 2824-2 | Data | Date mostrate in quelle 48 h, dalle 10:08 del giorno 1: 1, 2, 3 | 3 | 3 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |

## ENE

| Codice | Calibro | Componente | Condizioni e metodo | Atteso | Misurato | Tolleranza | Unità | Esito | Motivo della tolleranza | Limiti |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ENE-1 | ETA 2824-2 | Corona | Giri guadagnati dalla molla per un giro orario di corona | 0.44444444 | 0.44444444 | 1.00e-9 | turns | PASS | Arrotondamento dei numeri in doppia precisione | – |
| ENE-2 | ETA 2824-2 | Corona | Lo stesso, in senso antiorario | 0 | 0 | 0 | turns | PASS | I denti a sega slittano | – |
| ENE-3 | ETA 2824-2 | Rotore e invertitrici | Giri guadagnati per un giro del rotore, antiorario dal quadrante | 0.0062484429 | 0.0062484429 | 1.00e-12 | turns | PASS | Arrotondamento dei numeri in doppia precisione | Alcuni denti del modulo possono sbagliare di uno |
| ENE-4 | ETA 2824-2 | Rotore e invertitrici | Giri guadagnati per un giro del rotore, orario dal quadrante | 0.0062484429 | 0.0062484429 | 1.00e-12 | turns | PASS | Arrotondamento dei numeri in doppia precisione | Alcuni denti del modulo possono sbagliare di uno |
| ENE-5 | ETA 2824-2 | Molla motrice | Eccesso sulla capacità caricando con 1.500 giri di rotore da scarica | ≤ 0 | 0 | 0 | turns | PASS | La brida deve slittare | Lo slittamento non ha coppia nel modello |
| ENE-6 | ETA 2824-2 | Brida slittante | Giri accumulati più giri slittati, rispetto ai giri forniti | 9.3726643 | 9.3726643 | 1.00e-9 | turns | PASS | Nulla si crea o si perde | – |
| ENE-7 | ETA 2824-2 | Molla motrice | Marcia dalla carica completa all’arresto | 42 | 42 | 0.001 | h | PASS | Il bilanciere si ferma al punto morto, entro un’alternanza | 42 h è il valore tipico di ETA dato al modello, non un risultato della molla |
| ENE-8 | ETA 2824-2 | Molla motrice | Riserva minima in 50 h | ≥ 0 | 0 | 0 | 1 | PASS | Non può essere negativa | – |
| ENE-9 | ETA 2824-2 | Ruotismo | Moto della lancetta dei secondi in 2 s a molla scarica | 0 | 0 | 0 | rad | PASS | Senza energia, nessun moto | – |
| ENE-10 | ETA 2824-2 | Ruotismo | Marcia in 2 s dopo un giro di corona | 2 | 2 | 1.00e-6 | s | PASS | Arrotondamento dei numeri in doppia precisione | Il bilanciere reale può richiedere una spinta; il modello riparte da solo |
| ENE-11 | ETA 2824-2 | Rotore in quiete | Riserva guadagnata in 60 s da un rotore fermo in equilibrio | 0 | 0 | 0 | turns | PASS | Un rotore che non si muove non carica | – |

## FUN

| Codice | Calibro | Componente | Condizioni e metodo | Atteso | Misurato | Tolleranza | Unità | Esito | Motivo della tolleranza | Limiti |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FUN-S0 | ETA 2824-2 | Albero di carica | Corsa nella posizione 1, disegno ETA Z0286796 | 0 | 0 | 0.0001 | mm | PASS | Il movimento smorzato è completo a una parte su diecimila | – |
| FUN-R0 | ETA 2824-2 | Leva stop e bilanciere | Marcia in 3 s con la corona in posizione 1 | 3 | 3 | 1.00e-6 | s | PASS | Arrotondamento dei numeri in doppia precisione | – |
| FUN-S1 | ETA 2824-2 | Albero di carica | Corsa nella posizione 2, disegno ETA Z0286796 | 0.3 | 0.3 | 0.0001 | mm | PASS | Il movimento smorzato è completo a una parte su diecimila | – |
| FUN-R1 | ETA 2824-2 | Leva stop e bilanciere | Marcia in 3 s con la corona in posizione 2 | 3 | 3 | 1.00e-6 | s | PASS | Arrotondamento dei numeri in doppia precisione | – |
| FUN-S2 | ETA 2824-2 | Albero di carica | Corsa nella posizione 3, disegno ETA Z0286796 | 0.8 | 0.79999999 | 0.0001 | mm | PASS | Il movimento smorzato è completo a una parte su diecimila | – |
| FUN-R2 | ETA 2824-2 | Leva stop e bilanciere | Marcia in 3 s con la corona in posizione 3 | 0 | 0 | 1.00e-6 | s | PASS | Arrotondamento dei numeri in doppia precisione | – |
| FUN-1 | ETA 2824-2 | Lancette | Tempo aggiunto da un giro antiorario di corona in posizione 3 | 2700 | 2700 | 1.00e-6 | s | PASS | Arrotondamento dei numeri in doppia precisione | I denti del pignone scorrevole sono stimati |
| FUN-2 | ETA 2824-2 | Ruotismo | Moto del ruotismo durante la messa all’ora | 0 | 0 | 0 | rad | PASS | La frizione della calzante slitta | – |
| FUN-3 | ETA 2824-2 | Bilanciere | Marcia in 3 s dopo aver premuto la corona | 3 | 3 | 1.00e-6 | s | PASS | Arrotondamento dei numeri in doppia precisione | – |
| FUN-4 | ETA 2824-2 | Correttore della data | Date avanzate da 4 giri orari: 4 × 12/19 × 2 dita = 5,05 | 5 | 5 | 0 | dates | PASS | È un conteggio: un’unità di errore è un difetto | Le due dita sono una stima |
| FUN-5 | ETA 2824-2 | Correttore della data | Lo stesso dopo 4 giri antiorari | 5 | 5 | 0 | dates | PASS | Le dita scivolano e il disco resta fermo | – |
| FUN-6 | ETA 2824-2 | Data | Data 5 s dopo la mezzanotte del 31; cinque secondi prima mostrava 31 | 1 | 1 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| FUN-7 | ETA 2824-2 | Correzione rapida | Quarti d’ora in cui l’avviso differisce da 22:00-02:00 | 0 | 0 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | Intervallo da un manuale d’uso; il simulatore avvisa, non blocca |

## FPS

| Codice | Calibro | Componente | Condizioni e metodo | Atteso | Misurato | Tolleranza | Unità | Esito | Motivo della tolleranza | Limiti |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FPS-E1 | ETA 2824-2 | Lancette | 90 s con carica, rotore e mezzanotte a 30, 60, 120 e frequenza variabile di fotogrammi: dispersione dei risultati | ≤ 0 | 0 | 1.00e-6 | s | PASS | Somma degli arrotondamenti di 10.800 fotogrammi | – |
| FPS-E2 | ETA 2824-2 | Alternanze e data | 90 s con carica, rotore e mezzanotte a 30, 60, 120 e frequenza variabile di fotogrammi: dispersione dei risultati | 0 | 0 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| FPS-E3 | ETA 2824-2 | Molla motrice | 90 s con carica, rotore e mezzanotte a 30, 60, 120 e frequenza variabile di fotogrammi: dispersione dei risultati | ≤ 0 | 6.60e-5 | 0.002 | turns | PASS | Il rotore oscillante è integrato a passi di al più 4 ms che dipendono dal fotogramma: pochi millesimi dei suoi giri | – |
| FPS-V1 | ETA 7750 | Lancette | 90 s con carica, rotore e mezzanotte a 30, 60, 120 e frequenza variabile di fotogrammi: dispersione dei risultati | ≤ 0 | 0 | 1.00e-6 | s | PASS | Somma degli arrotondamenti di 10.800 fotogrammi | – |
| FPS-V2 | ETA 7750 | Alternanze e data | 90 s con carica, rotore e mezzanotte a 30, 60, 120 e frequenza variabile di fotogrammi: dispersione dei risultati | 0 | 0 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| FPS-V3 | ETA 7750 | Molla motrice | 90 s con carica, rotore e mezzanotte a 30, 60, 120 e frequenza variabile di fotogrammi: dispersione dei risultati | ≤ 0 | 5.65e-5 | 0.002 | turns | PASS | Il rotore oscillante è integrato a passi di al più 4 ms che dipendono dal fotogramma: pochi millesimi dei suoi giri | – |
| FPS-N1 | TMI NH35A | Lancette | 90 s con carica, rotore e mezzanotte a 30, 60, 120 e frequenza variabile di fotogrammi: dispersione dei risultati | ≤ 0 | 0 | 1.00e-6 | s | PASS | Somma degli arrotondamenti di 10.800 fotogrammi | – |
| FPS-N2 | TMI NH35A | Alternanze e data | 90 s con carica, rotore e mezzanotte a 30, 60, 120 e frequenza variabile di fotogrammi: dispersione dei risultati | 0 | 0 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| FPS-N3 | TMI NH35A | Molla motrice | 90 s con carica, rotore e mezzanotte a 30, 60, 120 e frequenza variabile di fotogrammi: dispersione dei risultati | ≤ 0 | 5.39e-5 | 0.002 | turns | PASS | Il rotore oscillante è integrato a passi di al più 4 ms che dipendono dal fotogramma: pochi millesimi dei suoi giri | – |

## CHR

| Codice | Calibro | Componente | Condizioni e metodo | Atteso | Misurato | Tolleranza | Unità | Esito | Motivo della tolleranza | Limiti |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CHR-1 | ETA 7750 | Cronografo | Tempo misurato in 30 s di marcia | 30 | 30 | 0.13 | s | PASS | Un’alternanza, 0,125 s | – |
| CHR-2 | ETA 7750 | Cronografo | Azzeramento premuto in marcia: 1 se il cronografo prosegue | 1 | 1 | 0 | 1 | PASS | È un conteggio: un’unità di errore è un difetto | – |
| CHR-3 | ETA 7750 | Cronografo | Avanzamento in 5 s dopo l’arresto | 0 | 0 | 0 | s | PASS | Il freno tiene la ruota | – |
| CHR-4 | ETA 7750 | Cronografo | Tempo indicato dopo l’azzeramento | 0 | 0 | 1.00e-9 | s | PASS | Arrotondamento dei numeri in doppia precisione | – |

## SAV

| Codice | Calibro | Componente | Condizioni e metodo | Atteso | Misurato | Tolleranza | Unità | Esito | Motivo della tolleranza | Limiti |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SAV-1 | TMI NH35A | Screensaver | I suoi sette test sul motore condiviso | 7 | – | 0 | 1 | NOT TESTED | È un conteggio: un’unità di errore è un difetto | Lo screensaver vive in un altro progetto: eseguito lì, vedi la pagina su ipotesi e validazione |

## Posizioni del regolatore

| Eccentrico, ° | Racchetta, ° | Lunghezza attiva, mm | Frequenza, Hz | Marcia, s/d | Marcia misurata sulle lancette, s/d |
| --- | --- | --- | --- | --- | --- |
| -90 | -0.9064 | 111.2051 | 3.999146 | -18.44 | -18.41 |
| -60 | -0.7788 | 111.1984 | 3.999267 | -15.84 | -15.78 |
| -30 | -0.4471 | 111.1811 | 3.999579 | -9.10 | -9.03 |
| -15 | -0.2311 | 111.1697 | 3.999782 | -4.70 | -4.66 |
| 0 | 0.0000 | 111.1576 | 4.000000 | 0.00 | -0.00 |
| 15 | 0.2311 | 111.1455 | 4.000218 | 4.70 | 4.72 |
| 30 | 0.4471 | 111.1342 | 4.000421 | 9.10 | 9.09 |
| 60 | 0.7788 | 111.1169 | 4.000734 | 15.85 | 15.84 |
| 90 | 0.9064 | 111.1102 | 4.000854 | 18.45 | 18.47 |

## Ingranamenti del 2824-2

| Conduttrice | Condotta | Denti | Rapporto teorico | Rapporto misurato | Verso | Errore relativo |
| --- | --- | --- | --- | --- | --- | --- |
| barrel | intermediatePinion | 101/17 | -5.94117647 | -5.94117647 | opposite | 0.0e+0 |
| intermediateWheel | thirdPinion | 77/13 | -5.92307692 | -5.92307692 | opposite | 0.0e+0 |
| thirdWheel | secondsPinion | 90/9 | -10.00000000 | -10.00000000 | opposite | 0.0e+0 |
| secondsWheel | escapePinion | 108/9 | -12.00000000 | -12.00000000 | opposite | 0.0e+0 |
| thirdPinion | cannonDriver | 13/78 | -0.16666667 | -0.16666667 | opposite | 0.0e+0 |
| cannonPinion | minuteWheel | 16/36 | -0.44444444 | -0.44444444 | opposite | 1.1e-16 |
| minutePinion | hourWheel | 12/64 | -0.18750000 | -0.18750000 | opposite | 2.2e-16 |
| hourWheel | interDateWheel | 64/24 | -2.66666667 | -2.66666667 | opposite | 3.3e-16 |
| interDatePinion | dateDriver | 12/64 | -0.18750000 | -0.18750000 | opposite | 2.2e-16 |
| crownPitches | ratchet | 52/63 | -0.82539683 | -0.82539683 | opposite | 0.0e+0 |
| windingPinion | crownWheel | 14/26 | 0.53846154 | 0.53846154 | contrate | 0.0e+0 |
| ratchetDriverPinion | ratchet | 9/63 | -0.14285714 | -0.14285714 | opposite | 0.0e+0 |
| reductionPinion | ratchetDriverWheel | 9/61 | -0.14754098 | -0.14754098 | opposite | 0.0e+0 |
| reverserPinion | reductionWheel | 11/47 | -0.23404255 | -0.23404255 | opposite | 0.0e+0 |
| reverserUpper | auxUpper | 39/39 | -1.00000000 | -1.00000000 | opposite | 0.0e+0 |
| rotorGear | reverserLower | 38/30 | -1.26666667 | -1.26666667 | opposite | 0.0e+0 |
| rotorGear | auxLower | 38/30 | -1.26666667 | -1.26666667 | opposite | 0.0e+0 |
