# Build, runtime e integrazione v2

## Riprodurre il risultato

Operare nella radice di un clone indipendente sul ramo locale `feature/native-screensaver`. La base è il commit 06a948536f17164ee46cd6bfb02592e988664625 del tag v1.0.0. Node 20.20.2 usato per il collaudo. Conservare package-lock.json. Dopo il primo popolamento della cache npm si può usare `npm ci --offline --no-audit`.

```sh
npm ci --no-audit
npm run typecheck
npm test -- --reporter=verbose
npm run build
npm run build:saver
```

La prima build produce il laboratorio in dist. La seconda usa Vite in modalità libreria IIFE, controlla di avere un solo chunk e inserisce il codice nella pagina sotto dist-saver. Le applicazioni incorporano o affiancano questo HTML. Non eseguire un server di sviluppo per avviarle.

| Target | Comando dalla radice dopo la build web | Requisiti e collaudo |
| --- | --- | --- |
| macOS | `native/mac/build.sh`, poi `native/mac/test.sh` | [SDK, firma, prova AppKit](../../native/mac/README.md) |
| Windows | `node native/windows/build.mjs` | [Roslyn, .NET Framework, SDK WebView2 e installatore](../../native/windows/README.md) |
| Linux | `python3 -B native/linux/test_host.py`, poi `python3 native/linux/build.py` | [Pacchetti di sistema e test X11](../../native/linux/README.md) |

Il packaging è locale. Sono riproducibili i passaggi. Firma, timestamp e toolchain possono modificare i byte degli archivi. Non occorre CI. Il codice aggiunto mantiene MIT. Nessuna nuova libreria npm in produzione. Per le licenze consultare [avvisi](../../THIRD_PARTY_NOTICES.md) e le tre guide. Il pacchetto Windows include le condizioni e gli avvisi del WebView2 SDK. Playwright Core (Apache-2.0) è un ausilio di verifica esterno ai pacchetti.

Per le verifiche opzionali con Google Chrome installato, eseguire i seguenti comandi nella radice. Il file HTML caricato da Chrome deve essere quello generato. Ogni sessione usa un profilo temporaneo in modalità offline. Lo script delle angolazioni campiona i colori dai pixel effettivi. Lo script delle prestazioni richiede circa tre minuti.

```sh
npm install --prefix qa --no-save --package-lock=false --ignore-scripts playwright-core@1.65.1
mkdir -p ../QA
node qa/qa.mjs
node qa/angles.mjs > ../QA/angles.csv
node qa/soak.mjs > ../QA/profile.csv
```

## Separazione dei livelli

1. **Core v1**. I moduli in src/simulation, src/movement, src/data, src/geometry e src/materials restano invariati. Il runtime didattico mantiene comandi, simulazione e riserva finita.
2. **Runtime screensaver**. In [src/saver](../../src/saver) main.ts coordina layout, tempo civile, stato di visibilità, ricaricamento del modello e indicazione digitale. settings.ts gestisce validazione e pannello separato. registry.ts definisce il contratto. nh35.ts collega i costruttori originali al renderer ortografico. Classic costruisce il gruppo frontale con buildMotionWorks e scarta dal rendering le parti coperte. Il colore e la larghezza della sfera corta sono adattati dopo la costruzione. Il testo datario ad alto contrasto usa la posizione della finestra del calibro. Le modalità opzionali costruiscono anche NH35Movement per la meccanica visibile. L'esplosione agisce sul modello secondario. Il Canvas di fallback non importa la cinematica.
3. **Host nativi**. Prima degli script di pagina l'host fornisce `window.horo = {config, settings, secondary}` con un oggetto e due booleani. Il pannello restituisce una stringa JSON attraverso il gestore horologium di WebKit o chrome.webview. L'host conserva le impostazioni del singolo utente. Solo la prova diretta senza host usa localStorage e il frammento #settings. Il modulo Mac dispone di un richiamo horoTick per aggiornare Canvas quando WebKit segnala una pagina nascosta. In una pagina ordinaria nascosta il ciclo si sospende.

## Modello temporale

A ogni campione l'ora locale deriva da Date e readSystemTime. L'epoch civile contiene data e secondi frazionari locali. Il riferimento monotono performance.now serve per intervalli, effetti e integrazione del rotore. Il contatore di frame non determina l'ora. Il primo disegno è Canvas, prima della creazione WebGL. CivilDrive imposta il treno con setWallTime all'avvio, dopo pause oltre due secondi e cambi di data. KinematicEngine.update segue il riferimento e recupera i piccoli scarti. Il core riallinea direttamente salti negativi oltre 50 ms o positivi oltre due secondi, riducendo la differenza modulo giorno. Cambi di fuso e ora legale sono letti attraverso il motore JS del sistema.

Il treno continua a derivare ore, minuti e secondi dai rapporti e dallo scappamento del calibro. Il rotore parte dall'angolo del costruttore in modalità inerziale. Prima di ogni aggiornamento si ripristina l'energia a 0,8. La rappresentazione rinuncia alla simulazione di scarica completa. La posizione del disco viene vincolata al giorno civile con frazione zero, anche durante l'avanzamento meccanico serale. Il passaggio da febbraio a marzo non richiede correzioni dell'utente. Il quadrante 2D di emergenza e le cifre leggono direttamente l'orologio.

Il limite FPS riguarda la presentazione. Classic evita un nuovo disegno se ora meccanica, alternanza, giorno e risoluzione sono invariati. La qualità automatica riduce progressivamente il DPR quando il costo sincrono di cinque disegni eccede il budget, fino a 0,75. La superficie principale ha un massimo di 3072 pixel per lato, l'ausiliaria 1024. La misura del costo JS non misura il tempo effettivo della GPU. L'inizializzazione della meccanica secondaria è sincrona e può rallentare il primo aggiornamento su macchine lente.

Il distacco della pagina rilascia renderer, geometrie, mappe e materiali. Una perdita WebGL commuta subito a Canvas e una notifica di ripristino permette la ricostruzione. Un errore irreversibile mantiene Canvas. Nessuna pagina può correggere il tempo mentre l'host non le assegna esecuzione. La condizione di un secondo riguarda il funzionamento ordinario e il primo aggiornamento dopo il ritorno.

## Contratto per Horologium v2

1. Sostituire la lista di import in registry.ts con gli adattatori del registro ufficiale. Conservare identificatori persistenti univoci e almeno un calibro. Mappare eventuali vecchi identificatori. Il primo elemento è il ripiego per una preferenza obsoleta.
2. Ogni voce dichiara id, calendar, modes (sempre classic) e create(config, canvas, aux). Restituisce draw(Date locale, millisecondi monotoni dall'avvio) e dispose(). Separare dentro l'adattatore i dettagli di geometria e stato. Nessun nome di parte, frequenza o colore specifico deve entrare negli host. Riutilizzare builder e grafo di v2. Non copiare file di calibro.
3. Per il 7750 usare la sua implementazione v2. Collegare i piccoli secondi alla marcia continua, arrestare e azzerare il cronografo e lasciare la lancetta cronografica centrale a zero. Conservare ora civile e calendario, anche se una complicazione non è disponibile. Aggiungere prove sui rispettivi alberi, senza assumere la frequenza dell'NH35A.
4. Abilitare modalità aggiuntive solo per le capability dichiarate. L'alternanza è opt-in. Al cambio il runtime rilascia il modello, seleziona Classic se necessario e mostra l'ora anche durante il caricamento. La prova attuale usa un identificatore fittizio per verificare selezione e disponibilità. Il passaggio visivo tra due calibri reali è da verificare.
5. Ripetere confronto angolare, mese corto, riserva, sospensione e guasto grafico per ogni voce. Ricostruire gli archivi con il nuovo HTML. Confrontare i consumi e le finestre di anteprima sui tre sistemi prima di dichiarare la compatibilità.
