# Horologium Screensaver

[English](README.md) | **Italiano**

[![Licenza: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](LICENSE)

Un salvaschermo nativo per **macOS, Windows e Linux** che trasforma lo schermo in un orologio meccanico. Otto calibri disegnati in 3D mostrano l'ora del tuo computer. A muovere le lancette è un treno di ingranaggi simulato, non un'animazione.

**[Scarica l'ultima versione](https://github.com/anSofts/Horologium-Screensaver/releases/latest)**

![Gli otto calibri come li mostra il salvaschermo](docs/screensaver/images/calibres.jpg)

## Calibri

| Calibro | Movimento | Che cosa vedi |
| --- | --- | --- |
| **NH35A** | Automatico con data | Quadrante diver soleil petrolio, indici luminescenti |
| **Valjoux 7750** | Cronografo automatico | Tre contatori, giorno e data |
| **ETA 2824-2** | Automatico con data | Quadrante soleil argento, lancette blu, secondi al centro |
| **Unitas 6497-1** | Carica manuale | Quadrante in madreperla, piccoli secondi |
| **Miyota 9075** | GMT automatico | Seconda scala di 24 ore con la sua lancetta, data |
| **Breguet 569** | Tourbillon a carica manuale con conoide e catena | Il movimento a vista: la gabbia fa un giro al minuto |
| **IWC 79261** | Cronografo automatico con calendario perpetuo | Giorno, data, mese, anno a quattro cifre e luna; il calendario cambia alle 0:00:01 |
| **Omega 8800** | Automatico con scappamento Co-Axial | Quadrante diver in ceramica nera con onde, lancette scheletrate, data a ore 6 |

Scegline uno, oppure falli alternare.

## Modalità

Ogni calibro le ha tutte e quattro.

| Modalità | Cosa si vede |
| --- | --- |
| **Classic** | Il quadrante, fermo |
| **Skeleton** | Un quadrante trasparente con i meccanismi che ha sotto |
| **Mechanical** | Il quadrante e, accanto, il fondello del movimento |
| **Cinematic** | Il calibro stesso si smonta lentamente, si ricompone e gira di 360° mentre le sue lancette segnano l'ora. L'ora digitale è sempre accesa |

Skeleton, Mechanical e Cinematic vanno a 60 immagini al secondo, o 15 con Risparmio energetico. Consumano più di Classic.

## Installazione

| Sistema | Pacchetto | Come si avvia |
| --- | --- | --- |
| **macOS** 12 o successivo | `…-macOS.zip` | Apri **Horologium.saver**, poi scegli Horologium nelle Impostazioni di Sistema |
| **Windows** 10 o 11 | `…-Windows.zip` | Estrai e avvia **Horologium-Setup.exe** |
| **Linux** | `…-Linux.zip` | Estrai, poi `./horologium --fullscreen` |

- **Windows** richiede .NET Framework 4.8 e Microsoft Edge WebView2 Runtime. L'installatore ti avvisa se ne manca uno.
- **Linux** richiede Python 3.9, GTK 3 e WebKitGTK 4.1. Nei desktop Wayland l'orologio non parte da solo quando il computer è inattivo: avvialo a mano o con una scorciatoia da tastiera. Su X11 si può aggiungere a XScreenSaver.
- I programmi non hanno una firma commerciale, quindi macOS e Windows possono avvisarti o bloccarli. Rispetta le regole del tuo computer.

## Opzioni

Apri **Horologium Settings.app** su macOS, **Impostazioni di Horologium** nel menu Start di Windows, oppure esegui `./horologium --settings` su Linux.

- **Aspetto:** un calibro, o tutti a rotazione; diametro; luminosità; data (sempre visibile sul 79261); nome del calibro.
- **Lettura:** ora digitale a 12 o 24 ore, alto contrasto.
- **Schermi:** tutti o solo il principale, spostamento lento e attenuazione dopo cinque minuti per gli OLED.
- **Grafica:** qualità, con risparmio energetico, e 15, 30 o 60 fotogrammi al secondo.
- **Solo NH35A:** quadrante in trasparenza, fondello accanto al quadrante, oppure movimento esploso.

Interfaccia in italiano e inglese. Tutto funziona sul tuo computer: l'orologio non scarica e non invia nulla.

## Tecnologie

Una pagina disegna l'orologio; un piccolo programma nativo per ogni sistema la mostra.

| Parte | Realizzata con |
| --- | --- |
| Orologio | TypeScript, Three.js, WebGL 2; Vite riunisce tutto in un solo file HTML |
| macOS | Objective-C, framework ScreenSaver, AppKit, WKWebView; universale per Apple silicon e Intel |
| Windows | C#, .NET Framework 4.8, Windows Forms, WebView2 |
| Linux | Python, GTK 3, WebKitGTK; disegno affidato al processore se la scheda video non ha WebGL 2 |
| Test | Vitest per gli orologi, controlli nativi per ogni programma |

Durante il caricamento compare un orologio semplice, che resta se il 3D non è disponibile.

## Provato su

- macOS 26.7.3, Apple silicon: versione 2.6.0
- Parrot Security 7.4, ARM64, Plasma su Wayland, in una macchina virtuale: versione 2.6.0
- Windows 11, 64 bit: ultima beta prima della 2.3.0, rimasta in funzione per diverse ore. Il pacchetto della 2.6.0 non è ancora stato eseguito su Windows

Non ancora provato: Mac Intel, Windows 10, Windows su ARM, altri sistemi Linux. Su Windows resta da confermare l'avvio automatico dopo il tempo di inattività. [Dettagli](docs/screensaver/PIATTAFORME.md).

## Compilazione

Con Node 20.19 oppure 22.12 e successivi:

```sh
npm ci
npm run build:saver
npm test
```

Poi compila il programma per il tuo sistema: [macOS](native/mac/README.md), [Windows](native/windows/README.md), [Linux](native/linux/README.md). `tools/screensaver/package.sh` prepara i tre pacchetti su un Mac.

Per approfondire: [guida d'uso](SCREENSAVER.md), [scelte tecniche](docs/screensaver/ADR-001.md), [funzionamento](docs/screensaver/RUNTIME.md), [aggiornare i calibri](docs/screensaver/SYNC.md), [verifiche](docs/screensaver/VERIFICA.md).

## Progetto collegato

I movimenti vengono da **[Horologium](https://github.com/anSofts/horologium)**, un simulatore in cui si possono smontare e studiare: [provalo nel browser](https://ansofts.it/horologium).

## Licenza

Copyright (C) 2026 Anthony Alessio Tralongo. [GNU Affero General Public License, versione 3](LICENSE). I componenti di terze parti mantengono le proprie licenze: vedi le [attribuzioni](THIRD_PARTY_NOTICES.it.md).

Progetto indipendente, non affiliato a Omega, ETA, Unitas, Valjoux, Breguet, Swatch Group, IWC, Richemont, Miyota, Citizen, TMI, Seiko o altri produttori. I nomi dei prodotti servono solo a identificare i movimenti. Quadranti e lancette sono disegni originali, tranne quelli dell'8800, che raffigurano l'orologio studiato, con il logo Horologium.
