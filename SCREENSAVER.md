# Horologium Screensaver

**Edizione nativa sperimentale, basata su Horologium 2.3.0.** Per leggere l'ora basta avviare Classic Clock. Il quadrante blu è frontale, su fondo nero. La lancetta corta color oro indica le ore, quella lunga bianca i minuti e quella sottile arancione i secondi. Il riquadro a destra mostra il giorno del mese. L'ora segue il computer, anche se il suo orologio è regolato male.

## Scegli il pacchetto

| Sistema | Cosa aprire | Stato |
| --- | --- | --- |
| [Mac](native/mac/README.md) | Estrai lo ZIP. Per una prova manuale usa Horologium Preview.app. Per il modulo apri Horologium.saver. | Modulo provato in AppKit su Apple Silicon. Integrazione nelle Impostazioni di Sistema da confermare. |
| [Windows](native/windows/README.md) | Horologium-Setup.exe oppure estrai tutto lo ZIP e scegli Installa sul file .scr. | Compilato, da provare su Windows. Richiede .NET Framework e WebView2 Runtime. |
| [Linux](native/linux/README.md) | Estrai l'archivio e avvia `./horologium --fullscreen`. | Archivio con programma Python per GTK e WebKitGTK. Collegamento a XScreenSaver sperimentale su Xorg. |

I pacchetti sono destinati al collaudo locale. Windows è senza firma e il Mac ha una firma di sviluppo ad hoc, senza notarizzazione. Se il sistema blocca l'apertura, fermati e attendi un pacchetto con credenziali valide. Non occorre disattivare protezioni, cambiare il blocco schermo o aprire il browser. Le modalità manuali non proteggono la sessione. Le dipendenze di sistema vanno predisposte prima dell'uso offline.

## Personalizzare l'orologio

Apri **Horologium Settings.app** sul Mac, **Impostazioni di Horologium** nel menu Start di Windows (oppure i pulsanti Opzioni e Impostazioni del sistema, quando rispondono) o `./horologium --settings` su Linux. Nell'app Mac di anteprima usa ⌘ e virgola. Premi **Salva** e riavvia l'anteprima. **Ripristina** prepara le impostazioni iniziali, poi confermale con **Salva**. Le preferenze sono locali. 

- **Dimensioni e luce.** Il diametro iniziale è il 75% del lato corto. Puoi scegliere dal 40 all'88% e regolare la luminosità tra 35 e 100%. Lo spazio disponibile per testi e movimento può ridurre il diametro. La luminosità regola l'immagine, senza cambiare il monitor.
- **Lettura.** Se le lancette si confondono, prova alto contrasto, poi ora digitale a 12 o 24 ore. Puoi togliere la data. Il quadrante mostra allora una barretta al suo posto. Lingua automatica, italiano o inglese. Scegli tutti gli schermi o quello principale, nei limiti del sistema.
- **Avanzate.** Classic mantiene il quadrante fermo. Skeleton lascia intravedere il treno. Mechanical affianca il fondello. Cinematic ruota ed espande solo il movimento secondario. Velocità e ciclo di apertura agiscono su questa vista. Marchio e nome sono facoltativi. I calibri disponibili sono NH35A, Valjoux 7750, ETA 2824-2, Unitas 6497-1, Miyota 9075 e Breguet 569, con alternanza facoltativa. Il 569 mostra tutto il movimento dal lato quadrante: la gabbia del tourbillon fa un giro al minuto e indica i secondi. Sul 9075 la lancetta delle 24 ore segue la stessa ora del computer. Le modalità Skeleton, Mechanical e Cinematic esistono solo per NH35A. Sul 7750, nel Mac, Spazio avvia e ferma il cronografo e Backspace lo azzera nell'app di anteprima.
- **Consumi.** Parti da qualità automatica e 30 fotogrammi al secondo. Se il computer si scalda, scegli Classic e Risparmio energetico, che limita la frequenza a 15 e la densità del quadrante a 1. La qualità alta consente fino a 2 pixel per punto. Lo schermo può spegnersi secondo le regole del sistema.
- **Schermi OLED.** Attiva lo spostamento lento con lieve variazione della scala e, se serve, l'attenuazione dopo cinque minuti. L'attenuazione riduce del 30% la luminosità scelta in 30 secondi. Queste misure possono ridurre il rischio di immagini persistenti. Il rischio rimane.

Se il 3D manca, un quadrante Canvas continua a mostrare l'ora locale. Questo quadrante di emergenza non simula gli ingranaggi. In caso di uscita del processo web l'host può passare a un'indicazione nativa più semplice.

## Collaudo umano

1. Scollega la rete. Apri l'anteprima senza configurarla. Confronta ora, minuto, secondo e data con l'orologio del computer. Verifica che il giorno a destra sia corretto anche dopo le 22:30.
2. Guarda da alcuni metri e prova una finestra piccola, un monitor verticale e un display ad alta densità. Controlla in particolare le 12 e le 6:32. Annota se distingui entrambe le punte. Valuta luminosità e contrasto separatamente.
3. Salva il digitale, riapri le opzioni e prova le altre modalità. Controlla il quadrante durante un ciclo completo. Ripristina e salva. Prova anteprima, attivazione per inattività e uscita con mouse e tastiera. Verifica che rimanga attivo il normale blocco del sistema.
4. Su macchina di prova verifica cambio fuso, mezzanotte, sospensione e ritorno. Controlla sul primo fotogramma utile lo scarto rispetto al sistema. Prova schermi con scale diverse. Lascia attivo almeno una notte registrando memoria di host e processi grafici, CPU, GPU e consumo. Controlla che l'uscita liberi le risorse.

## Per sviluppatori

- [Scelte tecniche e fonti](docs/screensaver/ADR-001.md)
- [Build, runtime e modello temporale](docs/screensaver/RUNTIME.md)
- [Importare aggiornamenti e calibri da Horologium](docs/screensaver/SYNC.md)
- [Piattaforme validate e non](docs/screensaver/PIATTAFORME.md)
- [Matrice, verifiche, prestazioni e limiti](docs/screensaver/VERIFICA.md)
- [GNU AGPL, versione 3](LICENSE), [avviso di copyright](NOTICE) e [attribuzioni](THIRD_PARTY_NOTICES.it.md). Le guide degli host descrivono anche le dipendenze di sistema e l'SDK Microsoft.
