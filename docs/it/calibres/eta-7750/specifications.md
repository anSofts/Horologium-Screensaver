# ETA/Valjoux 7750: caratteristiche

[English](../../../calibres/eta-7750/specifications.md) | **Italiano**

Non è un documento ufficiale ETA o Swatch Group. Le sigle delle fonti sono spiegate in [sources.md](sources.md).

- **VERIFIED**: riportato in un documento ETA, oppure contato su un contorno dentato completo con risultato esatto.
- **RECONSTRUCTED**: ricavato da disegni, dal brevetto o da un vincolo cinematico.
- **ESTIMATED**: ipotesi plausibile.
- **UNKNOWN**: nessuna fonte affidabile; il modello non lo presenta come un fatto.

## Movimento

| Voce | Valore | Classe | Fonte |
| --- | --- | --- | --- |
| Dimensione | 13 ¼ linee, Ø 30,00 mm | VERIFIED | S1 p.1 |
| Altezza | 7,90 mm | VERIFIED | S1 p.1 |
| Rubini | 25 | VERIFIED | S1 p.1 |
| Frequenza | 4 Hz, 28.800 alternanze/ora | VERIFIED | S1 p.1 |
| Angolo di alzata | 49° tipico | VERIFIED | S1 p.1 |
| Riserva di carica | 54 h tipiche, 48 h minime | VERIFIED | S1 p.1 |
| Antiurto | Incabloc, alle due estremità dell'asse del bilanciere | VERIFIED | S1 p.3 (1-2, 27-6) |
| Racchetta | Etachron | VERIFIED | S9 |
| Velocità del bariletto | un giro in 5 h | RECONSTRUCTED | denti 102/17, [analisi cinematica](kinematic-analysis.md) |
| Giri del bariletto per 54 h / 48 h | 10,8 / 9,6 | RECONSTRUCTED | dalla velocità qui sopra |
| Dimensioni della molla, coppia del bariletto | non dichiarate | UNKNOWN | nessun valore ETA trovato |
| Ampiezza | 285° nel modello | ESTIMATED | assente in S1-S5 |
| Denti della ruota di scappamento | 20 | RECONSTRUCTED | S1 p.37 (contorno chiuso, schema generico), chiuso dalla frequenza |
| Angoli dell'ancora, dimensioni dei rubini | valori del modello | ESTIMATED | nessuna fonte |

## Funzioni

| Voce | Valore | Classe | Fonte |
| --- | --- | --- | --- |
| Indicazioni | ore, minuti, piccoli secondi al 9, giorno e data al 3 | VERIFIED | S1 p.34 |
| Cronografo | 60 s al centro, 30 min al 12, 12 h al 6 | VERIFIED | S1 p.34 |
| Cambio del calendario | lento, giorno e data | VERIFIED | S1 p.34 |
| Corona in posizione 1 | marcia, carica manuale | VERIFIED | S1 p.34 |
| Corona in posizione 2 | correzione rapida di data e giorno | VERIFIED | S1 p.34 |
| Corona in posizione 3 | regolazione dell'ora con arresto dei secondi | VERIFIED | S1 p.34 |
| Correzione rapida vietata | dalle 20:00 alle 02:00 | VERIFIED | S1 p.34 |
| Verso in posizione 2 | orario data, antiorario giorno | ESTIMATED | solo S8; nessun testo ETA trovato |
| Pulsante superiore (A) | avvio e arresto | VERIFIED | S1 p.34 |
| Pulsante inferiore (B) | azzeramento | VERIFIED | S1 p.34 |
| Azzeramento durante la marcia | nessun effetto | VERIFIED | S6, descrizione |

## Carica automatica

| Voce | Valore | Classe | Fonte |
| --- | --- | --- | --- |
| Tipo | rotore su cuscinetto a sfere, carica in un solo verso | VERIFIED | S1 p.4 (48-2), S9 |
| Verso di carica | orario dal fondello, antiorario dal quadrante | RECONSTRUCTED | S7 (rocchetto) e catena di ingranaggi; concorda con S8, S10, S11 |
| Giri del rotore per un giro del rocchetto | circa 177 | ESTIMATED | cinque degli otto numeri di denti sono stimati |
| Giri al giorno | 800 è un'impostazione comune dei caricatori | ESTIMATED | S10; non è un valore ETA |
| Giri di corona per la carica completa | circa 34 per 54 h | ESTIMATED | pignone di carica stimato a 16; S8 suggerisce circa 30 giri per riavviare l'orologio |

La catena dà circa 850 giri di rotore per i 4,8 giri di rocchetto consumati in un giorno. Il valore è vicino agli 800 di S10, quindi i pignoni stimati sono plausibili. Non è una prova.

## Altezze e accoppiamenti

Dal disegno ETA Z0048782, versione 05, in S2 p.23, altezza sfere 1.

| Voce | Lunghezza, mm | Sopra l'appoggio del quadrante, mm | Accoppiamento sfera, mm |
| --- | --- | --- | --- |
| Pignone calzante | 4,05 | 1,95 | Ø 1,2 |
| Ruota delle ore | 3,00 | 1,40 | Ø 2 |
| Asse della ruota del cronografo | 9,13 | 2,39 | Ø 0,25 |
| Tubo centrale | 4,10 | - | - |
| Asse dei secondi | 5,81 | 0,7 (vedi nota) | Ø 0,18 |
| Asse del contatore dei minuti | 7,51 | 0,7 (vedi nota) | Ø 0,18 |
| Asse del contatore delle ore | 2,78 | 0,7 (vedi nota) | Ø 0,18 |

Spessore del quadrante: 0,40 mm. Tutti questi valori sono VERIFIED, con una riserva. Gli 0,7 mm dei tre contatori sono quotati dalla faccia superiore della piastra in sezione, che non è indicata come "appoggio del quadrante". Il modello considera i due piani coincidenti (ESTIMATED). S1 p.42 rinvia a un disegno di questo tipo ma non lo contiene: la versione 05 può essere stata sostituita dopo il 2011.

## Regolazioni citate da ETA

| Voce | Valore | Classe | Fonte |
| --- | --- | --- | --- |
| Profondità del pignone conduttore sotto la platina | 0,05 mm, tolleranza ± 20 µm | VERIFIED | S1 p.40 |
| Gioco fra il dito e la ruota conduttrice dei minuti, a zero | 0,02 mm | VERIFIED | S1 p.41 |
| Profondità del pignone oscillante | 2/3 dell'altezza del dente | VERIFIED | S1 p.39 |

Questi valori descrivono il meccanismo. Non sono una procedura di servizio.

## Varianti

S5 tratta anche 7751, 7753, 7754, 7760 e 7765. I loro pezzi sono esclusi. ETA indica molti pezzi del 7750 come "Var": le versioni sono intercambiabili solo come dichiara ETA, e il modello mostra una versione generica.
