# Changelog

**English** | [Italiano](CHANGELOG.it.md)

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-12-26

Second calibre, the ETA Valjoux 7750, and multi-calibre architecture. The maintainer approved the mechanics of the 7750 on 26 December 2026.

### Added

- Second calibre, the ETA Valjoux 7750 automatic chronograph: 152 components, its own kinematic engine at 28,800 vibrations per hour, day and date, one-way automatic winding.
- Chronograph with start, stop, resume and reset through a three-level cam, oscillating pinion, brake, hammers and heart cams; reset while running is mechanically inhibited.
- 30-minute and 12-hour counters with their own drives, chronograph dial, six hands and working 3D pushers.
- 19 display modes and 21 guided lessons for the 7750, with slow motion of the levers.
- Calibre selector with specifications, and links such as `?calibre=eta7750`.
- Technical documentation of the 7750 in English and Italian, with sources, confidence levels and assumptions.

### Changed

- Every calibre opens fully assembled, seen from the front of the dial, with the rotor in inertial mode and at rest. This replaces the oblique caseback view of the NH35A.
- Lesson cards are shorter, and the camera keeps the subject clear of them.
- Multi-calibre architecture: each calibre implements common contracts and is loaded on demand. The data, geometry and motion of the NH35A are unchanged.
- During the guided tour the system time comes back when a lesson that changed the speed is left, not only at the end.

## [1.0.0] - 2026-12-25

First public release, with the TMI NH35A calibre.

### Added

- Procedural 3D model of the movement with 111 components, data sheets and confidence levels.
- Kinematic engine for the going train, Swiss lever escapement, motion works, calendar, keyless works, and manual and automatic winding.
- Twelve display modes, including exploded view, X-ray, section and staged disassembly.
- Synchronization of hands and date with the clock of the device.
- Speeds from 0.01× to 3600× and single steps through the escapement phases.
- Demonstration dial and pencil hands that can be hidden.
- Guided tour of ten lessons.
- Interface in English (default) and Italian, for desktop, tablet and phone.
- Kinematic, geometric and structural tests.
- Documentation in English and Italian.

[2.0.0]: https://github.com/anSofts/horologium/releases/tag/v2.0.0
[1.0.0]: https://github.com/anSofts/horologium/releases/tag/v1.0.0
