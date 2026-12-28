# ETA/Valjoux 7750: ipotesi e fattibilità

[English](../../../calibres/eta-7750/assumptions.md) | **Italiano**

Non è un documento ufficiale ETA o Swatch Group. Questa pagina elenca ciò che il modello ipotizza perché nessuna fonte lo indica. I valori si riferiscono al codice del 26 dicembre 2026.

## Stime

### Denti

| Stima | Valore | Motivo |
| --- | --- | --- |
| Pignone di carica | 16 | in parte visibile in S1 p.6. Dà circa 34 giri di corona per 54 h |
| Pignone conduttore del rocchetto | 7 | nascosto; l'interasse di 5,43 mm e il modulo del rocchetto danno 7,2 |
| Pignone di riduzione | 10 | quasi tutto nascosto; compatibile con l'interasse |
| Ruota d'inversione | dentatura 28, pignone 11 | conteggio parziale in S1 p.21; interasse |
| Dentatura del rotore | 36 | S2 p.6 n. 48-2, disegno con denti generici; conteggio parziale in S1 p.25 |
| Pignone scorrevole, denti di messa all'ora | 16 | non contati |

### Forme e quote

| Stima | Valore | Motivo |
| --- | --- | --- |
| Livelli interni non elencati nella pagina della geometria | vedi `layout.ts` | ordine da S6 fig. 4; spessori scelti per lasciare gioco |
| Sfere dei contatori, 0,7 mm sopra l'appoggio del quadrante | 0,7 mm | stampato in Z0048782, ma da un piano senza nome |
| Contorni delle leve | da S6 | i contorni attuali non sono quotati. Si usano le forme del 1973-1975 |
| Dito del contatore dei minuti | forma | S1 p.41 lo mostra solo in schema |
| Bordi di lavoro di camma inferiore e invertitore | inviluppo calcolato | contorni del brevetto completati perché i contatti si chiudano |
| Leva stop, bascula del rinvio, scatti del calendario | perni | non visibili o non misurabili |
| Viti, cuscinetto | lunghezze; 7 sfere | non dichiarati |
| Bilanciere | Ø 9,6 mm, 3 razze | proporzione a vista; nessun valore ETA |
| Spirale | 12 spire, lamina da 0,035 mm, gioco delle spine | verso, pitone, spine e ultimo arco vengono dai disegni ETA; questi valori no |
| Asta di regolazione | perno a 0,26 mm dal centro, punta più lunga di 0,13 mm rispetto al disegno | l'eccentricità è letta sulla prospettiva di S1 p.14, la lunghezza su fotografie. Ne deriva l'intervallo di circa 19 s al giorno per lato; ETA non ne dichiara uno |
| Molla motrice | numero di spire e forma | solo illustrazione |
| Cuori | raggi fra 0,5 e 2,2 mm, crescita lineare | S6 fig. 1 e fig. 5; profilo reale ignoto |
| Quadrante, sfere, corona, pulsanti | liberi | non fanno parte del movimento fornito |

### Movimento

| Stima | Valore | Motivo |
| --- | --- | --- |
| Corsa del pulsante | 0,11 s pressione, 0,05 s tenuta, 0,13 s rilascio | durata plausibile di una pressione rapida |
| Caduta del martello | 0,028 s | plausibile; nessuna fonte |
| Caduta del freno | 0,04 s | abbastanza lunga da non toccare la ruota quando l'AVVIO attraversa la posizione centrale; nessuna fonte |
| Passo della camma | 13,5° | misurato su S6 fig. 1-3 |
| Ordine dei movimenti in una pressione | freno sollevato prima dell'innesto, freno a contatto dopo il disinnesto | serve a evitare conflitti; S6 dà le posizioni finali, non i tempi |
| Passo dei minuti | contatto 58,08 s, scatto da 59,90 s, fine 59,97 s | risolto dal dito e dalla ruota disegnati; la stima è la forma del dito |
| Corsa del martello delle ore | inizia al 44 % della corsa del pulsante, poi una tabella | la prima parte segue il contatto con la sua leva; la fine è semplificata |
| Angoli dello scappamento | sblocco 1,75°, impulso 8°, caduta 1,5° e altri | valori usuali di un'ancora svizzera; è documentata solo l'alzata di 49° |
| Ampiezza | 285° | plausibile per un movimento carico |
| Corsa dell'albero per scatto | 0,4 mm | non dichiarata |
| Correzioni per giro di corona, posizione 2 | 4 | non dichiarate |
| Verso in posizione 2 | orario data, antiorario giorno | solo S8 |
| Cambio di giorno e data | dalle 22:30 a mezzanotte, con un salto finale | S1 parla di cambio lento ed esclude le 20:00-02:00; nessuna ora esatta |
| Giri di bariletto tenuti di riserva | 2 | scelta tecnica del modello di energia |

## Semplificazioni

- Non si calcolano forze, attriti, coppie o ampiezza. Il cronografo non riduce l'ampiezza né la riserva di carica.
- All'avvio il pignone oscillante ingrana sempre senza urti.
- Quasi tutte le molle sono rigide. La molla delle ore non si flette, e restano piccole sovrapposizioni fra le leve non risolte per contatto. I valori sono nella [pagina della macchina a stati](chronograph-state-machine.md).
- Il correttore doppio non raggiunge la stella dei giorni. Il giorno è corretto dal programma, non dal pezzo disegnato.
- Gli eccentrici sono disegnati nella posizione nominale e non si possono regolare.
- I rubini sono 25 nelle caratteristiche. S1 non ne elenca le posizioni, quindi la loro distribuzione è ricostruita.

## Copertura documentale

Forte: più di un disegno ETA. Parziale: disegno ETA senza quote, o solo brevetto. Debole: nascosto o non pubblicato.

| Sottosistema | Identità dei pezzi | Posizione in pianta | Quote | Denti o funzione | Fonti principali |
| --- | --- | --- | --- | --- | --- |
| Platina e ponti | forte | forte | parziale | - | S1, S2 |
| Treno del tempo | forte | forte | parziale | forte | S1, S2 |
| Scappamento e bilanciere | forte | parziale | debole | parziale: solo 49° e frequenza | S1, S2 |
| Minuteria | forte | forte | forte vicino al centro | forte | S1, S2 |
| Carica manuale | forte | parziale | parziale | parziale: pignone di carica stimato | S1, S6 |
| Carica automatica | forte | parziale | debole | debole: pignoni nascosti e dispositivo a senso unico | S1, S7 |
| Messa all'ora | forte | parziale | debole | parziale: funzioni documentate, corse no | S1 |
| Calendario | forte | forte per le ruote | parziale | forte per le ruote, debole per il correttore | S1, S2, S5 |
| Comando del cronografo | forte | parziale | parziale | forte per la sequenza | S6, S1 |
| Contatore dei minuti | forte | forte | parziale | forte | S1, S6 |
| Contatore delle ore | forte | parziale | parziale | forte per la funzione | S6, S1 |

## Esame di fattibilità

- **Via libera**: i documenti sostengono funzione e disposizione.
- **Via libera con ricostruzione dichiarata**: la funzione è documentata, ma parte della geometria o dei numeri è ricostruita. L'interfaccia deve dirlo.
- **Stop**: prove insufficienti per mostrare il pezzo.

| Sottosistema | Conclusione | Condizione |
| --- | --- | --- |
| Treno del tempo | Via libera | |
| Minuteria | Via libera | |
| Platina e ponti | Via libera con ricostruzione dichiarata | contorni ridisegnati, spessori stimati |
| Scappamento e bilanciere | Via libera con ricostruzione dichiarata | angoli dichiarati come stimati |
| Carica manuale | Via libera con ricostruzione dichiarata | pignone di carica stimato |
| Carica automatica | Via libera con ricostruzione dichiarata | il verso si può mostrare; il rapporto non va presentato come valore ETA |
| Messa all'ora | Via libera con ricostruzione dichiarata | corse stimate |
| Calendario | Via libera con ricostruzione dichiarata | correttore e ora del cambio stimati |
| Comando del cronografo | Via libera con ricostruzione dichiarata | forme dal brevetto, tempi stimati |
| Contatore dei minuti | Via libera con ricostruzione dichiarata | angolo del dito stimato |
| Contatore delle ore | Via libera con ricostruzione dichiarata | condizione soddisfatta: disco, cuore e ruota a frizione sono nell'ordine delle fonti e il bordo è dentato. Martello e molla delle ore restano semplificati |
| Interno della ruota d'inversione | **Stop** come ricostruzione | il modello mostra una corona a cricco semplificata con due cricchetti. Spiega solo la funzione: un verso carica, l'altro è libero |
| Forze, coppie, ampiezza, marcia | **Stop** | non simulate e da non suggerire |
| Lubrificazione e regolazione come procedura | **Stop** | fuori dallo scopo didattico; rinviare a ETA |

Nessun sottosistema blocca il progetto nel suo insieme.
