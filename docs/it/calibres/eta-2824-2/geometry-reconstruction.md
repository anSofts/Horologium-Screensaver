# ETA 2824-2: ricostruzione della geometria

[English](../../../calibres/eta-2824-2/geometry-reconstruction.md) | **Italiano**

Le fonti sono elencate in [specifications.md](specifications.md). Riferimento: X = ore 3 (corona), Y = ore 12, Z = lato quadrante. Le profondità sono in millimetri sotto l'appoggio del quadrante.

## Metodo

I disegni di S1 sono grafica vettoriale. Le pagine 8, 12, 14 e 18 contengono vere viste in pianta dei due lati, qui riportate in scala dai 26,00 mm della flangia. Le altre figure sono proiezioni parallele con rapporto costante 0,578; dividendo per questo valore si riottiene la pianta di un pezzo piano. I profili sono salvati come poligoni di pochi punti in `src/calibres/eta2824/data/outlines.ts`; i disegni non sono riprodotti.

## Assi

| Asse | X | Y | Letto a |
| --- | --- | --- | --- |
| Bariletto | 2,89 | -5,83 | p. 8, p. 12 |
| Ruota intermedia | -4,19 | -6,07 | p. 8, p. 12 |
| Ruota mediana | -2,82 | -2,50 | p. 8, p. 12 |
| Ruota dei secondi, calzante, rotore | 0 | 0 | centro |
| Ruota di scappamento | -3,08 | 2,09 | p. 8, p. 12 |
| Ancora | -1,36 | 4,36 | p. 8, p. 12 |
| Bilanciere | 0,36 | 6,60 | p. 8, p. 12 |
| Ruota di minuteria | 3,52 | 0,80 | p. 8, p. 14 |
| Ruota intermedia della data | -4,23 | 0,29 | p. 8, p. 18 |
| Ruota conduttrice della data | -5,30 | 3,57 | p. 8, p. 18 |
| Correttore della data | 6,85 | -2,40 | p. 18 |
| Ruota a corona | 7,03 | -0,59 | p. 12 |
| Ruota d'inversione | -4,61 | -0,78 | p. 16, raddrizzata; la fotografia di S3 concorda entro 0,1 mm |
| Ruota ausiliaria d'inversione | -3,31 | 3,30 | p. 16, raddrizzata |
| Ruota di riduzione | -4,16 | -3,65 | p. 16, raddrizzata |
| Ruota conduttrice del rocchetto | -1,09 | -4,77 | Y a p. 16; X dai due ingranamenti |

Le due letture dei sei assi principali, dai due lati, differiscono di meno di 0,08 mm; un test ripete il confronto.

## Altezze

| Elemento | Profondità, mm | Classe |
| --- | --- | --- |
| Supporto del quadrante | da 0 a 0,80 | VERIFICATO, S2 p.7-8 |
| Flangia della platina | da 0,80 a 1,20 | VERIFICATO |
| Retro della platina | 2,10 | VERIFICATO |
| Ruota delle ore, calzante, conduttore | 0,09-0,30, 0,33-0,58, 0,59-0,70 | RICOSTRUITO dalla sezione di S2 p.11 |
| Tubo centrale | da -0,80 a 1,70 | VERIFICATO |
| Pignone e ruota dei secondi | 2,40-2,84, 2,85-2,96 | RICOSTRUITO dalla stessa sezione |
| Rubino superiore dei secondi | da 3,09 a 3,33 | RICOSTRUITO |
| Rotore | cono di 20° da Ø 25,3 a 3,51 fino a Ø 19,6 a 4,60 | VERIFICATO, S2 p.7 |
| Tutti gli altri livelli | sovrapposti in modo che le ruote che ingranano stiano allo stesso piano e nient'altro si tocchi | STIMATO |

## Forme

| Pezzo | Base |
| --- | --- |
| Ponti, leve, cricco, leva stop, scatta-data, ponte di minuteria | profilo misurato su S1 |
| Platina | aperture, fori e tacche delle viste in pianta; le sedi interne seguono dai pezzi che ricevono |
| Massa oscillante, disco della data, albero, altezze delle lancette | quote di S2 |
| Bilanciere | Ø esterno 10,44 mm misurato su S1; tre bracci da S1 e S3 |
| Regolatore: portapitone, pitone, racchetta con le spinette, forcella, vite eccentrica, scala e segni | angoli e posizioni da S1 p. 14 e 16 e dalla fotografia ETA; una fotografia fornita dal responsabile del progetto conferma la disposizione; altezze stimate |
| Spirale | antioraria verso l'esterno vista dal fondello, pitone a 147° e spinette a 210° attorno all'asse del bilanciere (S1 p. 14); fra i due un arco di raggio 3,0 mm concentrico al bilanciere; 12 spire stimate |
| Ancora, disco d'impulso, ammortizzatori | costruzione generale, dimensionata sugli assi |
| Viti | posizioni e quantità da S1, misure di teste e filetti stimate |
| Cricchetti dentro le invertitrici | nascosti, ipotizzati |
| Quadrante, lancette, corona | pezzi dimostrativi originali; finestra e piedini seguono S2 p.8 |

Le superfici sono volutamente semplici: colimaçon, Côtes de Genève, scritte incise ed emblema ETA non sono riprodotti.
