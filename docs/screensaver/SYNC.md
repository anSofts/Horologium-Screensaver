# Importare aggiornamenti e calibri da Horologium

Questo repository contiene tutta la storia di Horologium più lo screensaver. `origin` è Horologium-Screensaver, `upstream` è Horologium, in sola lettura.

## In un nuovo clone

```sh
sh tools/screensaver/setup-remotes.sh
```

Lo script configura i due remote, disattiva il push verso `upstream` e installa un hook `pre-push` che rifiuta qualsiasi push verso Horologium. Gli hook non viaggiano con il clone, quindi va ripetuto ogni volta.

## Aggiornare

```sh
git switch -c sync/upstream main
git fetch upstream
git merge upstream/main
npm ci
npm run typecheck
npm test
npm run build:saver
native/mac/build.sh
native/mac/test.sh
```

Se tutto passa e le immagini in `native/mac/dist/evidence` sono corrette, porta il ramo in `main`. Usa merge, non rebase. Non usare `git subtree` o copie di file.

## Dove possono nascere conflitti

Il codice dello screensaver vive in `src/saver`, `native`, `tests/saver*`, `docs/screensaver`, `qa`, `tools/screensaver`, `build-saver.mjs` e `SCREENSAVER.md`. Fuori da queste cartelle cambiano solo:

- `package.json`: lo script `build:saver`. Mantieni gli script di entrambe le parti.
- `README.md` e `README.it.md`: descrivono solo lo screensaver e non hanno niente in comune con quelli di Horologium. In caso di conflitto tieni sempre la versione di questo repository: `git checkout --ours README.md README.it.md`. Se il merge riesce da solo, controlla comunque che non sia entrato nulla.
- `.gitignore`: la riga `dist-saver/`.
- `NOTICE`: il nome e l'indirizzo dello screensaver.
- `tests/app-data.test.ts`: la regola sul codice dei singoli calibri salta `src/saver`, che li sceglie per nome.

La logica meccanica (`src/calibres`, `src/movement`, `src/simulation`, `src/geometry`, `src/materials`, `src/data`, `src/core`) resta identica a upstream. Una correzione al motore va fatta in Horologium e poi importata. Controllo:

```sh
git diff --stat upstream/main -- src ':!src/saver'
```

Subito dopo un aggiornamento il comando non deve stampare nulla.

## Aggiungere un calibro pubblicato da upstream

Il calibro non compare da solo nello screensaver: serve un adattatore.

1. `src/saver/<calibro>-clock.ts`: porta il motore condiviso sull'ora civile. Vedi `eta2824-clock.ts`; per i motori costruiti su `WatchEngine` basta `civil-clock.ts`.
2. `src/saver/<calibro>.ts`: costruisce il movimento, lascia visibili quadrante, lancette, data e corona, e rilascia le risorse in `dispose`. Vedi `breguet569.ts`, che usa la vista comune `front.ts`.
3. `src/saver/registry.ts`: aggiungi la voce in coda. Gli identificatori sono salvati nelle preferenze: non rinominarli.
4. `tests/saver-<calibro>.test.ts`: ora, data, salti e sospensione.
5. `native/mac/Test.m`: aggiungi l'identificatore al ciclo sui calibri e guarda l'immagine prodotta.

Il pannello nativo del Mac e quello web leggono i calibri dal registro.
