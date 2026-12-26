# Stato di validazione delle piattaforme

Verifiche del 26 dicembre 2026 sulla base Horologium 2.1.1, su un Mac Apple Silicon. Compilare non significa aver provato.

## Validato

**macOS, Apple Silicon, in un processo di prova AppKit** (`native/mac/test.sh`): caricamento del `.saver`, WebGL con antialiasing 4× e ritaglio Retina 1:1, i tre calibri con i loghi, pannello nativo (annulla, salva, riapri, preferenze in memoria), Spazio e Backspace sul cronografo, arresto e ripiego in caso di uscita di WebKit.

## Da verificare su macOS

- Host reale di Impostazioni di Sistema, avvio per inattività, preferenze su disco.
- Pulsante **Opzioni** nell'host reale: il 26 dicembre, con la build 1, 7 aperture su 36 non hanno mostrato il pannello. Il modulo restituiva la finestra, Impostazioni di Sistema non la presentava. La build 2 riusa la stessa finestra: è una mitigazione, da confermare con `tools/screensaver/options-log.sh`. Se il pannello non compare, chiudi e riapri Impostazioni di Sistema.
- `Horologium Preview.app` avviata a mano sul nuovo pacchetto: la prova automatica usa la stessa vista ma non l'applicazione.
- Più monitor, sospensione e ripresa, consumo prolungato.
- Mac Intel (la slice x86_64 è solo compilata) e versioni di macOS diverse da quella di sviluppo.
- Firma Developer ID e notarizzazione.

## Non validato: Windows

Compilato in modo incrociato con Mono, 20 controlli della logica C# superati. Interfaccia Win32, WebView2, installazione, DPI, anteprima e schermo intero mai eseguiti su Windows.

## Non validato: Linux

Archivio prodotto e 5 test portabili del protocollo superati. GTK, WebKitGTK, XScreenSaver, X11 e Wayland mai eseguiti su Linux.
