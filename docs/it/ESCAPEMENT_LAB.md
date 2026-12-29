# Laboratorio degli scappamenti

`<sito>/escapements/` mostra due scappamenti affiancati, entrambi presi dai calibri di Horologium. [English](../ESCAPEMENT_LAB.md).

## Nessuna seconda simulazione

Per ogni lato il laboratorio costruisce l'intero movimento di un calibro, mostra solo le parti che hanno un ruolo nel suo scappamento (`calibres/common/organs.ts`) e lo muove con il motore del calibro. Fasi, percorso dell'energia e tipi di contatto si leggono da `engine.escapement`. I due calibri si scelgono in `src/lab/config.ts`. Finché l'Omega 8800 non è in catalogo il secondo è l'ETA Valjoux 7750, e la pagina lo dice finché quel lato non è uno scappamento Co-Axial.

I motori sono in alimentazione dimostrativa, quindi nulla si scarica, e vanno solo in avanti: una posizione rimasta indietro si raggiunge nell'oscillazione successiva. `CalibreEngine` non dichiara `advance`, che ogni motore ha; il laboratorio lo nomina nel tipo `Runner`.

## Fase e tempo

Le posizioni si contano in alternanze del primo lato. Un'oscillazione va da -0,5 a 1,5: comincia a metà del riposo che precede un'alternanza pari.

- **Fase uguale**: i due lati sono alla stessa posizione della propria oscillazione, `t = posizione / beatsPerSecond`. Non è lo stesso tempo: un lato con un'altra frequenza è rallentato di un altro fattore, che la pagina dichiara.
- **Tempo uguale**: ogni lato va alla propria frequenza nativa, entrambi rallentati dello stesso fattore.

Un passo va al prossimo cambio di fase di uno qualsiasi dei due lati e dice quale lato è cambiato. I due scappamenti non devono avere lo stesso numero di fasi.

## Contatti

`Escapement` dice quali organi si toccano e come si incontrano le superfici, non dove. I segni numerati sono posti nei punti più vicini dei profili disegnati delle due parti, visti lungo l'asse del movimento, fra gli spigoli alla stessa altezza (`src/lab/contact.ts`). È una lettura della geometria, non un calcolo della meccanica del contatto. Un test richiede che i profili si incontrino in ogni contatto di ogni fase.

## Ciò che la pagina non dice

Non si calcolano forze, attriti o lubrificazione e non si confrontano prestazioni. Ciò che un produttore afferma è riportato come affermazione del produttore, senza numeri.

## Verifiche

`tests/lab.test.ts` (con un sostituto di prova di uno scappamento co-assiale) e i controlli `LAB-` di `npm run validate:pages`. `?debug` espone `window.__lab`.
