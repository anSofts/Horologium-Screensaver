# Horologium Screensaver per Linux

L'archivio contiene un eseguibile Python con la pagina web incorporata. Le finestre e la vista web utilizzano le librerie native GTK e WebKitGTK della distribuzione. L'applicazione a schermo intero non blocca la sessione. Conserva il blocco automatico del tuo ambiente desktop.

## Avvio

1. Attraverso il gestore software della distribuzione verifica la presenza di Python 3.9 o più recente in `/usr/bin/python3`, PyGObject, GTK 3.24 e WebKitGTK API 4.1 con i relativi file di introspezione. Su Debian e Ubuntu cerca `python3-gi`, `gir1.2-gtk-3.0`, `gir1.2-webkit2-4.1`. I pacchetti di sistema vanno installati una volta, anche da un supporto offline. Non serve Node per l'esecuzione.
2. Estrai `Horologium-Screensaver-2.6.0-Linux.zip` in una cartella personale. Apri un terminale nella sottocartella estratta `Horologium-Linux`. Se il programma non risulta eseguibile digita `chmod +x horologium`.
3. Digita `./horologium --fullscreen`. Premi Esc, muovi il mouse o fai clic per uscire. Nessun programma di blocco viene installato.
4. Per cambiare aspetto digita `./horologium --settings`, scegli le opzioni e premi **Salva**. Le modifiche valgono dal prossimo avvio. Chiudi la finestra senza salvare per annullare.

L'applicazione non parte da sola dopo un periodo di inattività: Plasma e GNOME su Wayland non offrono questa possibilità ai salvaschermi. Puoi assegnarla a una scorciatoia da tastiera.

**Se la scheda video non ha WebGL 2** (accade in molte macchine virtuali) il programma riparte da solo con il disegno affidato al processore, a 15 immagini al secondo. Nella macchina di prova il Breguet 569 ha usato fra due e tre core su otto: se è troppo, avvia con `HOROLOGIUM_SOFTWARE=0` e resterà un orologio semplice.

La configurazione si trova in `$XDG_CONFIG_HOME/horologium/settings.json` (normalmente `~/.config/horologium/settings.json`). L'applicazione legge solo questa preferenza, usa un contesto WebKit effimero e salva il JSON in modo atomico con permessi privati. Il pannello offre il ripristino delle impostazioni iniziali. Per disinstallare togli l'eventuale voce XScreenSaver, quindi elimina la cartella estratta e, se vuoi, le preferenze.

## Integrazione facoltativa con XScreenSaver su X11

Se utilizzi già XScreenSaver su Xorg, chiudi il pannello delle sue impostazioni e fai una copia di `~/.xscreensaver`. Nella lista `programs` inserisci una riga prima dell'ultima, adattando il percorso assoluto al tuo eseguibile e conservando i caratteri di continuazione finali.

```text
        "Horologium" /home/utente/Horologium-Linux/horologium -root        \n\
```

Riapri `xscreensaver-settings`, seleziona **Horologium** e verifica l'anteprima. Se l'anteprima non funziona, ripristina la copia. Lascia inalterate le impostazioni del blocco. Non attivare un secondo gestore di blocco in parallelo.

L'opzione `-root` richiede l'identificativo X11 fornito dal gestore tramite `XSCREENSAVER_WINDOW`. È disponibile anche `-window-id ID` per l'anteprima. Il processo crea una finestra GTK figlia nella finestra assegnata e ne segue le dimensioni. Non disegna sul desktop reale. Il gestore conserva il controllo su input, autenticazione, terminazione e scelta dei monitor.

## Matrice e limiti

| Sessione | Modalità prevista | Verifica |
|---|---|---|
| X11 con XScreenSaver che fornisce XID | Finestra figlia, una istanza per XID | Finestra figlia provata in una finestra X11 (XWayland); da collaudare con XScreenSaver vero |
| GNOME o Plasma su X11 | Applicazione fullscreen autonoma | Da collaudare |
| Plasma su Wayland | Applicazione fullscreen autonoma GTK Wayland | Provata su Parrot Security 7.4 ARM64 in UTM, 28 dicembre 2026 |
| GNOME e altri compositori Wayland | Fullscreen se consentito dal compositore | Da collaudare |
| XWayland in sessione Wayland | Integrazione XScreenSaver esclusa | Nessuna promessa di blocco |

L'eseguibile è interpretato, utilizzabile in linea di principio sia su x86-64 sia su ARM64 con librerie native corrispondenti. È stata provata solo su ARM64, in una macchina virtuale: avvio, impostazioni e salvataggio, uscita con tastiera e mouse. In modalità autonoma si richiede una finestra per monitor selezionato. Il compositore può scegliere il posizionamento e il primo monitor viene usato se manca un primario. Collegare o scollegare un monitor chiude la modalità autonoma. Il supporto GPU dipende da driver, WebKit e compositore. Il fallback della pagina gestisce l'assenza di WebGL. In caso di uscita del processo web il wrapper prova a mostrare l'ora digitale con GTK.

## Build, test e collaudo

Dalla radice del clone, con Node e le dipendenze disponibili.

```sh
npm ci
npm run build:saver
cd native/linux
python3 -B test_host.py
python3 build.py
./dist/horologium --check
```

L'archivio viene scritto in `native/linux/dist/Horologium-Linux.tar.gz`. Il controllo `--check` verifica la presenza dello script incorporato e non apre il display. I test portabili coprono selezione della modalità, validazione XID, preferenze, bootstrap e riproducibilità del pacchetto con pagina di prova. Cinque test superati su macOS con Python 3.9.6. Il controllo della pagina reale ha avuto esito positivo e due build consecutive a parità di input hanno prodotto archivi identici.

Su una macchina Linux di prova, da utente normale con Xvfb, xauth, xwininfo e le dipendenze indicate, esegui da `native/linux`.

```sh
XDG_SESSION_TYPE=x11 GDK_BACKEND=x11 GDK_SCALE=1 xvfb-run -a /usr/bin/python3 smoke_x11.py
```

Questo test automatico cerca una finestra figlia, pixel contrastanti a due dimensioni e una chiusura pulita. Non dimostra la correttezza dell'ora né l'integrazione con il gestore reale. Su Xorg controlla anche l'anteprima e l'attivazione con XScreenSaver. Su ciascun desktop prova l'avvio offline, il salvataggio, il ritorno dalla sospensione, l'uscita e la configurazione dei monitor. Verifica che il blocco preesistente continui ad attivarsi. Su questo Mac non erano attivi ambienti Linux locali. Non sono stati eseguiti Xvfb, prove grafiche Linux o misure di consumo Linux.

## Motivazione e fonti

Il [manuale XScreenSaver distribuito da Debian](https://manpages.debian.org/unstable/xscreensaver/xscreensaver.1.en.html) documenta la finestra assegnata e i limiti di XWayland. [GDK X11](https://docs.gtk.org/gdk3-x11/ctor.X11Window.foreign_new_for_display.html) consente di riferirsi all'XID esterno e [GDK reparent](https://docs.gtk.org/gdk3/method.Window.reparent.html) di collocarvi la finestra prima di mostrarla. [GtkPlug](https://docs.gtk.org/gtk3/class.Plug.html) presuppone invece un interlocutore XEmbed. Su [Wayland](https://wayland.freedesktop.org/docs/book/Protocol.html) le superfici di altri client non sono direttamente accessibili. Restano responsabili del blocco [GNOME](https://help.gnome.org/gnome-help/privacy-screen-lock.html) e [Plasma](https://docs.kde.org/stable_kf6/en/plasma-workspace/kcontrol/screenlocker/index.html). L'host richiede il [fullscreen GTK](https://docs.gtk.org/gtk3/method.Window.fullscreen_on_monitor.html).

[WebKitGTK](https://webkitgtk.org/reference/webkit2gtk/2.39.90/method.WebView.load_html.html) carica l'HTML in memoria e offre [WebGL](https://webkitgtk.org/reference/webkit2gtk/2.39.7/method.Settings.set_enable_webgl.html) e [messaggi JavaScript](https://webkitgtk.org/reference/webkit2gtk/2.41.90/method.UserContentManager.register_script_message_handler.html). Il ponte di salvataggio è presente solo nelle preferenze. La policy di navigazione accetta la pagina locale about:blank. La CSP incorporata nel runtime limita le risorse. Nessun server locale. La scelta evita la distribuzione manuale di [Qt WebEngine e relativi processi e risorse](https://doc.qt.io/qt-6/qtwebengine-deploying.html). Il costo di Python e dei processi WebKit resta da misurare.

Il codice originale segue la GNU AGPL, versione 3. Vedi LICENSE, NOTICE e THIRD_PARTY_NOTICES.md per le dipendenze incorporate. Python, PyGObject, GTK e WebKitGTK restano dipendenze del sistema e non sono ridistribuiti nell'archivio.

Per le librerie esterne consulta le condizioni ufficiali di [Python](https://docs.python.org/3/license.html) (PSF e componenti con licenze proprie), [PyGObject](https://pygobject.gnome.org/) (LGPL 2.1 o successiva), [GTK](https://www.gtk.org/) (LGPL) e [WebKit](https://webkit.org/licensing-webkit/) (parti LGPL e BSD). Le versioni effettivamente installate dipendono dalla distribuzione.
