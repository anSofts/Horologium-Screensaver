# Contributing to Horologium

**English** | [Italiano](CONTRIBUTING.it.md)

Thank you for your interest. Issues and pull requests are welcome in English or Italian.

## Reporting a problem

Include the steps to reproduce it, what you expected, the browser, the device and, if possible, a screenshot. For a mechanical error, name the component and cite a source or a measurement.

## Development

```bash
npm ci
npm run dev
```

Before opening a pull request, run these checks and report the result in its description:

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run preview
```

With the preview open, check that the application starts and that the changed parts work.

## Guidelines

- Keep each pull request focused on one change and explain the reason for it.
- `src/simulation/` and the `simulation/` folder of each calibre must not import Three.js or interface code. A test enforces this.
- Put dimensions and mechanical data in `src/calibres/<calibre>/data/`, not in the code.
- Shared code must not import from the folder of a single calibre. A test enforces this too.
- `tests/regression` compares geometry and motion of the four calibres with a stored reference. Run `npm run fingerprint:update` only after a deliberate change, and say which one.
- `tests/performance` measures speed against a reference calculation. Raise a budget only for a known reason, and state it. Give the `HEAVY` limit to tests that solve geometry: [why](docs/POST_REFACTOR_STABILITY.md#3-tests-over-the-time-limit).
- Add or update tests when kinematics or geometry change.
- Add every interface text in both `src/i18n/it.ts` and `src/i18n/en.ts`.
- English is the main language. Keep the Italian documents (`*.it.md` and `docs/it/`) in step with the English ones.
- Record notable changes in `CHANGELOG.md` and `CHANGELOG.it.md`.

## Mechanical data

Every value needs an honest confidence level:

- `VERIFIED`: stated in a manufacturer's document.
- `RECONSTRUCTED`: derived from drawings, or from geometric or kinematic constraints.
- `ESTIMATED`: plausible but not confirmed.

Never present an estimate as an official value.

## Third-party material

Do not add manuals, drawings, photographs, 3D models, fonts or logos unless their license allows redistribution. Link to the original source instead. Never commit credentials or personal data.

## License

By contributing, you agree that your contribution is released under the [GNU Affero General Public License, version 3](LICENSE).
