# Horologium

[Horologium Screensaver · host nativi sperimentali, installazione e prove](SCREENSAVER.md)

**Laboratorio interattivo di orologeria**

[English](README.md) | **Italiano**

[![Licenza: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Un simulatore 3D interattivo di orologi meccanici, eseguito nel browser e realizzato con Three.js. Insegna i principi dell'orologeria meccanica con geometria dettagliata, cinematica in tempo reale e visualizzazione interattiva.

**[Apri la demo online](https://ansofts.it/horologium)**, oppure clona il repository ed esegui l'applicazione sul tuo computer.

![Movimento completo visto dal lato del quadrante](docs/screenshots/dial.webp)

La versione 1.0.0 supporta un calibro, l'automatico **TMI NH35A**. L'interfaccia lo presenta con il titolo "Calibre NH35 — Mechanical Anatomy", in inglese (predefinito) e in italiano.

> Horologium è un progetto didattico indipendente. Non è affiliato, approvato o sponsorizzato da TMI (Time Module), Seiko o altri produttori. I nomi dei prodotti appartengono ai rispettivi titolari e servono solo a identificare il movimento.

## Indice

[Schermate](#schermate) · [Obiettivi](#obiettivi-didattici) · [Funzioni](#funzioni) · [NH35A](#specifiche-dellnh35a) · [Architettura](#architettura) · [Motore cinematico](#motore-cinematico) · [Uso in locale](#uso-in-locale) · [Privacy](#privacy) · [Compatibilità](#compatibilità) · [Fonti](#fonti) · [Limiti](#limiti) · [Roadmap](#roadmap) · [Contribuire](#contribuire) · [Licenza](#licenza)

## Schermate

| Lato fondello | Vista esplosa |
| --- | --- |
| ![Lato fondello con il rotore](docs/screenshots/caseback.webp) | ![Vista esplosa lungo l'asse del movimento](docs/screenshots/exploded.webp) |
| **Scappamento** | **Treno del tempo** |
| ![Ruota di scappamento, ancora e disco](docs/screenshots/escapement.webp) | ![Bariletto, ruote, scappamento e bilanciere](docs/screenshots/going-train.webp) |
| **Carica automatica** | **Telefono** |
| ![Dentatura del rotore, ruote di riduzione e leva di carica](docs/screenshots/automatic-winding.webp) | <img src="docs/screenshots/mobile.webp" alt="Layout per telefono con il quadrante" width="240"> |

## Obiettivi didattici

- Mostrare come l'energia passa dalla corona o dal rotore alla molla, poi al treno e al bilanciere.
- Rendere leggibili i moti veloci o nascosti con rallentatore, passi singoli, trasparenze e sezioni.
- Collegare ogni movimento visibile a un rapporto di trasmissione verificabile.
- Dichiarare quali dati sono documentati e quali ricostruiti o stimati.

## Funzioni

- **111 componenti** con geometria procedurale, elenco con ricerca e una scheda per ogni parte: funzione, codice TMI quando è documentato, dimensioni, fonti e grado di affidabilità.
- **Dodici modalità**: completo, esploso, treno del tempo, scappamento, automatico, carica manuale, calendario, corona e leve, flusso di energia, raggi X, sezione e smontaggio.
- **Ora di sistema**: ore, minuti, secondi e data seguono l'orologio del dispositivo.
- **Controllo del tempo** da 0,01× a 3600×, pausa, azzeramento e passo di una singola fase dello scappamento.
- **Corona a tre posizioni**: carica, correzione rapida della data e messa all'ora con fermo dei secondi. Un avviso segnala l'intervallo 21:00–04:00, in cui la correzione rapida è vietata.
- **Rotore** fermo, mosso a mano, in oscillazione dimostrativa o secondo un modello inerziale qualitativo.
- **Smontaggio e rimontaggio** in 14 fasi, nell'ordine delle figure TMI.
- **Piano di sezione** su tre assi, con posizione e rotazione.
- **Visita guidata** di dieci lezioni.
- **Quadrante e sfere a matita dimostrativi**, che si possono nascondere.
- Ogni parte si può isolare, nascondere, rendere trasparente e inquadrare, e se ne può seguire la catena di trasmissione.

## Specifiche dell'NH35A

| Caratteristica | Valore |
| --- | --- |
| Tipo | Automatico con carica manuale, data e fermo dei secondi |
| Diametro | 27,40 mm, oppure 29,36 mm con il distanziale |
| Altezza | 5,32 mm |
| Rubini | 24 |
| Frequenza | 21.600 alternanze all'ora (3 Hz) |
| Riserva di carica | Circa 41 ore |
| Carica | Rotore bidirezionale e corona |

I valori provengono dai documenti TMI elencati in [Fonti](#fonti).

## Architettura

La simulazione non dipende dal rendering, e i test controllano questa separazione.

```
src/
  data/         dati JSON modificabili, tipi e percorsi cinematici
  simulation/   motore cinematico, senza dipendenze da Three.js
  geometry/     generatori procedurali delle parti
  movement/     montaggio delle parti e loro pose
  materials/    materiali PBR, texture procedurali, shader di sezione
  core/         renderer, scena, luci e camera
  interaction/  selezione, visibilità, esploso, etichette e visita guidata
  state/        stato dell'applicazione e contratto con l'interfaccia
  ui/           interfaccia in TypeScript e DOM
  i18n/ styles/
tests/          test cinematici, geometrici e strutturali
docs/           documentazione tecnica e schermate
```

**Tecnologie:** TypeScript in modalità strict, Three.js su WebGL 2, Vite e Vitest. `polygon-clipping` esegue le operazioni booleane in 2D. Non ci sono framework per l'interfaccia né backend.

## Motore cinematico

Il motore calcola il moto, **non le forze**.

- Un grafo degli ingranaggi ricava rapporti e versi di rotazione dal numero di denti.
- Lo scappamento è una macchina a stati analitica con otto fasi. La ruota da 15 denti avanza di 12° per alternanza, prima sul rubino e poi sul tallone del dente.
- Il treno dà 60 × 12 × 15 × 2 = 21.600 alternanze all'ora.
- I risultati non dipendono dal numero di fotogrammi.
- Oltre 2× bilanciere e ancora sono disegnati su un orologio visivo più lento, perché a schermo il loro moto reale ingannerebbe. Le sfere restano esatte.

| | Nella versione 1.0.0 |
| --- | --- |
| **Simulazione cinematica** | Rapporti, fasi, posizioni, messa all'ora, cambio della data, carica e conteggio della riserva |
| **Simulazione fisica** | Non inclusa: forze, coppie, attriti, urti, dinamica dei contatti, usura, temperatura ed errori di marcia |

La descrizione completa è nel [modello meccanico](docs/it/MECHANICAL_MODEL.md).

## Uso in locale

Serve Node.js 20.19 o successivo della serie 20.x, oppure 22.12 o successivo.

```bash
git clone https://github.com/anSofts/horologium.git
cd horologium
npm ci
npm run dev
```

Poi apri http://localhost:5173. Dopo l'installazione l'applicazione non ha bisogno di internet.

| Comando | Scopo |
| --- | --- |
| `npm run dev` | Server di sviluppo |
| `npm run typecheck` | Controllo dei tipi |
| `npm test` | Test |
| `npm run build` | Controllo dei tipi e build di produzione in `dist/` |
| `npm run preview` | Server locale per la build di produzione |

La build in `dist/` è un sito statico con percorsi relativi: può servirla qualsiasi server web statico, nella radice di un dominio o in una sottocartella.

## Privacy

Horologium funziona interamente nel tuo browser, sia sul sito sia nella copia locale. Non ha account, cookie, statistiche o tracciamento, e non salva né invia i tuoi dati. L'ora di sistema è letta sul dispositivo e non lo lascia mai.

## Compatibilità

Serve un browser con WebGL 2. Il layout si adatta a computer, tablet e telefono, con mouse o tocco.

Il responsabile del progetto ha provato l'applicazione su più dispositivi. Le verifiche registrate in [VALIDATION.md](docs/it/VALIDATION.md) riguardano Chromium su Apple M4 Pro; non esiste ancora una matrice formale di browser e dispositivi. Le segnalazioni sono benvenute.

## Fonti

- [TMI Technical Guide and Parts Catalogue, serie NH3](https://www.timemodule.com/upload/category/24/technical_guide/NH35_TG.pdf)
- [TMI Specification Sheet, NH35A](https://www.timemodule.com/upload/category/24/spec_sheet/NH35_SS.pdf)
- [TMI Parts List, NH35A](https://www.timemodule.com/upload/category/24/parts_list/NH35_PL.pdf)

I documenti sono collegati, non ridistribuiti. Note tecniche dettagliate:

- [Modello meccanico](docs/it/MECHANICAL_MODEL.md)
- [Accuratezza e gradi di affidabilità](docs/it/ACCURACY.md)
- [Fonti](docs/it/SOURCES.md)
- [Verifiche](docs/it/VALIDATION.md)

## Limiti

- Il modello non è adatto alla fabbricazione o alla riparazione.
- Non sono stati trovati numeri di denti ufficiali. Sono ricostruiti dai disegni o stimati dai vincoli cinematici.
- Quasi tutte le altezze interne e gli spessori sono stimati.
- Il numero di date per giro di corona è stimato.
- La riserva di carica cala in modo uniforme, e l'ampiezza non deriva dalla coppia.
- Quadrante, sfere e corona sono dimostrativi e non appartengono al movimento TMI.

## Roadmap

La roadmap è indicativa, senza date né impegni. Nessuna di queste voci è disponibile nella versione 1.0.0.

- Supporto di più calibri
- ETA 2824-2
- Unitas 6497
- ETA Valjoux 7750
- Altre dimostrazioni didattiche
- Confronto fra architetture meccaniche diverse
- Miglioramento graduale della fedeltà geometrica

## Contribuire

Correzioni, misure, traduzioni e codice sono benvenuti. Leggi prima [CONTRIBUTING.it.md](CONTRIBUTING.it.md). Le modifiche sono elencate in [CHANGELOG.it.md](CHANGELOG.it.md).

## Licenza

Il codice originale è distribuito con [licenza MIT](LICENSE). Le dipendenze e i materiali citati mantengono i propri termini, descritti in [THIRD_PARTY_NOTICES.it.md](THIRD_PARTY_NOTICES.it.md).
