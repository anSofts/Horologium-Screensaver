# Registro delle modifiche

[English](CHANGELOG.md) | **Italiano**

Il formato segue [Keep a Changelog](https://keepachangelog.com/it-IT/1.1.0/) e le versioni seguono il [versionamento semantico](https://semver.org/lang/it/).

## [Non pubblicato]

### Aggiunto

- Terzo calibro, l'ETA 2824-2: 104 componenti misurati sui disegni ETA, motore proprio a 28.800 alternanze all'ora, secondi al centro, data semi-istantanea con correzione rapida, fermo macchina, carica nei due versi e manuale.
- 13 modalità e 16 lezioni guidate per il 2824-2, e il collegamento `?calibre=eta2824`.
- Documentazione tecnica del 2824-2 in inglese e italiano.

### Modificato

- La logica di marcia, ora civile e corona del motore del 7750, e i suoi strumenti di costruzione, sono ora codice condiviso. Geometria e moto di NH35A e 7750 sono invariati.

## [2.0.0] - 2026-12-26

Secondo calibro, l'ETA Valjoux 7750, e architettura multi-calibro. Il responsabile del progetto ha approvato la meccanica del 7750 il 26 dicembre 2026.

### Aggiunto

- Secondo calibro, il cronografo automatico ETA Valjoux 7750: 152 componenti, motore cinematico proprio a 28.800 alternanze all'ora, giorno e data, carica automatica in un solo verso.
- Cronografo con avvio, arresto, ripresa e azzeramento attraverso camma a tre livelli, pignone oscillante, freno, martelli e camme a cuore; l'azzeramento in marcia è inibito meccanicamente.
- Contatori dei 30 minuti e delle 12 ore con trasmissioni proprie, quadrante cronografico, sei lancette e pulsanti 3D funzionanti.
- 19 modalità e 21 lezioni guidate per il 7750, con rallentatore delle leve.
- Selettore dei calibri con le specifiche, e collegamenti come `?calibre=eta7750`.
- Documentazione tecnica del 7750 in inglese e italiano, con fonti, gradi di affidabilità e ipotesi.

### Modificato

- Ogni calibro si apre completamente assemblato, visto di fronte dal quadrante, con il rotore in modalità inerziale e fermo. Sostituisce la vista obliqua dal fondello dell'NH35A.
- Le schede delle lezioni sono più brevi e la camera tiene il soggetto fuori dal loro ingombro.
- Architettura multi-calibro: ogni calibro realizza contratti comuni ed è caricato quando serve. Dati, geometria e moto dell'NH35A sono invariati.
- Durante la visita guidata l'ora di sistema torna quando si lascia una lezione che aveva cambiato la velocità, non solo alla fine.

## [1.0.0] - 2026-12-25

Prima versione pubblica, con il calibro TMI NH35A.

### Aggiunto

- Modello 3D procedurale del movimento con 111 componenti, schede e gradi di affidabilità.
- Motore cinematico per treno del tempo, scappamento ad ancora svizzera, minuteria, calendario, meccanismo della corona, carica manuale e automatica.
- Dodici modalità, fra cui vista esplosa, raggi X, sezione e smontaggio a fasi.
- Sincronizzazione di sfere e data con l'orologio del dispositivo.
- Velocità da 0,01× a 3600× e passi singoli fra le fasi dello scappamento.
- Quadrante e sfere a matita dimostrativi, che si possono nascondere.
- Visita guidata di dieci lezioni.
- Interfaccia in inglese (predefinito) e italiano, per computer, tablet e telefono.
- Test cinematici, geometrici e strutturali.
- Documentazione in inglese e italiano.

[2.0.0]: https://github.com/anSofts/horologium/releases/tag/v2.0.0
[1.0.0]: https://github.com/anSofts/horologium/releases/tag/v1.0.0
