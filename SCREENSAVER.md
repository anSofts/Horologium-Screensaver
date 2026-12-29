# Horologium Screensaver

**Versione 2.6.0, la stessa di Horologium, di cui segue la numerazione.** Per leggere l'ora basta avviare Classic Clock: il quadrante del calibro scelto è frontale, su fondo nero. L'ora segue il computer, anche se il suo orologio è regolato male. Per una presentazione breve vedi il [README](README.it.md).

## Scegli il pacchetto

| Sistema | Cosa aprire | Provato su |
| --- | --- | --- |
| [Mac](native/mac/README.md) | Dallo ZIP apri Horologium.saver. Per le opzioni usa Horologium Settings.app. | macOS 26.7.3, Apple Silicon |
| [Windows](native/windows/README.md) | Dallo ZIP avvia Horologium-Setup.exe. Richiede .NET Framework 4.8 e WebView2 Runtime. | Windows 11 a 64 bit |
| [Linux](native/linux/README.md) | Estrai lo ZIP e avvia `./horologium --fullscreen`. Richiede GTK 3 e WebKitGTK 4.1. | Parrot Security 7.4 ARM64, Plasma su Wayland |

I pacchetti non hanno firme commerciali. Windows è senza firma e il Mac ha una firma di sviluppo ad hoc, senza notarizzazione. Se il sistema blocca l'apertura, fermati e attendi un pacchetto con credenziali valide. Non occorre disattivare protezioni, cambiare il blocco schermo o aprire il browser. Le modalità manuali non proteggono la sessione. Le dipendenze di sistema vanno predisposte prima dell'uso offline.

## Personalizzare l'orologio

Apri **Horologium Settings.app** sul Mac, **Impostazioni di Horologium** nel menu Start di Windows (oppure i pulsanti Opzioni e Impostazioni del sistema, quando rispondono) o `./horologium --settings` su Linux. Nell'app Mac di anteprima usa ⌘ e virgola. Premi **Salva** e riavvia l'anteprima. **Ripristina** prepara le impostazioni iniziali, poi confermale con **Salva**. Le preferenze sono locali. 

- **Dimensioni e luce.** Il diametro iniziale è il 75% del lato corto. Puoi scegliere dal 40 all'88% e regolare la luminosità tra 35 e 100%. Lo spazio disponibile per testi e movimento può ridurre il diametro. La luminosità regola l'immagine, senza cambiare il monitor.
- **Lettura.** Se le lancette si confondono, prova alto contrasto, poi ora digitale a 12 o 24 ore. Puoi togliere la data. Il quadrante mostra allora una barretta al suo posto. Lingua automatica, italiano o inglese. Scegli tutti gli schermi o quello principale, nei limiti del sistema.
- **Avanzate.** Classic mantiene il quadrante fermo. Skeleton rende trasparente il quadrante. Mechanical affianca il fondello. In Cinematic è il calibro stesso ad aprirsi, ricomporsi e girare di 360°, un giro al minuto a velocità 1, con l'ora digitale sempre accesa. Velocità e ciclo di apertura agiscono su questa vista. Tutte le modalità valgono per tutti i calibri; quelle diverse da Classic vanno a 60 immagini al secondo. Marchio e nome sono facoltativi. I calibri disponibili sono NH35A, Valjoux 7750, ETA 2824-2, Unitas 6497-1, Miyota 9075, Breguet 569, IWC 79261 e Omega 8800, con alternanza facoltativa. Il 79261 mostra sempre il suo calendario perpetuo, che cambia alle 0:00:01. Il 569 mostra tutto il movimento dal lato quadrante: la gabbia del tourbillon fa un giro al minuto e indica i secondi. Sul 9075 la lancetta delle 24 ore segue la stessa ora del computer. Sul 7750, nel Mac, Spazio avvia e ferma il cronografo e Backspace lo azzera nell'app di anteprima.
- **Consumi.** Parti da qualità automatica e 30 fotogrammi al secondo, scelta che vale per Classic. Se il computer si scalda, scegli Classic e Risparmio energetico, che limita la frequenza a 15 e la densità del quadrante a 1. La qualità alta consente fino a 2 pixel per punto. Lo schermo può spegnersi secondo le regole del sistema.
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
