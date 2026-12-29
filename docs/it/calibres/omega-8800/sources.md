# Omega 8800: fonti e che cosa provano

[English](../../../calibres/omega-8800/sources.md) | **Italiano**

Nulla di quanto segue è ridistribuito: i documenti sono collegati. Sono stati letti il 29 dicembre 2026.

## Fonti

| Id | Documento | Che cosa dà |
|---|---|---|
| `product` | [Omega, Seamaster Diver 300M 210.30.42.20.01.001](https://www.omegawatches.com/en-us/watch-omega-seamaster-diver-300m-co-axial-master-chronometer-42-mm-21030422001001) | Frequenza, riserva, carica nei due versi, bilanciere senza racchetta, spirale in silicio |
| `photos` | Omega, fotografie frontali del fondello di diversi orologi con questo calibro | Assi, ponti, rotore, rubini e viti visibili |
| `manual` | [Omega, manuale d'uso](https://www.omegawatches.com/media/pdf/user-manuals/OMEGA_User_Manual_EN.pdf) | Posizioni della corona, ore senza correzione della data |
| `wi54` | Omega, Working Instruction 54, 2017 | Fasi e proporzioni dello scappamento co-assiale a tre livelli |
| `daniels` | [EP 0 018 796 B1](https://patents.google.com/patent/EP0018796B1/en) | Principio dello scappamento |
| `ep-omega` | [EP 1 045 297](https://patents.google.com/patent/EP1045297A1/en) | Una ruota intermedia prima della ruota co-assiale, in generale |
| `cc`, `ywh` | [Caliber Corner](https://calibercorner.com/omega-caliber-8800/), [Your Watch Hub](https://www.yourwatchhub.com/tag/omega-caliber-8800/) | Rubini, diametro, spessore, angolo di levata; la fotografia di un lettore con il bariletto |

**Non trovati:** esploso, elenco dei pezzi, guida tecnica, denti, rapporti, qualunque immagine del lato quadrante. **Esclusi:** gli smontaggi in rete mostrano copie con ancora svizzera. I dati di 8900, 8500 e 2500 non sono stati trasferiti; l'istruzione Omega sullo scappamento è comune a tutta la famiglia, e lo si dice ovunque sia usata.

## Misurato sulle fotografie

Vista dal fondello, gradi in senso orario dalle 12. La scala viene dai 26 mm del movimento ed è incerta di circa l'8 %; la parallasse non è corretta.

| Punto | Angolo, raggio | Nel modello |
|---|---|---|
| Bilanciere | 349°, 6,6 mm | 6,56 mm |
| Bariletto, punta dei denti | 197°, 7,0 mm; 5,9 mm | 7,01 mm; 5,9 mm |
| Rubino | 80°, 5,9 mm | ruota ausiliaria d'inversione, spostata di 0,11 mm |
| Rubino | 128°, 5,7 mm | ruota d'inversione, spostata di 0,11 mm |
| Grosso perno scuro | 162°, 6,9 mm | ruota che muove il rocchetto |
| Ruota dorata in un foro | 144°, 7,5 mm | ruota seconda |
| Ruota dentata accanto al bilanciere | circa 23°, 5,5 mm | ruota co-assiale |
| Altri due rubini | 67°, 7,5 mm; 94°, 7,3 mm | al loro posto; che cosa guidino **non si sa**, e non vi gira nulla |

Letti anche nelle fotografie, con le immagini più grandi dell'orologio e quella del movimento nudo: profilo del rotore con i due bordi radiali, fascia incassata (da 8,6 a 10,4 mm) e asola curva; cuscinetto con sette sfere e ghiera con otto tacche; solchi lungo i ponti a 8,5 mm; fori d'ispezione; tre viti del ponte dell'automatico; bariletto in vista a ore 6.

**Iscrizioni.** *Ω OMEGA MASTER CO-AXIAL 8800* sul rotore, *SWISS* e *THIRTY-FIVE JEWELS* sul bordo dei ponti, *Ω OMEGA* in rilievo accanto al bilanciere, *Si14* e *OMEGA* sul bilanciere: le parole sono quelle del movimento reale e lo identificano; i caratteri sono disegnati da noi (`src/geometry/Engraving.ts`). Il numero di serie è inventato.

## Che cosa è dedotto, e perché

- **La coppia di ruote d'inversione.** Due rubini stanno alla stessa distanza dal centro, entro il 4 %: due ruote lì possono ingranare entrambe con la dentatura del rotore. Omega dice solo che entrambi i versi caricano.
- **La ruota seconda.** Raggio del bariletto e distanza della ruota dorata lasciano spazio a un pignone di circa 12 denti.
- **Il posto della ruota co-assiale.** La ruota visibile accanto al bilanciere è presa per quella che la muove o per la ruota stessa; l'asse è quindi incerto di qualche decimo di millimetro. L'ancora sta poi dove la mettono le proporzioni dello scappamento.
- **Il ponticello sotto il bilanciere.** La corona del bilanciere passa sopra gli assi di ruota e ancora, quindi i loro perni superiori devono finire più in basso.

## Ricostruito o stimato

Tutti i denti; ruote mediana, intermedia, di riduzione e a corona; i ponti nascosti da quello dell'automatico; tutto il lato quadrante, con meccanismo di corona, minuteria, calendario e correttore; i livelli; numero, massa e filettatura delle viti del bilanciere; i suoi bracci e il diametro; le spire della spirale; i giri del rocchetto per la carica completa; la posizione dei 35 rubini tranne quelli visibili.

Nell'applicazione ogni componente dichiara quanto sono certe identità, posizione e forma. Nessun ingranaggio è segnato come verificato.
