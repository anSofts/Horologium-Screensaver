# Stato di validazione delle piattaforme

Verifiche dal 26 al 29 dicembre 2026, fino alla versione 2.6.0. Compilare non significa aver provato.

## Validato

**macOS, Apple Silicon, in un processo di prova AppKit** (`native/mac/test.sh`): caricamento del `.saver`, WebGL con antialiasing 4× e ritaglio Retina 1:1, i tre calibri con i loghi, pannello nativo (annulla, salva, riapri, preferenze in memoria), Spazio e Backspace sul cronografo, arresto e ripiego in caso di uscita di WebKit.

## Da verificare su macOS

- Host reale di Impostazioni di Sistema, avvio per inattività, preferenze su disco.
- Pulsante **Opzioni** nell'host reale (macOS 26.7.3): **difetto aperto**. Si riproduce così: apri Salvaschermo, apri e chiudi Opzioni, premi Fine, riapri Salvaschermo, premi Opzioni. Il pannello non compare e i clic successivi restano senza effetto finché non si chiude Impostazioni di Sistema. Il modulo restituisce la finestra, Impostazioni non la presenta. Non hanno funzionato: riusare la stessa finestra, chiudere il processo ospite dopo ogni apertura, mostrare la finestra fuori dal foglio. **È un difetto di macOS:** il modulo di controllo in `tools/screensaver/options-control`, ridotto al pannello con un solo pulsante, si blocca allo stesso modo (26 dicembre 2026). Rimedio: chiudi Impostazioni di Sistema e riaprila. `tools/screensaver/options-log.sh` conta le aperture non riuscite.
- `Horologium Preview.app` avviata a mano sul nuovo pacchetto: la prova automatica usa la stessa vista ma non l'applicazione.
- Più monitor, sospensione e ripresa, consumo prolungato.
- Mac Intel (la slice x86_64 è solo compilata) e versioni di macOS diverse da quella di sviluppo.
- Firma Developer ID e notarizzazione.

## Windows

Provata il 28 dicembre 2026 la beta 5 della 1.3.0 su Windows 11 a 64 bit; da allora nei sorgenti Windows sono cambiati il numero di versione e, nella 2.6.0 aggiornata, le dipendenze fra le opzioni in `SettingsForm.cs`, ma i pacchetti 2.4.0, 2.5.0 e 2.6.0 non sono ancora stati eseguiti su Windows. Provati: installatore con autorizzazione di amministratore, finestra delle impostazioni, "Salva e prova" a schermo intero, orologio provvisorio e passaggio al modello. Restano da confermare l'avvio dopo l'attesa con accesso richiesto, la presenza in elenco dopo un riavvio, più monitor, Windows 10 e ARM64.

Le versioni fino alla 1.3.0 beta 2 non si avviavano: erano compilate con le librerie di Mono (`MissingMethodException`). `build.mjs` usa ora le definizioni di .NET Framework 4.8.

## Linux

Provato il 29 dicembre 2026, con lo ZIP della 2.6.0, su Parrot Security 7.4 ARM64 in UTM, Plasma su Wayland, WebKitGTK 2.52: schermo intero, rendering software automatico, impostazioni e salvataggio, uscita con tastiera e mouse, finestra figlia X11 sotto XWayland. Restano da provare XScreenSaver vero, x86-64, una scheda video reale e altri desktop.
