# Rapporto di verifica e prestazioni

> Rapporto storico della prima edizione, basata sulla v1.0.0 con il solo NH35A. Per lo stato attuale vedi [PIATTAFORME.md](PIATTAFORME.md).

Prove locali del 26 dicembre 2026 su Mac arm64 con macOS 26.7.3. Nessuna installazione di sistema o modifica delle regole della sessione. Le prove degli host, del motore e del browser misurano livelli diversi.

## Compatibilità

| Ambiente | Evidenza | Da verificare |
| --- | --- | --- |
| macOS 26.7.3 Apple Silicon | Modulo .saver compilato e caricato da AppKit. ScreenSaverView, scheda, anteprima, rilascio, Canvas e singolo frame Three.js in WKWebView. | Host Apple con sandbox, installazione, inattività, persistenza su disco, animazione continua, più monitor e app autonoma. |
| macOS Intel | Slice x86_64 compilata e firma ad hoc verificata. | Nessuna esecuzione Intel. Altre versioni macOS non provate. |
| Windows 10/11 | .scr AnyCPU e setup compilati su Mac con Mono, loader x64, ARM64 e x86 inclusi. | Win32, WebView2, shell, DPI, installazione, input, anteprima e fullscreen su Windows reale. |
| Linux Xorg con XScreenSaver | Eseguibile Python impacchettato. Verifiche portabili del protocollo e delle preferenze. | Esecuzione GTK, embedding XID, resize, rilascio e gestore effettivo su x86-64 e ARM64. |
| GNOME o Plasma su X11 | Fullscreen standalone predisposto. Integrazione solo tramite XScreenSaver ove già disponibile. | Prova grafica assente. Nessun plugin per il blocco del desktop. |
| GNOME o Plasma su Wayland | Predisposto solo fullscreen standalone. | Compositore, monitor e input non provati. Nessuna integrazione di blocco o XWayland dichiarata. |

Non è stata convalidata l'attivazione automatica end-to-end di alcun gestore screensaver. Nessun target consegnato come solo sorgente, ma il programma Linux è interpretato e richiede le librerie della distribuzione. La versione per cronografo resta futura.

## Risultati ripetibili

- TypeScript strict, build del laboratorio e HTML autonomo superati. 68 test Vitest su nove file, inclusi i 61 della v1 e sette aggiunti. I test confrontano l'angolo di ogni albero con l'ora locale, convertendo lo scarto in secondi circolari sul relativo periodo. Nessun cambio all'orologio del Mac.
- Dieci minuti simulati per frequenza, con frame omessi periodicamente e passaggio di mezzanotte. Scarto massimo assoluto sui campioni di 0,136682 s a 15 FPS, 0,136682 s a 30 FPS e 0,153348 s a 60 FPS, arrotondato per eccesso. Sono scarti del modello al momento del campionamento. Non comprendono latenza della scansione del monitor o stalli del sistema.
- 100 ore simulate in passi di 1,8 s senza fermarsi, massimo 0,136348 s. Anno da 365 giorni a passi di 97 s per provare le risincronizzazioni, massimo 0,048796 s. Ulteriori casi su febbraio bisestile e comune, aprile, Capodanno, regressione dell'ora, riserva a zero, cambi di fuso, transizioni di marzo e ottobre a Roma e lunga sospensione simulata.
- Chrome headless offline con WebGL2 e file locale. Acquisite quattro modalità, contrasto, sovrapposizione, fallback e preferenze. Nessuna richiesta esterna osservata nelle pagine di prova. Perdita del contesto indotta con WEBGL_lose_context, passaggio Canvas e ritorno Three.js verificati. Inizializzazione WebGL negata separatamente con esito Canvas. Evento pagehide, selezione Skeleton, salvataggio e ricarica delle preferenze riusciti. Fusi cambiati a caldo tramite emulazione Chrome per Kathmandu, New York e Kiritimati, zero secondi di differenza sull'indicatore intero dopo 600 ms in ciascuna prova.
- Windows, 20 controlli C# superati su Mono. La verifica IL rigorosa della DLL ufficiale WebView2.Core resta inconclusiva per un errore di metadati in pedump. Linux, cinque test Python superati su Mac e controllo del contenuto con --check. Verificati ZIP e corrispondenza byte per byte dell'HTML da 805588 byte in entrambi i bundle Mac, nello ZIP Windows e nell'eseguibile Linux. Lo ZIP Windows è incluso integralmente nel setup.
- Modulo macOS universale e applicazione separata compilati con firma ad hoc. Test finale del modulo in finestra 960 × 600 e anteprima 360 × 240, DPR 2. Preferenze conservate in memoria tra istanze, arresto, rimozione vista e segnalazione simulata di uscita WebKit superati. A sessione bloccata WKWebView riportava hidden. Il richiamo dal modulo ha aggiornato l'ora da 13:17:06 a 13:17:08. Un test indipendente del renderer nello stesso WebKit ha prodotto un fotogramma WebGL. La scheda è stata testata separatamente dal processo delle Impostazioni di Sistema.

## Leggibilità

Esame delle schermate locali da 640 × 480 a 1440 × 900, anche in verticale, quadrate e al 50% della luminosità con alto contrasto. Classic a 1440 × 900 produce un disco di 675 pixel. La sfera corta è stata allargata preservando il mozzo, il movimento ausiliario è stato distanziato dalle cifre. A mezzogiorno restano visibili bordi della sfera corta ai lati della lunga. In configurazione molto attenuata sono sottili. Per la lettura a distanza conviene provare il contrasto a luminosità piena.

Il test angles campiona 60 screenshot del modello a 640 × 480. Il minuto e il secondo percorrono le 60 posizioni insieme e l'ora varia ogni cinque campioni. Escluso il centro, il minimo per immagine è stato 199 pixel dorati, 341 bianchi nella regione interna e 317 arancioni. La misura verifica la presenza dei tre colori. Non equivale a riconoscimento umano dell'ora, né copre tutte le combinazioni continue. Una lancetta può coprire parzialmente la data. Il [collaudo umano](../../SCREENSAVER.md) rimane necessario.

## Risorse

Profilo locale su una build intermedia dello stesso ramo prima del ritocco del mozzo e delle ultime correzioni alla pagina nascosta. Chrome headless offline, Classic 1920 × 1080 con indicatore digitale, 30 FPS impostati. Nel campione da 0,85 a 181,70 s il renderer ha mantenuto Three.js. Nessuno scarto intero del digitale nei 181 campioni. 30404 chiamate drawArrays/drawElements nell'intervallo, circa 168 al secondo. TaskDuration di circa 3,735 s su 180,84 s, circa 2,1% del tempo del thread misurato. Il valore esclude uso GPU e altri processi. Heap JS campionato fra 6,27 e 15,62 MB decimali, finale 6,91 MB. I nodi conteggiati senza raccolta forzata sono saliti da 40 a 178. Nella verifica distinta della build finale, cinque campioni dopo raccolta esplicita, separati da ricariche, hanno mostrato ogni volta un documento, 43 nodi e 38 listener, heap da 5,95 a 5,44 MB. Questi dati non escludono perdite a lungo termine.

Ultimo test AppKit con acquisizioni incluse, 8,53 s reali, 0,36 s utente, 0,13 s sistema, picco RSS 151846912 byte per il processo di prova. Esclusi processi WebKit ausiliari. Le misure precedenti nella guida Mac si riferiscono alla prima esecuzione. Nessuna misura in watt, di occupazione GPU o di consumo complessivo dei tre host. Una prova fisica di durata notturna, un vero ciclo stop/riattivazione e una prova multimonitor rimangono aperti.
