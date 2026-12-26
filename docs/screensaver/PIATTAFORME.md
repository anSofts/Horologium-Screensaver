# Stato di validazione delle piattaforme

Verifiche del 26 dicembre 2026 sulla base Horologium 2.1.1, su un Mac Apple Silicon. Compilare non significa aver provato.

## Validato

**macOS, Apple Silicon, in un processo di prova AppKit** (`native/mac/test.sh`): caricamento del `.saver`, WebGL con antialiasing 4× e ritaglio Retina 1:1, i tre calibri con i loghi, pannello nativo (annulla, salva, riapri, preferenze in memoria), Spazio e Backspace sul cronografo, arresto e ripiego in caso di uscita di WebKit.

## Da verificare su macOS

- Host reale di Impostazioni di Sistema, avvio per inattività, preferenze su disco.
- Pulsante **Opzioni** nell'host reale (macOS 26.7.3): **difetto aperto**. Si riproduce così: apri Salvaschermo, apri e chiudi Opzioni, premi Fine, riapri Salvaschermo, premi Opzioni. Il pannello non compare e i clic successivi restano senza effetto finché non si chiude Impostazioni di Sistema. Il modulo restituisce la finestra, Impostazioni non la presenta. Non hanno funzionato: riusare la stessa finestra, chiudere il processo ospite dopo ogni apertura, mostrare la finestra fuori dal foglio. **È un difetto di macOS:** il modulo di controllo in `tools/screensaver/options-control`, ridotto al pannello con un solo pulsante, si blocca allo stesso modo (26 dicembre 2026). Rimedio: chiudi Impostazioni di Sistema e riaprila. `tools/screensaver/options-log.sh` conta le aperture non riuscite.
- `Horologium Preview.app` avviata a mano sul nuovo pacchetto: la prova automatica usa la stessa vista ma non l'applicazione.
- Più monitor, sospensione e ripresa, consumo prolungato.
- Mac Intel (la slice x86_64 è solo compilata) e versioni di macOS diverse da quella di sviluppo.
- Firma Developer ID e notarizzazione.

## Non validato: Windows

Compilato in modo incrociato con Mono, 20 controlli della logica C# superati. Interfaccia Win32, WebView2, installazione, DPI, anteprima e schermo intero mai eseguiti su Windows.

## Non validato: Linux

Archivio prodotto e 5 test portabili del protocollo superati. GTK, WebKitGTK, XScreenSaver, X11 e Wayland mai eseguiti su Linux.
