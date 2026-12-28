# Horologium Screensaver per Windows

**Programmi senza firma, compilati da macOS. Provati su Windows 11 a 64 bit.**

## Installazione per l'utente

1. Verifica di avere .NET Framework 4.8 e Microsoft Edge WebView2 Runtime. Su Windows ARM64 usa Windows 11 con .NET Framework 4.8.1. Se manca WebView2 puoi procurarti in anticipo l'installatore Evergreen Standalone per il tuo processore dalla pagina ufficiale https://developer.microsoft.com/microsoft-edge/webview2/ e trasferirlo sul PC offline. Il browser Edge da solo non basta. Rispetta gli eventuali vincoli dell'amministratore.
2. Se hai Horologium-Setup.exe, avvialo e conferma. Con l'autorizzazione di un amministratore copia i file in %ProgramFiles%\Horologium Screensaver e il programma in System32, l'unica cartella che Windows elenca sempre fra i salvaschermi. Senza autorizzazione può installarlo solo per il tuo utente, in %LOCALAPPDATA%\Programs\Horologium. Imposta Horologium come salvaschermo e controlla che la scelta sia stata accettata. Se è già installato lo aggiorna, conservando le preferenze. Avvisa se mancano .NET Framework 4.8 o WebView2 Runtime. I passaggi sono annotati in %TEMP%\Horologium-Setup.log. Si rimuove dalle app installate di Windows. Nessun aggiornamento automatico.

   **Impostazioni.** Usa "Impostazioni di Horologium" nel menu Start: funziona anche se il pulsante Impostazioni di Windows non risponde, e non richiede WebView2. "Salva e prova" avvia subito l'orologio a schermo intero.

   **Se qualcosa non va,** il motivo di ogni chiusura e gli errori sono in %LOCALAPPDATA%\Horologium Screensaver\log.txt. Il file resta sul computer e contiene il percorso del programma.

   In alternativa, estrai la cartella Horologium dal file ZIP in una posizione permanente privata, ad esempio in Documenti. Mantieni insieme tutti i file e le sottocartelle. I file .scr sono programmi eseguibili. Usa solo copie di provenienza verificata e rispetta gli avvisi di sicurezza di Windows.
3. Se hai scelto lo ZIP, fai clic destro su Horologium.scr e scegli **Installa** (se necessario, **Mostra altre opzioni**). Nella finestra di Windows prova **Anteprima**, poi **Impostazioni** e infine **Applica**. Su alcuni computer il comando Installa manca, oppure risponde "nessuna applicazione associata": in quel caso usa Horologium-Setup.exe, che non ne ha bisogno. Se Windows o l'azienda non consentono l'installazione, interrompi la procedura. Questo ZIP si affida al comando di installazione della shell. Non contiene un MSI.
4. Muovi il puntatore, fai clic o premi un tasto per uscire. In assenza di WebView2 o dei file locali resta un'indicazione digitale di emergenza, senza configurazione. Il blocco della sessione rimane a Windows.
5. Per rimuoverlo seleziona un altro salvaschermo, applica e chiudi la finestra. Elimina la cartella estratta. Se desideri rimuovere anche le preferenze e il profilo WebView2 dedicato, elimina la cartella %LOCALAPPDATA%\Horologium Screensaver a programma chiuso.

## Compilazione locale

Dal clone, eseguire npm ci, npm run build:saver e node native/windows/build.mjs. Su Windows usare Developer Command Prompt con Visual Studio Build Tools, C# Roslyn, .NET Framework 4.8 Developer Pack, PowerShell e curl. Su macOS servono Mono con csc Roslyn, curl, unzip e zip. La compilazione usa sempre le definizioni di .NET Framework 4.8 (su Mac quelle in `4.8-api` di Mono, oppure la cartella indicata in NETFX_API): con le librerie di Mono il programma si compila ma su Windows si interrompe all'avvio con MissingMethodException, come nelle versioni 1.1.0 e 1.3.0 beta 1 e 2. La prima compilazione scarica Microsoft.Web.WebView2 1.0.4443.33 da NuGet e controlla SHA-256. Per compilare offline predisporre il pacchetto .nupkg come native/windows/.build/webview.zip e la cache npm. Usare una directory di build pulita. I risultati sono Horologium-Windows.zip e Horologium-Setup.exe in native/windows/.build/. Per una distribuzione pubblica prevedere firma Authenticode con certificato valido e collaudo prima del confezionamento. Nessuna firma è applicata qui.

## Decisioni tecniche

WinForms/.NET Framework espone finestre HWND e usa i componenti di sistema. Lo .scr implementa il protocollo di Windows direttamente senza ScrnSave.lib. Senza parametri e con /c apre le preferenze in una finestra indipendente da quella di Windows, che altrimenti la terrebbe bloccata, con /p HWND crea una finestra WS_CHILD e con /s apre una finestra per schermo. L'opzione solo principale lascia gli altri neri. PerMonitorV2 è richiesto dalla configurazione. WebView2 usa l'accelerazione decisa dal sistema, il modulo non forza la GPU. Si paga il costo di processi multipli e di una vista per monitor attivo. I tre loader nativi accompagnano l'assembly AnyCPU. L'SDK è ridistribuito con i suoi termini BSD a tre clausole (WebView2-LICENSE.txt, WebView2-NOTICE.txt). Il Runtime Evergreen resta un prerequisito Microsoft con condizioni proprie, incluso il proprio ciclo di aggiornamento di sistema.

Il documento locale è l'unica navigazione ammessa. Il filtro blocca richieste estranee e il bridge accetta preferenze JSON limitate alla finestra di configurazione e alla sorgente attesa. I dati persistono in settings.json nel profilo dedicato. Nessun hook globale. Non modificare la cartella dell'applicazione o consentirne la scrittura ad altri utenti. L'applicazione non controlla il traffico autonomo del sistema operativo o del Runtime.

## Verifiche

Compilazione incrociata e 47 verifiche della logica C#, comprese estrazione, aggiornamento e ripristino dell'installatore, con Mono su macOS. Test di /s, /p, /c, HWND non validi, preferenze mancanti o danneggiate, dimensione e tipo del JSON, aggiornamento atomico e codifica del messaggio. Mono carica i riferimenti gestiti per riflessione. La verifica IL rigorosa di pedump si ferma sui metadati RtSpecialName della libreria ufficiale WebView2.Core. Su Windows 11 a 64 bit sono stati provati installazione, impostazioni, schermo intero dal pulsante "Salva e prova" e passaggio dall'orologio provvisorio al modello, in circa 5 secondi. Windows 10 e ARM64 non sono stati provati; l'avvio dopo l'attesa e la presenza in elenco dopo un riavvio non sono ancora stati confermati.

Collaudo richiesto su Windows con account standard, in assenza di rete.

- Verificare che **Installa** selezioni Horologium e che l'anteprima piccola segua il riquadro di Windows senza finestre aggiuntive, anche alternando più salvaschermi. Controllare che il processo termini alla chiusura dell'anteprima.
- Salvare le preferenze, riaprire, verificare lingua, dimensione e indicazione digitale. Annullare con la X e controllare che le scelte precedenti restino invariate.
- Provare l'anteprima grande e l'avvio per inattività con monitor a DPI diversi, orientamento verticale e monitor a sinistra del principale. Provare clic, tasto, rotellina, movimento e ritorno al blocco standard. Confermare che nessun processo host resti attivo dopo l'uscita.
- Confrontare l'ora di sistema e l'orologio al cambio di giorno e dopo sospensione. Misurare risorse di host e processi WebView2 insieme. Su una copia di prova senza index.html verificare il ripiego digitale.

Riferimenti Microsoft
- https://learn.microsoft.com/windows/win32/lwef/screen-saver-library
- https://learn.microsoft.com/previous-versions/troubleshoot/windows/win32/screen-saver-command-line
- https://learn.microsoft.com/microsoft-edge/webview2/concepts/distribution
- https://learn.microsoft.com/microsoft-edge/webview2/concepts/security
- https://learn.microsoft.com/microsoft-edge/webview2/concepts/working-with-local-content
- https://learn.microsoft.com/dotnet/framework/winforms/high-dpi-support
