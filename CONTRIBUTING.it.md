# Contribuire a Horologium

[English](CONTRIBUTING.md) | **Italiano**

Grazie per l'interesse. Issue e pull request sono benvenute in inglese o in italiano.

## Segnalare un problema

Indica i passaggi per riprodurlo, il risultato atteso, il browser, il dispositivo e, se possibile, una schermata. Per un errore meccanico, indica il componente e cita una fonte o una misura.

## Sviluppo

```bash
npm ci
npm run dev
```

Prima di aprire una pull request, esegui questi controlli e riportane l'esito nella descrizione:

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run preview
```

Con l'anteprima aperta, controlla che l'applicazione si avvii e che le parti modificate funzionino.

## Linee guida

- Ogni pull request riguarda una sola modifica e ne spiega il motivo.
- `src/simulation/` e la cartella `simulation/` di ogni calibro non devono importare Three.js né codice dell'interfaccia. Lo controlla un test.
- Le quote e i dati meccanici vanno in `src/calibres/<calibro>/data/`, non nel codice.
- Il codice condiviso non deve importare dalla cartella di un singolo calibro. Anche questo è controllato da un test.
- `tests/regression` confronta geometria e moto dei quattro calibri con un riferimento salvato. Esegui `npm run fingerprint:update` solo dopo una modifica voluta, e indica quale.
- `tests/performance` misura la velocità rispetto a un calcolo di riferimento. Alza una soglia solo per un motivo noto, e indicalo. Dai il limite `HEAVY` ai test che risolvono geometrie: [perché](docs/it/POST_REFACTOR_STABILITY.md#3-test-oltre-il-tempo-massimo).
- Aggiungi o aggiorna i test quando cambiano cinematica o geometria.
- Aggiungi ogni testo dell'interfaccia sia in `src/i18n/it.ts` sia in `src/i18n/en.ts`.
- La lingua principale è l'inglese. Mantieni allineati i documenti italiani (`*.it.md` e `docs/it/`).
- Riporta le modifiche importanti in `CHANGELOG.md` e `CHANGELOG.it.md`.

## Dati meccanici

Ogni valore richiede un grado di affidabilità onesto:

- `VERIFIED`: riportato in un documento del produttore.
- `RECONSTRUCTED`: ricavato da disegni o da vincoli geometrici o cinematici.
- `ESTIMATED`: plausibile ma non confermato.

Non presentare mai una stima come valore ufficiale.

## Materiale di terzi

Non aggiungere manuali, disegni, fotografie, modelli 3D, font o loghi se la licenza non ne consente la ridistribuzione. Inserisci invece un link alla fonte. Non inserire mai credenziali o dati personali.

## Licenza

Contribuendo, accetti che il tuo contributo sia distribuito con [licenza GNU Affero General Public License, versione 3](LICENSE).
