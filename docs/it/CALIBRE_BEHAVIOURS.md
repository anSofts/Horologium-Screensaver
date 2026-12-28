# Che cosa dichiara un calibro

Terza fase del refactoring. Il motore comune, l’applicazione e l’interfaccia non conoscono più i calibri né i numeri delle posizioni della corona: leggono una piccola descrizione tipizzata, `CalibreBehaviour` in `src/calibres/common/behaviour.ts`.

| Regola | Significato | Chi la legge |
|---|---|---|
| `crown` | ruolo di ogni posizione, da quella premuta verso l’esterno: `wind` (carica), `correct` (correzione), `set` (messa all’ora) | motore, applicazione, pannello della corona |
| `stopsBalance` | se una leva ferma il bilanciere durante la messa all’ora | motore (marcia, passo singolo, lancetta dei minuti che si allinea ai secondi), testi |
| `mainspring` | brida che slitta (`slipping`) o estremità agganciata (`hooked`) che a carica completa ferma la corona | motore, pannello della riserva, avvisi |
| `noCorrection` | ore in cui la correzione rapida è sconsigliata, oppure `null` | motore, avvisi |

Ogni calibro tiene i suoi valori in `data/behaviour.ts`; il suo motore e la sua definizione usano lo stesso oggetto.

## Strategie

`WatchEngine.applyCrown` sceglie in base al ruolo e chiama un metodo del calibro: `windByCrown`, `correctByCrown` o `setByCrown`. Rapporti, leve e ruotismi restano lì, perché sono meccanica e non regole. I denti che caricano in un solo verso sono comuni a tutti i calibri e sono scritti una volta.

`rotor`, `calendar` e `regulator` sono parti facoltative di un motore. Un movimento che non le ha non le crea, e il pannello del rotore, la data e i relativi comandi non ci sono. Nessun valore finto sta al posto di una parte mancante.

I due calibri ETA avevano lo stesso calcolo della regolazione fine, ognuno la sua copia. Ora è `common/Regulator.ts`; un calibro dice solo come la sua vite o la sua leva gira la racchetta. L’esigenza è venuta dal quarto calibro, il 6497-1, che sarebbe stato la terza copia.

## Che cosa è rimasto fuori di proposito

- Verso della correzione rapida e carica del rotore erano già dichiarati in `capabilities`: restano lì e non sono ripetuti.
- Tre ruotismi con la stessa forma non bastano per un ruotismo generico: i rapporti vengono dal grafo di ogni calibro.
- Quadrante e movimento a quel tempo erano ancora costruiti insieme: la fase 4 li ha separati, vedi [DISPLAYS](DISPLAYS.md).

## Verifiche

Il 27 dicembre 2026 il refactoring e il 6497-1 sono stati uniti insieme a `main`. Dopo il merge: 546 test su 546, 69 controlli su 69 nel browser, riferimenti salvati dei tre calibri precedenti invariati, test del salvaschermo 10 su 10.

I 424 test della versione 2.2.2 sono passati sul nuovo codice prima di toccare qualunque file di test, con i riferimenti di regressione invariati. Poi i test hanno ricevuto solo annotazioni di tipo (`e.rotor!`), perché rotore e data ora possono mancare. `tests/behaviour.test.ts` aggiunge 12 test: accordo fra regole, capacità e motore di ogni calibro, e un motore minimo a carica manuale senza rotore, data e fermo macchina.
