# Horologium Screensaver per Mac

Questa è una build di sviluppo locale. Modulo e programmi condividono le preferenze. L'archivio locale ha una firma ad hoc, senza certificato Developer ID né notarizzazione. Se macOS blocca un elemento, interrompi l'installazione e usa una versione firmata e notarizzata. Mantieni attive le protezioni di macOS.

## Installare il modulo

1. Apri lo ZIP nel Finder. Apri **Horologium.saver** e scegli l'installazione per il tuo utente, se proposta. La cartella dei moduli personali è `~/Library/Screen Savers/`.
2. Nelle Impostazioni di Sistema cerca **Salvaschermo**. Su Tahoe apri **Sfondo → Salvaschermo → Personalizzato** e cerca Horologium tra gli altri salvaschermo.
3. Controlla l'anteprima, quindi apri **Opzioni**, se disponibili. Salva le modifiche, riapri le opzioni e verifica che siano rimaste. La scelta dei monitor dipende anche dalle viste che macOS fornisce al modulo. Il sistema gestisce uscita, blocco e autenticazione.
4. Per rimuoverlo scegli prima un altro salvaschermo, poi rimuovi Horologium.saver dalla cartella dei moduli personali.

Se il sistema non propone il modulo o il pannello, **Horologium Preview.app** offre un orologio a schermo intero avviato manualmente su un solo schermo. Premi **⌘ ,** per configurarlo. Con il Valjoux 7750, Spazio avvia e ferma il cronografo e Backspace lo azzera. Un clic o un altro tasto chiude l'orologio. L'app non si avvia all'inattività e non blocca il Mac.

## Se il pannello Opzioni non si apre

È un difetto di macOS, descritto in `docs/screensaver/FEEDBACK-APPLE.md`. Usa **Horologium Settings.app**: mostra le stesse opzioni in una finestra propria. Le salva in `~/Library/Application Support/Horologium Screensaver/settings.json`, che il modulo può leggere dal suo ambiente protetto. Se scegli anche dal pannello di macOS vale l'ultima scelta. Un salvaschermo già in funzione si aggiorna entro due secondi.

## Build locale

Dalla radice del repository con Node compatibile con package.json, npm, Xcode o Command Line Tools e SDK macOS:

```sh
npm ci
npm run build:saver
native/mac/build.sh
native/mac/test.sh
```

Il compilatore genera entrambe le architetture a partire dallo stesso sorgente con target minimo macOS 12. Il pacchetto è in `native/mac/dist/Horologium-macOS.zip`. Lo script controlla plist, architetture e integrità delle firme. Il test estrae lo ZIP in una cartella temporanea, apre per pochi secondi una finestra di test e salva immagini in `native/mac/dist/evidence`. Richiede una sessione grafica. Eseguire build e test sullo stesso sorgente perché la prova WebGL separata è compilata dal checkout.

Per la distribuzione esterna un responsabile autorizzato deve fornire un'identità **Developer ID Application** valida in SIGN_IDENTITY. Lo script in quel caso richiede firma con hardened runtime e timestamp Apple. Restano da effettuare, previa autorizzazione, la notarizzazione con notarytool e la verifica su un Mac diverso. Nessun caricamento automatico. Vedi la [procedura Apple](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution).

## Decisione e limiti

[ScreenSaver.framework](https://developer.apple.com/documentation/screensaver) espone il ciclo di vita del modulo e il [pannello delle opzioni](https://developer.apple.com/documentation/screensaver/screensaverview). Objective-C usa direttamente la classe principale del bundle e il runtime Cocoa. Swift sarebbe possibile con una classe visibile a Objective-C, ma non aggiunge capacità a questo host. [ScreenSaverDefaults](https://developer.apple.com/documentation/screensaver/screensaverdefaults) separa il dominio del modulo dalle applicazioni che lo ospitano.

[WKWebView](https://developer.apple.com/documentation/webkit/wkwebview) utilizza WebKit di sistema e un archivio non persistente. L'HTML integrato è caricato in memoria. Sono ammesse solo navigazioni interne ad about:blank. Il [canale WebKit](https://developer.apple.com/documentation/webkit/wkusercontentcontroller) di salvataggio appartiene al solo pannello e accetta un dizionario JSON fino a 16 KiB dal frame principale. Il sistema regola l'accelerazione grafica. Il modulo non richiede privilegi o modifiche al sandbox.

Su macOS 26.7.3 sono presenti legacyScreenSaver.appex e la variante x86_64 in ScreenSaver.framework/PlugIns. L'ispezione locale con codesign conferma app-sandbox sull'estensione nativa Apple. Un processo di prova AppKit non riproduce le restrizioni di quell'host. La [guida Apple](https://support.apple.com/en-gb/guide/mac-help/mchlp1227/mac) descrive anteprima e opzioni, senza garantire il caricamento di questo specifico modulo.

Durante l'avvio e dopo una terminazione segnalata del processo WebKit resta disponibile un semplice quadrante analogico AppKit senza calendario. La vista web dispone del proprio fallback Canvas. Con pagina nascosta, WebKit può sospendere requestAnimationFrame. Il modulo invia un aggiornamento dal timer ScreenSaverView a 6 Hz, con una sola richiesta in volo. Il tempo resta quello di sistema. Lo stop sgancia la vista web.

## Prove effettuate e collaudo restante

Su macOS 26.7.3 arm64 con SDK 26.5 e clang 21, il test AppKit ha caricato il bundle universale e aperto le viste 960 × 600 e 360 × 240, entrambe con DPR 2. La sessione era bloccata e WebKit indicava pagina nascosta. Canvas ha mostrato il quadrante e l'indicatore digitale è avanzato da 13:15:31 a 13:15:32. Salvataggio, chiusura del pannello, rilettura in una nuova vista con archivio di prova RAM, arresto e sgancio, callback simulata di terminazione WebKit superati. Una prova distinta ha prodotto un singolo frame Three.js del calibro reale in WKWebView senza modificare la visibilità della pagina. Il tempo di 8,71 secondi e il massimo RSS di 149.635.072 byte riguardano il processo di prova con catture e senza i processi ausiliari di WebKit. Non sono misure di consumo continuativo.

Da collaudare in sessione grafica attiva su Apple Silicon e Intel con modulo installato nel vero host di sistema: avvio automatico dopo inattività, opzioni persistenti su disco tra processi, animazione 3D continua, cambio schermo e scala Retina, più monitor, uscita su input, stop e ripresa del computer. Verificare anche la Preview.app, compilata separatamente. La compatibilità di sistema resta da confermare.

## Aggiornamento AppKit dopo la prova nel sistema

La build Horologium-macOS-AppKit usa un WKWebView trasparente, esegue esplicitamente il rendering anche con pagina nascosta e consegna le istantanee a drawRect. Una sola richiesta resta in volo. Oltre 650 ms senza un'immagine recente il modulo torna al quadrante nativo. Per questa build la presentazione macOS è limitata a 6 Hz. L'istantanea è ritagliata sull'area disegnata e conserva la scala Retina. Le preferenze FPS superiori non hanno effetto sull'host Mac. Il costo delle copie è da misurare.

Il test AppKit ha rilevato Three.js anche in stato hidden. In Impostazioni di Sistema il quadrante blu è comparso e la lancetta dei secondi è avanzata. Alle 14:43:48 macOS ha avviato il modulo dopo un minuto e il processo ha ricevuto immagini. Attività JS ancora osservata dopo 38 secondi. Da verificare visivamente il display bloccato e il funzionamento del pannello Opzioni nell'host reale.

## Calibri 6497-1, 9075, 569 e 79261, frequenza e consumo

Build 19, versione 2.6.0. Con il Breguet 569, o con l'alternanza dei calibri, il modulo segue i fotogrammi al secondo scelti nelle opzioni (15, 30 o 60; 15 con Risparmio energetico), perché il bilanciere è in vista. Gli altri quadranti restano a 6 immagini al secondo.

Skeleton, Mechanical e Cinematic cambiano tutta l'immagine: il modulo ne chiede 60 al secondo, 15 con Risparmio energetico, e le copia intere. Misure del 29 dicembre 2026, stesso Mac e stesso schermo di sotto, Omega 8800 nel salvaschermo vero: 60 immagini al secondo in Mechanical e in Cinematic, lette nel registro. Processo grafico di WebKit, con `tools/screensaver/pace.m`: circa 150% di un core in Cinematic, 120% in Mechanical, 93% in Skeleton. Il 569 in Classic è al 34%.

Nel salvaschermo vero WebKit crede la finestra fuori dallo schermo e lavora sul processore: `HIDE=1` con `pace.m` riproduce questa condizione. Due cose fermavano il modulo a 35 immagini al secondo:

- la conversione dei colori nel filo principale: ora i pixel vanno, così come sono, in superfici che la scheda grafica mostra e converte (`surfaceOf:`);
- il ricampionamento di ogni immagine, dovuto a posizioni e misure non intere: ora la pagina disegna pixel per pixel e si sposta di pixel interi (`src/saver/pixels.ts`), e luminosità e attenuazione le applica il livello del Mac.

macOS tiene aperto `legacyScreenSaver` per giorni, con il codice della prima versione incontrata e la pagina nuova. Il modulo se ne accorge dal proprio file e, a salvaschermo spento e con qualcuno al computer, chiude quel processo (`leaveIfOutdated:`); macOS ne apre un altro all'avvio seguente. Le versioni fino alla 2.6.0 pubblicata non lo fanno: per il primo aggiornamento serve uscire dalla sessione e rientrare.

La copia dell'immagine è la parte più costosa. Il modulo copia l'intero orologio 6 volte al secondo e, fra una copia e l'altra, solo il riquadro della gabbia, che la pagina ritaglia in una superficie piccola (`lively` nel registro). Una pagina web mostrata senza copia arriva a 60 aggiornamenti al secondo anche nell'host, ma non appare: provato il 28 dicembre 2026 su macOS 26.7.3.

Misure dello stesso giorno su Mac con Apple Silicon, vista di 1800 × 1169 punti a densità 2, con `tools/screensaver/pace.m`: 59 immagini al secondo su 60 richieste, processo grafico di WebKit al 37% di un core. Copiando sempre tutto erano circa 140% nel programma di prova, e nell'host vero solo 24 immagini al secondo.

macOS tiene in vita, e in movimento, una vista del modulo anche a salvaschermo spento, e crea quella che mostra poco dopo l'avviso di avvio. L'avviso è quindi condiviso fra le viste del processo e, con un solo schermo, resta attiva solo la più recente. La finestra dell'host risulta coperta anche quando macOS la mostra. A salvaschermo spento il modulo scende a un'immagine al secondo se qualcuno usa il computer, a 6 se è fermo; alla fine del salvaschermo libera WebKit. La frequenza raggiunta si legge con `log show --last 5m --predicate 'eventMessage CONTAINS "Horologium pictures"'`.
