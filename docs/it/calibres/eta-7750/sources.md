# ETA/Valjoux 7750: fonti

[English](../../../calibres/eta-7750/sources.md) | **Italiano**

Questo non è un documento ufficiale ETA o Swatch Group. Spiega come è stato costruito un modello didattico. Non è un'istruzione di riparazione.

**Revisione adottata:** comunicazione tecnica CT 7750 FDE 465595 **19**, 24.11.2026 (S1). Gli altri documenti servono solo per i controlli incrociati e per colmare le lacune.

Nel repository non c'è alcun PDF, fotografia o disegno vettoriale di terzi. Il progetto contiene solo codice proprio, numeri e contorni ridisegnati a mano. I documenti ETA restano di proprietà di ETA SA. Il brevetto US 3,890,779 (S6) è scaduto.

## Fonti primarie

| Id | Documento | Autore | Revisione, data | Pagine usate | Che cosa se ne ricava |
| --- | --- | --- | --- | --- | --- |
| S1 | [Comunicazione tecnica 7750, FR/DE/EN](https://shopb2b.eta.ch/technicaldocuments/index/pdf/id/2081/) | ETA SA | CT 7750 FDE 465595 19, 24.11.2026, 44 p. | 1; 3-5; 6-33; 34; 37-38; 39-41 | caratteristiche, elenco pezzi, esplosi, conteggio dei denti, funzioni, regolazione del cronografo |
| S2 | [Comunicazione tecnica 7750, FR/DE/EN](https://www.om-mechanics.com/brochures/ETA%207750.pdf) (copia sul sito di un rivenditore) | ETA SA | CT 7750 FDE 465595 09, 23.08.2011, 24 p. | 1; 6-7; 20-22; 23 | viste in pianta dei pezzi, posizione degli assi, disegno Z0048782 versione 05 (altezze delle sfere) |
| S3 | [Comunicazione tecnica 7750, EN/ES/IT](https://icaos.it/wp-content/uploads/2012/05/7750ita.pdf) (copia su un sito di terzi) | ETA SA | CT 7750 ESI 465853 08, 25.01.2011 | 1; 3-5 | nomi italiani, numero storico di ogni posizione |
| S4 | [Comunicazione tecnica 7750, EN/ES/IT](https://irp.cdn-website.com/2e7e368f/files/uploaded/7750_tech_communication_EN_IT_ES.pdf) (copia su un sito di terzi) | ETA SA | CT 7750 ESI 465853 16, 13.08.2019 | 1 | controllo delle caratteristiche |
| S5 | [Comunicazione tecnica 7750-7765](https://www.watchmaterial.com/content/eta_7750-7765.pdf) (copia sul sito di un rivenditore) | ETA SA | 299 555, 25.09.2003, 32 p. | 1; 2-5; 21; 23-24 | numeri storici (solo colonna 7750), pezzi interni agli assiemi, regolazione del contatore dei minuti |
| S6 | [Brevetto US 3,890,779, "Chronograph watch"](https://patents.google.com/patent/US3890779A/en) | E. Capt e G. Gander, per Valjoux SA | priorità CH 5000/73, 6 aprile 1973; deposito 4 aprile 1974; concesso 24 giugno 1975; scaduto | testo, fig. 1-6 | sequenza causale, contorni delle leve, ordine degli strati |

## Fonti secondarie

| Id | Documento | Che cosa se ne ricava | Affidabilità |
| --- | --- | --- | --- |
| S7 | [W. Odets, "The Valjoux 7750 Chronograph", parti 1 e 2, TimeZone](https://www.minus4plus6.com/pdf/TheValjoux7750Chronograph.pdf) (stampa del 21.02.2010) | il rocchetto carica in senso orario visto dal fondello; carica in un solo verso; prime versioni | buone fotografie, un errore sul pulsante inferiore |
| S8 | [swissworldwatches.com, storia del 7750](http://www.swissworldwatches.com/valjoux-history-7750.html) | verso della correzione rapida; verso del rotore | pagina di appassionati, nessun documento citato |
| S9 | [Portale ETA, pagina del 7750](https://portal.eta.ch/en/7750-7750-5.html) | carica automatica in un solo verso, 54 h tipiche, 25 rubini, calendario a scatto lento | pagina del costruttore; letta come riassunto |
| S10 | [LIV, guida ai caricatori per il 7750](https://www.livwatches.com/blogs/stories/liv-7750-winder-guide) | carica in senso orario visto dal fondello; 800 giri al giorno | pagina di un marchio; il numero è un'impostazione per caricatori, non un valore ETA |
| S11 | [Caliber Corner, 7750](https://calibercorner.com/eta-valjoux-caliber-7750/) | il rotore carica solo in senso orario; 48 h; 49°; primi modelli a 21.600 | banca dati |
| S12 | [Monochrome, 50 anni del 7750](https://monochrome-watches.com/valjoux-7750-chronograph-history-50-years-technical-explanation-evolution-clones-in-depth-review) | prime parti in plastica, 17 poi 25 rubini, circa 45 h | rivista |
| S13 | [Ranfft, ETA 7750](https://ranfft.org/caliber/11412-ETA-7750) | 42 h; 49° | banca dati; origine dei dati non dichiarata |

S8-S13 sono state lette con uno strumento che riassume le pagine. Nessuna geometria si basa su di esse.

Un documento su cousinsuk.com ha negato l'accesso (HTTP 403). Il rifiuto è stato rispettato e il documento non è stato usato.

## Contraddizioni e scelte

| Tema | Che cosa dicono le fonti | Scelta |
| --- | --- | --- |
| Denti del treno del tempo | Lo schema di funzionamento (S1 p.37-38, S5 p.21) disegna **84** denti su bariletto, grande mediana, mediana e secondi, e 8 ali sul pignone di scappamento. S1 lo indica come immagine non contrattuale. I disegni dei pezzi in S1 p.10-11 danno 102, 72, 75 e 120. | Disegni dei pezzi. Un treno di ruote uguali da 84 denti non dà 28.800 alternanze/ora con la ruota dei secondi a un giro al minuto. |
| Denti della ruota del cronografo | **200** in S1 p.37 e p.39; **72** in S1 p.41, S2 p.20-21 e S5 p.23-24; **180** in S5 p.21. | 200. È l'unico dei tre che dà un giro al minuto con pignoni da 15 e 25. |
| Pulsante inferiore | S7 dice che arresta il cronografo. S1 p.34, S2 p.22 e S6 dicono che il pulsante superiore avvia e arresta, e quello inferiore azzera. | S1, S2, S6. |
| Ore senza correzione rapida | 20:00-02:00 in S1 p.34, S2 p.22, S3, S4. 19:00-03:00 in S8. Oris indica [21:00-03:00](https://helpcenter.oris.ch/hc/en-gb/articles/24706316344849) in un'istruzione generale, non specifica per questo calibro. | 20:00-02:00. |
| Riserva di carica | S1: minimo 48 h, tipica 54 h. S2, S3, S4: un solo valore di 48 h, non indicato come minimo. S5 non dà valori. Secondarie: circa 45 h (S12), 42 h (S13). | 54 h tipiche, 48 h minime. Nessun documento ETA consultato riporta 42-46 h. |
| Rubini | 25 in S1, S2, S3 e S4 p.1. Il ponte disegnato in S2 p.6 porta inciso "28 jewels, twenty-eight"; quello in S1 p.11 "25 jewels, twenty-five". | 25. L'incisione di S2 è probabilmente il disegno di un'altra versione; nessuna fonte la spiega. |
| Prime versioni | S7: versioni a 21.600 e 28.800, all'inizio 17 rubini. S8, S12: all'inizio 17 rubini, poi 25. | Non modellate. |
| Blocco del contatore delle ore | S6: un pattino che striscia su un disco liscio. S1 p.28 dettaglio A: il disco ha denti fini sul bordo. S12: la prima leva era in plastica e ingrana con una ruota dentata. | Funzione come in S6. Il bordo dentato appartiene alla versione attuale. |
| Viti delle placche del calendario (905) | S1 p.4: una per la placca 66, due per la 68. Gli esplosi ne mostrano due sulla 66 (p.30) e una sulla 68 (p.32). Anche S5 p.5 ne indica due (52595) e una (52535). | Due sulla 66, una sulla 68. |
| Ruote 54 e 55 | S3: 54 = 2556 e 55 = 2560, con lo stesso nome. S1: 54 = ruota conduttrice di giorno e data, 55 = ruota conduttrice dell'indicatore della data. In S5, 2556 è la ruota della data e 2560 quella dei giorni. | Il numero di ciascuna posizione resta incerto. |
| Numero della leva di comando | 8139 in S5, 8140 in S3 (leva montata). | Sono citati entrambi. |
| Numero della ruota d'inversione | 1535 in S5, 1488 in S3. | Sono citati entrambi. |
| Verso di carica del rotore | S7 (dal rocchetto), S10 e S11: orario dal fondello. S8: antiorario visto dal quadrante. | Le due affermazioni concordano. |

## Non trovato

- Una tabella ETA dei numeri di denti.
- Disegni quotati dei singoli pezzi, a parte quello delle altezze delle sfere.
- Un valore ETA per i giri al giorno, per gli angoli dello scappamento o per il diametro del bilanciere.
- Una variante documentata del 7750 con parti in ceramica.
