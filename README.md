# Horologium Screensaver

**English** | [Italiano](README.it.md)

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](LICENSE)

A native screen saver for **macOS, Windows and Linux** that turns your display into a mechanical watch. Eight calibres are drawn in 3D and show the time of your computer. The hands are driven by a simulated gear train, not by an animation.

**[Download the latest version](https://github.com/anSofts/Horologium-Screensaver/releases/latest)**

![The eight calibres as the screen saver shows them](docs/screensaver/images/calibres.jpg)

## Calibres

| Calibre | Movement | What you see |
| --- | --- | --- |
| **NH35A** | Automatic with date | Petrol sunburst diver dial, luminous markers |
| **Valjoux 7750** | Automatic chronograph | Three counters, day and date |
| **ETA 2824-2** | Automatic with date | Silver sunburst dial, blue hands, centre seconds |
| **Unitas 6497-1** | Hand-wound | Mother-of-pearl dial, small seconds |
| **Miyota 9075** | Automatic GMT | Second scale of 24 hours with its own hand, date |
| **Breguet 569** | Hand-wound tourbillon with fusee and chain | The open movement: the cage turns once a minute |
| **IWC 79261** | Automatic chronograph with perpetual calendar | Day, date, month, year in four figures and moon; the calendar changes at 0:00:01 |
| **Omega 8800** | Automatic with Co-Axial escapement | Black ceramic diver dial with waves, skeleton hands, date at 6 |

Choose one, or let them take turns.

## Modes

Every calibre has all four.

| Mode | What you see |
| --- | --- |
| **Classic** | The dial, still |
| **Skeleton** | A see-through dial with the work under it |
| **Mechanical** | The dial, and the back of the movement beside it |
| **Cinematic** | The calibre itself slowly comes apart, goes back together and turns through 360° while its hands keep the time. The digital time is always on |

Skeleton, Mechanical and Cinematic run at 60 pictures a second, or 15 with Energy saver. They use more power than Classic.

## Install

| System | Package | How to start |
| --- | --- | --- |
| **macOS** 12 or later | `…-macOS.zip` | Open **Horologium.saver**, then choose Horologium in System Settings |
| **Windows** 10 or 11 | `…-Windows.zip` | Extract and run **Horologium-Setup.exe** |
| **Linux** | `…-Linux.zip` | Extract, then `./horologium --fullscreen` |

- **Windows** needs .NET Framework 4.8 and the Microsoft Edge WebView2 Runtime. The installer tells you if one is missing.
- **Linux** needs Python 3.9, GTK 3 and WebKitGTK 4.1. On Wayland desktops the clock does not start by itself when the computer is idle: start it by hand or with a keyboard shortcut. On X11 it can be added to XScreenSaver.
- The programs have no commercial signature, so macOS and Windows may warn you or block them. Follow the rules of your computer.

## Options

Open **Horologium Settings.app** on macOS, **Horologium settings** in the Start menu on Windows, or run `./horologium --settings` on Linux.

- **Look:** calibre, or all of them in turn; diameter; brightness; date (always shown on the 79261); calibre name.
- **Reading:** digital time in 12 or 24 hours, high contrast.
- **Displays:** all of them or only the primary one, slow drift and dimming after five minutes for OLED screens.
- **Graphics:** quality, with an energy saver, and 15, 30 or 60 frames a second.
- **NH35A only:** a see-through dial, the caseback next to the dial, or an exploded movement.

Interface in English and Italian. Everything runs on your computer: the clock downloads nothing and sends nothing.

## Technologies

One page draws the watch; a small native program for each system shows it.

| Part | Built with |
| --- | --- |
| Watch | TypeScript, Three.js, WebGL 2; bundled by Vite into a single HTML file |
| macOS | Objective-C, ScreenSaver framework, AppKit, WKWebView; universal for Apple silicon and Intel |
| Windows | C#, .NET Framework 4.8, Windows Forms, WebView2 |
| Linux | Python, GTK 3, WebKitGTK; software rendering where the graphics card has no WebGL 2 |
| Tests | Vitest for the clocks, native checks for each host |

A simple clock appears while the model loads, and stays if 3D is not available.

## Tested on

- macOS 26.7.3, Apple silicon: version 2.6.0
- Parrot Security 7.4, ARM64, Plasma on Wayland, in a virtual machine: version 2.6.0
- Windows 11, 64 bit: the last beta before 2.3.0, which ran for several hours. The package of 2.6.0 has not been run on Windows yet

Not tried yet: Intel Macs, Windows 10, Windows on ARM, other Linux systems. On Windows, starting by itself after the idle time is still to be confirmed. [Details, in Italian](docs/screensaver/PIATTAFORME.md).

## Build

With Node 20.19 or 22.12 and later:

```sh
npm ci
npm run build:saver
npm test
```

Then build the program for your system: [macOS](native/mac/README.md), [Windows](native/windows/README.md), [Linux](native/linux/README.md). `tools/screensaver/package.sh` makes the three packages on a Mac.

Notes in Italian: [user guide](SCREENSAVER.md), [design choices](docs/screensaver/ADR-001.md), [how it runs](docs/screensaver/RUNTIME.md), [updating the calibres](docs/screensaver/SYNC.md), [checks](docs/screensaver/VERIFICA.md).

## Related project

The movements come from **[Horologium](https://github.com/anSofts/horologium)**, a simulator in which they can be taken apart and studied: [try it in the browser](https://ansofts.it/horologium).

## License

Copyright (C) 2026 Anthony Alessio Tralongo. [GNU Affero General Public License, version 3](LICENSE). Third-party components keep their own licenses: see the [notices](THIRD_PARTY_NOTICES.md).

This is an independent project, not affiliated with Omega, ETA, Unitas, Valjoux, Breguet, the Swatch Group, IWC, Richemont, Miyota, Citizen, TMI, Seiko or any other manufacturer. Product names are used only to identify the movements. Dials and hands are original designs, except those of the 8800, which depict the watch that was studied, with the Horologium logo.
