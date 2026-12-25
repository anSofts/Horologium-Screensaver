# Horologium

**Interactive Watchmaking Laboratory**

[![CI](https://github.com/anSofts/horologium/actions/workflows/ci.yml/badge.svg)](https://github.com/anSofts/horologium/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

An interactive, browser-based 3D mechanical watch simulator built with Three.js, designed to teach the principles of mechanical horology through detailed geometry, real-time kinematics and interactive visualization.

**[Open the live demo](https://ansofts.it/horologium)**. No account or installation is needed.

![Complete movement seen from the dial side](docs/screenshots/dial.webp)

Version 1.0.0 supports one calibre, the automatic **TMI NH35A**. The interface shows it under the title "Calibre NH35 — Mechanical Anatomy", in English and Italian.

> Horologium is an independent educational project. It is not affiliated with, endorsed by or sponsored by TMI (Time Module), Seiko or any other manufacturer. Product names belong to their owners and are used only to identify the movement.

## Contents

[Screenshots](#screenshots) · [Goals](#educational-goals) · [Features](#features) · [NH35A](#nh35a-specifications) · [Architecture](#architecture) · [Kinematic engine](#kinematic-engine) · [Getting started](#getting-started) · [Deployment](#deployment) · [Compatibility](#compatibility) · [Sources](#sources) · [Limitations](#limitations) · [Roadmap](#roadmap) · [Contributing](#contributing) · [License](#license)

## Screenshots

| Caseback | Exploded view |
| --- | --- |
| ![Caseback side with the rotor](docs/screenshots/caseback.webp) | ![Exploded view along the movement axis](docs/screenshots/exploded.webp) |
| **Escapement** | **Going train** |
| ![Escape wheel, pallet fork and roller](docs/screenshots/escapement.webp) | ![Barrel, wheels, escapement and balance](docs/screenshots/going-train.webp) |
| **Automatic winding** | **Phone layout** |
| ![Rotor gear, reduction wheels and pawl lever](docs/screenshots/automatic-winding.webp) | <img src="docs/screenshots/mobile.webp" alt="Phone layout with the dial" width="240"> |

## Educational goals

- Show how energy travels from the crown or the rotor to the mainspring, through the train and into the balance.
- Make fast or hidden motion readable with slow motion, single steps, transparency and cross-sections.
- Connect each visible movement to a gear ratio that can be checked.
- State which data are documented and which are reconstructed or estimated.

## Features

- **111 components** with procedural geometry, a searchable tree and a data sheet for each part: function, TMI code when documented, dimensions, sources and confidence level.
- **Twelve modes**: complete, exploded, going train, escapement, automatic, manual winding, calendar, crown and levers, energy flow, X-ray, section and disassembly.
- **System time**: hours, minutes, seconds and date follow the clock of the device.
- **Time control** from 0.01× to 3600×, pause, reset and a step through single escapement phases.
- **Three crown positions**: winding, quick date and time setting with stop seconds, with a warning during the 21:00–04:00 interval in which quick date setting is forbidden.
- **Rotor** at rest, turned by hand, in a demonstration swing or moved by a qualitative inertial model.
- **Disassembly and reassembly** in 14 stages that follow the TMI figure order.
- **Section plane** on three axes, with position and rotation.
- **Guided tour** of ten lessons.
- **Demonstration dial and pencil hands**, which can be hidden.
- Isolate, hide, make transparent, frame and trace the drive path of any part.

## NH35A specifications

| Characteristic | Value |
| --- | --- |
| Type | Automatic with manual winding, date and stop seconds |
| Diameter | 27.40 mm, or 29.36 mm with the dial spacer |
| Height | 5.32 mm |
| Jewels | 24 |
| Frequency | 21,600 vibrations per hour (3 Hz) |
| Power reserve | About 41 hours |
| Winding | Bidirectional rotor and crown |

These values come from the TMI documents listed under [Sources](#sources).

## Architecture

The simulation does not depend on rendering, and tests enforce this separation.

```
src/
  data/         editable JSON data, types and kinematic paths
  simulation/   kinematic engine, with no Three.js dependency
  geometry/     procedural part generators
  movement/     assembly of the parts and their poses
  materials/    PBR materials, procedural textures, section shader
  core/         renderer, scene, lights and camera
  interaction/  selection, visibility, exploded view, labels and tour
  state/        application state and the contract with the interface
  ui/           interface in plain TypeScript and DOM
  i18n/ styles/
tests/          kinematic, geometric and structural tests
docs/           technical documentation and screenshots
```

**Stack:** TypeScript in strict mode, Three.js on WebGL 2, Vite and Vitest. `polygon-clipping` handles 2D boolean operations. There is no UI framework, backend or tracking.

## Kinematic engine

The engine computes motion, **not forces**.

- A gear graph derives every ratio and direction of rotation from tooth counts.
- The escapement is an eight-phase analytic state machine. The 15-tooth wheel advances 12° per beat, first on the pallet stone and then on the club of the tooth.
- The train ratio gives 60 × 12 × 15 × 2 = 21,600 vibrations per hour.
- Results do not depend on the frame rate.
- Above 2× speed the balance and pallet fork are drawn on a slower visual clock, because their real motion would be misleading on screen. The hands stay exact.

| | In version 1.0.0 |
| --- | --- |
| **Kinematic simulation** | Gear ratios, phases, positions, hand setting, date change, winding and reserve accounting |
| **Physical simulation** | Not included: forces, torque, friction, impacts, contact dynamics, wear, temperature and rate errors |

The [mechanical model](docs/MECHANICAL_MODEL.md) document has the full description.

## Getting started

You need Node.js 20.19 or later in the 20.x series, or 22.12 or later.

```bash
git clone https://github.com/anSofts/horologium.git
cd horologium
npm ci
npm run dev
```

Then open http://localhost:5173.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run typecheck` | Type checking |
| `npm test` | Test suite |
| `npm run build` | Type checking and production build in `dist/` |
| `npm run preview` | Local server for the production build |

## Deployment

`npm run build` creates a static site in `dist/`. Asset paths are relative, so the same build works at the root of a domain or in a subfolder such as `/horologium/`.

1. Run `npm ci && npm run build`.
2. Upload the **contents** of `dist/` to the target folder, keeping `index.html` and `assets/` together.
3. Upload [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) as well, because the bundle does not contain the license texts of its dependencies.
4. Open the folder with a trailing slash, or let the server redirect to it.

Opening `index.html` from disk does not work, because browsers block JavaScript modules on `file://`. This repository has no automatic deployment.

## Compatibility

The application needs a browser with WebGL 2. The layout adapts to desktop, tablet and phone, with mouse and touch input.

The maintainer has tested the published version on several devices. The recorded checks in [VALIDATION.md](docs/VALIDATION.md) cover Chromium on an Apple M4 Pro; there is no formal matrix of browsers and devices yet. Reports are welcome.

## Sources

- [TMI Technical Guide and Parts Catalogue, NH3 series](https://www.timemodule.com/upload/category/24/technical_guide/NH35_TG.pdf)
- [TMI Specification Sheet, NH35A](https://www.timemodule.com/upload/category/24/spec_sheet/NH35_SS.pdf)
- [TMI Parts List, NH35A](https://www.timemodule.com/upload/category/24/parts_list/NH35_PL.pdf)

The documents are linked, not redistributed. The detailed technical notes are in Italian:

- [Mechanical model](docs/MECHANICAL_MODEL.md)
- [Accuracy and confidence levels](docs/ACCURACY.md)
- [Sources](docs/SOURCES.md)
- [Validation](docs/VALIDATION.md)

## Limitations

- The model is not suitable for manufacturing or repair.
- No official tooth counts were found. They are reconstructed from drawings or estimated from kinematic constraints.
- Most internal heights and thicknesses are estimated.
- The number of dates advanced per crown turn is estimated.
- The power reserve falls at a constant rate, and amplitude is not derived from torque.
- The dial, hands and crown are demonstration parts and do not belong to the TMI movement.

## Roadmap

The roadmap is indicative, with no dates or commitments. None of these items is available in version 1.0.0.

- Support for several calibres
- ETA 2824-2
- Unitas 6497
- ETA Valjoux 7750
- More educational demonstrations
- Comparison of different mechanical architectures
- Gradual improvement of geometric fidelity

## Contributing

Corrections, measurements, translations and code are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

The original code is released under the [MIT License](LICENSE). Dependencies and referenced material keep their own terms, described in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
