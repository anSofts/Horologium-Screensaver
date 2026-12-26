# ETA 2824-2: ipotesi e validazione

[English](../../../calibres/eta-2824-2/assumptions-and-validation.md) | **Italiano**

**Il responsabile del progetto ha approvato la meccanica del modello il 26 dicembre 2026**, per la versione 2.1.0.

## Approssimazioni dichiarate

1. Il motore calcola il moto, non le forze. Coppia, attrito e isocronismo non sono simulati. Della marcia è simulato soltanto l'effetto della regolazione fine. L'ampiezza è 290°, entro i limiti ETA, e cala solo quando la molla è quasi scarica.
2. La riserva cala a ritmo costante e usa il valore tipico di ETA, 42 h.
3. I conteggi delle corone delle invertitrici e della dentatura del rotore possono sbagliare di un dente. Il rapporto della carica automatica cambierebbe di circa il 3 %.
4. I disegni ETA mostrano 23 rubini. Gli altri due sono messi come cuscinetti interni delle invertitrici.
5. I cricchetti dentro le invertitrici sono nascosti: forma e numero sono ipotizzati.
6. Il dito della data comincia a spingere alle 22:30 e lo scatto completa l'ultima parte a mezzanotte. ETA dice soltanto che il cambio è semi-istantaneo.
7. Il correttore della data ha due dita e il pignone scorrevole dodici denti a corona. Entrambi i numeri sono stimati e determinano quanto corregge un giro di corona.
8. La feritoia della leva del correttore è generata dal percorso del perno della leva del tiretto; il profilo reale è in parte nascosto.
9. Scatta-data e ponte dell'ancora sono semplificati.
10. Il dispositivo di regolazione fine segue la catena reale: vite eccentrica, racchetta, lunghezza attiva della spirale, frequenza. L'eccentricità della vite e il numero di spire sono stimati, quindi l'intervallo di circa ±18 s al giorno appartiene al modello; ETA non ne indica uno.
11. La spirale è una linea elastica piana, incastrata alle spinette e sulla virola. Il gioco delle spinette è disegnato, 0,018 mm per lato, ma non influisce sulla marcia, e il punto morto è fisso al valore corretto: sull'orologio reale marcia, punto morto e gioco sono tre regolazioni distinte.
12. Le altezze interne senza quota nei disegni ETA sono stimate.

## Controlli automatici

`npm test` comprende 32 test per questo calibro, in `tests/eta2824/`.

| Soggetto | Controllo |
| --- | --- |
| Frequenza | 80 passaggi dal punto morto in 10 s |
| Lancetta dei secondi | passi separati, 0,75° per alternanza, ferma per più di metà del tempo |
| Ruotismo | velocità esatte, da numeri di denti riscritti nel test |
| Ingranamenti | dente nel vano a ogni ingranamento esterno, dopo ore di marcia e di carica |
| Scappamento | la ruota non entra mai nelle levate |
| Riserva | marcia per 42 h, arresto con il bilanciere al punto morto, ripartenza dopo la carica |
| Rotore | carica nei due versi con lo stesso verso del rocchetto; 1.250 giri riempiono la molla; da fermo non aggiunge nulla |
| Corona | corsa, contatti e ingranamento nelle tre posizioni; solo l'ultima ferma il bilanciere; la messa all'ora non muove il ruotismo |
| Data | un passo a mezzanotte, da 31 a 1, correzione rapida solo in senso orario, orologio del dispositivo |
| Geometria | 25 rubini, 17 viti, posizioni da 1 a 42 dell'elenco parti, diametri, spessore, altezze delle lancette |
| Interferenze | ogni coppia dei 104 pezzi, nelle tre posizioni della corona, con i pezzi rotanti fatti girare di un giro completo |

`npm run validate` esegue una seconda serie, quantitativa, e scrive il [report di validazione](validation-report.md): 116 controlli numerati, ciascuno con metodo, valore atteso e misurato, tolleranza e suo motivo.

Il limite del controllo delle interferenze è 0,005 mm³ su una griglia di 0,08 mm. Ingranaggi, contatti e accoppiamenti ammessi sono elencati uno per uno nel test.

## Altri calibri

La logica di marcia, ora civile e corona del motore del 7750 è passata a una classe comune, e i suoi strumenti di costruzione a un kit comune. Geometria e stato di NH35A e 7750, confrontati pezzo per pezzo prima e dopo, sono identici bit per bit.

Lo screensaver di Horologium, sviluppato a parte sulla versione 1.0.0, usa direttamente il motore dell'NH35A. I suoi sette test e la sua build riescono con il codice condiviso di questo branch.

## Controllo nel browser

Build di produzione in Chrome headless su Apple M4 Pro, 26 dicembre 2026: 13 modalità e 17 lezioni del 2824-2, e tutte quelle degli altri due calibri, si aprono senza errori in console. Dopo due giri di cambio calibro il numero di geometrie e texture è invariato. `npm run validate:pages` controlla la pagina iniziale e gli indirizzi del sito compilato, servito da una sottocartella: 44 controlli su accesso diretto, ricarica, cronologia, collegamenti della versione 2.0, indirizzi sconosciuti, larghezze da 375 a 2200 px e memoria. Ogni contesto grafico aperto viene restituito e la memoria della pagina resta stabile in quindici visite. Non sono stati usati telefoni o tablet fisici.

## Non verificato

- Nessun movimento reale è stato misurato o smontato per questo modello.
- Nessun orologiaio lo ha ancora esaminato.
