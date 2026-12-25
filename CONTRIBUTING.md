# Contributing to Horologium

Thank you for your interest. Issues and pull requests are welcome in English or Italian.

## Reporting a problem

Include the steps to reproduce it, what you expected, the browser, the device and, if possible, a screenshot. For a mechanical error, name the component and cite a source or a measurement.

## Development

```bash
npm ci
npm run dev
```

Before opening a pull request, run the same checks as the CI:

```bash
npm run typecheck
npm test
npm run build
```

## Guidelines

- Keep each pull request focused on one change and explain the reason for it.
- `src/simulation/` must not import Three.js or interface code. A test enforces this.
- Put dimensions and mechanical data in `src/data/`, not in the code.
- Add or update tests when kinematics or geometry change.
- Add every interface text in both `src/i18n/it.ts` and `src/i18n/en.ts`.
- Record notable changes in `CHANGELOG.md`.

## Mechanical data

Every value needs an honest confidence level:

- `VERIFIED`: stated in a manufacturer's document.
- `RECONSTRUCTED`: derived from drawings, or from geometric or kinematic constraints.
- `ESTIMATED`: plausible but not confirmed.

Never present an estimate as an official value.

## Third-party material

Do not add manuals, drawings, photographs, 3D models, fonts or logos unless their license allows redistribution. Link to the original source instead. Never commit credentials or personal data.

## License

By contributing, you agree that your contribution is released under the [MIT License](LICENSE).
