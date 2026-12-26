# ETA/Valjoux 7750: inventario dei componenti

[English](../../../calibres/eta-7750/component-inventory.md) | **Italiano**

Non è un documento ufficiale ETA o Swatch Group. L'elenco segue la lista dei ricambi di S1 p.3-5 (CT 7750 FDE 465595 19). Contiene 70 posizioni, 15 sottoposizioni e 7 tipi di vite.

- **N.**: numero storico del pezzo, colonna 7750 di S5 p.2-5. L'abbinamento fra posizione e numero è stato controllato su S3 p.3-5, che riporta entrambi.
- **Q.tà**: S1 indica la quantità solo per la posizione 1-1 e per le viti. Per gli altri pezzi se ne sottintende uno.
- **Pagina**: vista esplosa in S1.
- **Id modello**: nome del pezzo in `src/calibres/eta7750/data/components.ts`, che registra 152 pezzi.
- I nomi inglesi e francesi seguono S1, con piccole correzioni. I nomi italiani seguono S3, con piccole correzioni.

## Pezzi

| Pos. | Italiano | Inglese | Francese | N. | Q.tà | Sottosistema | Pagina | Id modello |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Platina, montata | Main plate, assembled | Platine, montée | 100 | 1 | telaio | 6 | `mainPlate` |
| 1-1 | Fermaquadrante | Dial fastener | Fixateur de cadran | 144 | 2 | telaio | 6 | `dialFastener1`, `dialFastener2` |
| 1-2 | Ammortizzatore inferiore con pietra (Incabloc) | Lower jewelled shock absorber (Incabloc) | Amortisseur empierré de balancier, dessous | 3025 | 1 | bilanciere | 6 | `lowerShock` |
| 2 | Pignone di carica | Winding pinion | Pignon de remontoir | 410 | 1 | messa all'ora | 6 | `windingPinion` |
| 3 | Pignone scorrevole | Sliding pinion | Pignon coulant | 407 | 1 | messa all'ora | 6 | `slidingPinion` |
| 4 | Albero di carica | Winding stem | Tige de remontoir | 401 | 1 | messa all'ora | 6 | `stem` |
| 5 | Tiretto, montato | Setting lever, assembled | Tirette, montée | 443/1 | 1 | messa all'ora | 8 | `settingLever` |
| 6 | Bascula del pignone scorrevole | Yoke | Bascule de pignon coulant | 435 | 1 | messa all'ora | 8 | `yoke` |
| 7 | Molla della bascula | Yoke spring | Ressort de bascule | 440 | 1 | messa all'ora | 8 | `yokeSpring` |
| 8 | Bascula del rinvio, montata | Rocking bar, assembled | Bascule de renvoi, montée | 437 | 1 | messa all'ora | 8 | `rockingBar` |
| 9 | Rinvio di messa all'ora | Time setting gear | Renvoi de mise à l'heure | 450 | 1 | messa all'ora | 8 | `settingWheel` |
| 10 | Rinvio intermedio, montato | Intermediate setting wheel, assembled | Renvoi intermédiaire, monté | 453 | 1 | messa all'ora | 8 | `settingIntermediate` |
| 11 | Scatto del tiretto | Setting lever jumper | Sautoir de tirette | 445 | 1 | messa all'ora | 8 | `settingLeverJumper` |
| 12 | Bariletto completo | Movement barrel complete | Barillet complet de mouvement | 180/1 | 1 | ruotismo | 10 | (assieme) |
| 13 | Ruota di scappamento | Escape wheel | Roue d'échappement | 705 | 1 | scappamento | 10 | `escapeWheel` |
| 14 | Ruota dei secondi | Second wheel | Roue de seconde | 224 | 1 | ruotismo | 10 | `secondsWheel` |
| 15 | Ruota mediana | Third wheel | Roue moyenne | 210 | 1 | ruotismo | 10 | `thirdWheel` |
| 16 | Ruota di grande mediana | Great wheel | Roue de grande moyenne | 201/1 | 1 | ruotismo | 10 | `greatWheel` |
| 17 | Leva stop | Stop lever | Levier stop | 9433 | 1 | messa all'ora | 10 | `stopLever` |
| 18 | Ponte del bariletto, con pietre | Barrel bridge, jewelled | Pont de barillet, empierré | 106 | 1 | telaio | 10 | `barrelBridge` |
| 18-1 | Eccentrico dello scatto dei minuti | Eccentric of the minute counter jumper | Excentrique | 8407 | 1 | contatore minuti | 10 | `minuteJumperEccentric` |
| 19 | Ruota conduttrice del contatore dei minuti | Minute counter driving wheel, 30 min | Roue entraîneuse du compteur de minutes | 8062 | 1 | contatore minuti | 12 | `minuteDriver` |
| 20 | Molla del cricco | Click spring | Ressort de cliquet | 434 | 1 | carica | 12 | `clickSpring` |
| 21 | Ruota a corona | Crown wheel | Roue de couronne | 420 | 1 | carica | 12 | `crownWheel` |
| 22 | Nocciolo della ruota a corona | Crown wheel core | Noyau de roue de couronne | 423 | 1 | carica | 12 | `crownWheelCore` |
| 23 | Rocchetto | Ratchet wheel | Rochet | 415 | 1 | carica | 12 | `ratchetWheel` |
| 24 | Ancora | Pallet fork | Ancre | 710 | 1 | scappamento | 14 | `palletFork` |
| 25 | Ponte dell'ancora, con pietre | Pallet bridge, jewelled | Pont d'ancre, empierré | 125 | 1 | telaio | 14 | `palletBridge` |
| 26 | Bilanciere regolato | Timed balance | Balancier réglé | 721 | 1 | bilanciere | 14 | `balanceWheel` |
| 27 | Ponte del bilanciere, montato | Balance bridge, assembled | Pont de balancier, monté | (a) | 1 | telaio | 14 | (assieme) |
| 27-1 | Ponte del bilanciere | Balance bridge | Pont de balancier | 121/4 | 1 | telaio | 14 | `balanceBridge` |
| 27-2 | Portapitone | Stud support | Porte-piton | 375 | 1 | bilanciere | 14 | `studSupport` |
| 27-3 | Racchetta senza freccia, montata | Regulator without pointer, assembled | Raquette sans flèche, montée | 303/5 (b) | 1 | bilanciere | 14 | `regulator` |
| 27-4 | Freccia della racchetta | Regulator pointer | Flèche de raquette | 303/5 (b) | 1 | bilanciere | 14 | `regulatorPointer` |
| 27-5 | Correttore della racchetta | Regulator corrector | Correcteur de raquette | 358 | 1 | bilanciere | 14 | `regulatorCorrector` |
| 27-6 | Ammortizzatore superiore con pietra (Incabloc) | Upper jewelled shock absorber (Incabloc) | Amortisseur empierré de balancier, dessus | 3024 | 1 | bilanciere | 14 | `upperShock` |
| 28 | Scatto della camma | Cam jumper | Sautoir de came | 8356 | 1 | cronografo | 16 | `camJumper` |
| 29 | Camma del cronografo, montata | Chronograph cam, assembled | Came de chronographe, montée | 8171 | 1 | cronografo | 16 | `camAssembly` |
| 30 | Disimpegno | Detent | Détente | 8660 | 1 | contatore ore | 16 | `detentLever` |
| 31 | Ruota conduttrice del rocchetto | Ratchet wheel driving wheel | Roue entraîneuse de rochet | 1482 | 1 | carica automatica | 16 | `ratchetDriverWheel` |
| 32 | Molla-frizione della ruota del cronografo | Friction spring for chronograph wheel | Ressort-friction de roue de chronographe | 8290 | 1 | cronografo | 16 | `frictionSpring` |
| 33 | Leva di blocco (freno), montata | Lock (brake), assembled | Bloqueur, monté | 8200 | 1 | cronografo | 16 | `brakeLever` |
| 34 | Ponte del cronografo, con pietre | Chronograph bridge, jewelled | Pont de chronographe, empierré | 8500 | 1 | telaio | 18 | `chronoBridge` |
| 34-1 | Eccentrico di appoggio dell'innesto | Clutch banking eccentric | Excentrique | 8401 | 1 | cronografo | 18 | `clutchEccentric` |
| 34-2 | Cricco d'arresto | Stop click | Cliquet d'arrêt | 1428 | 1 | carica automatica | 18 | `stopClick` |
| 35 | Molla di comando | Operating lever spring | Ressort de commande | 8335 | 1 | cronografo | 18 | `operatingSpring` |
| 36 | Comando, 2 funzioni, montato | Operating lever, 2 functions, assembled | Commande, 2 fonctions, montée | 8139 (c) | 1 | cronografo | 18 | `operatingLever`, `reverserLever` |
| 37 | Ruota del cronografo, 60 s, 30 min | Chronograph wheel, 60 s, 30 min | Roue de chronographe 60 s, 30 min | 8000 | 1 | cronografo | 20 | `chronoWheel` |
| 38 | Ruota contatrice dei minuti, 30 min | Minute counting wheel, 30 min | Roue compteuse de minutes, 30 min | 8020 | 1 | contatore minuti | 20 | `minuteCounterWheel` |
| 39 | Pignone oscillante, 60 s | Oscillating pinion, 60 s | Pignon oscillant, 60 s | 8086 | 1 | cronografo | 20 | `oscillatingPinion` |
| 40 | Innesto, 60 s, 2 funzioni | Clutch, 60 s, 2 functions | Embrayage 60 s, 2 fonctions | 8080 | 1 | cronografo | 20 | `clutchLever` |
| 41 | Ruota di riduzione | Reduction wheel | Roue de réduction | 1481 | 1 | carica automatica | 20 | `reductionWheel` |
| 42 | Martello, montato | Hammer, assembled | Marteau, monté | 8220 | 1 | cronografo | 20 | `hammer`, `swingHammer` |
| 43 | Ruota d'inversione | Reversing wheel | Roue d'inversion | 1535 (c) | 1 | carica automatica | 20 | `reverserWheel` |
| 44 | Ponte del dispositivo automatico, con pietre | Automatic device bridge, jewelled | Pont du dispositif automatique, empierré | 1142 | 1 | telaio | 20 | `autoBridge` |
| 44-1 | Piede con vite, montato | Screw-foot, assembled | Pied-vis, monté | - (d) | 1 | telaio | 20 | (non modellato) |
| 45 | Molla del martello | Hammer spring | Ressort de marteau | 8350 | 1 | cronografo | 22 | `hammerSpring` |
| 46 | Scatto del contatore dei minuti | Minute counter jumper | Sautoir du compteur de minutes | 8270 | 1 | contatore minuti | 22 | `minuteJumper` |
| 47 | Molla dell'innesto | Clutch spring | Ressort d'embrayage | 8320 | 1 | cronografo | 22 | `clutchSpring` |
| 48 | Massa oscillante, montata | Oscillating weight, assembled | Masse oscillante, montée | 1143/1 | 1 | carica automatica | 24 | (assieme) |
| 48-1 | Massa oscillante | Oscillating weight | Masse oscillante | - (d) | 1 | carica automatica | 24 | `rotor` |
| 48-2 | Cuscinetto a sfere | Ball bearing | Roulement à billes | 1497 | 1 | carica automatica | 24 | `ballBearing` |
| 48-3 | Paletto della massa oscillante | Oscillating weight bolt | Verrou de masse oscillante | 1491 | 1 | carica automatica | 24 | `rotorBolt` |
| 49 | Pignone calzante conduttore, montato | Driving pinion, assembled | Chaussée entraîneuse, montée | 240 | 1 | minuteria | 26 | `drivingPinion` |
| 50 | Pignone calzante libero | Free cannon pinion | Chaussée libre | 243 | 1 | minuteria | 26 | `cannonPinion` |
| 51 | Ruota della minuteria | Minute wheel | Roue de minuterie | 260 | 1 | minuteria | 26 | `minuteWheel` |
| 52 | Ruota intermedia del datario | Intermediate date wheel | Roue intermédiaire de quantième | 2543 | 1 | calendario | 26 | `interDateWheel` |
| 53 | Ruota delle ore | Hour wheel | Roue des heures | 255 | 1 | minuteria | 26 | `hourWheel` |
| 54 | Ruota di azionamento datario e giorno | Day and date drive wheel | Roue entraîneuse quantième et jour | 2556 o 2560 (e) | 1 | calendario | 26 | `dayDriveWheel` |
| 55 | Ruota conduttrice dell'indicatore della data | Date indicator driving wheel | Roue entraîneuse de l'indicateur de quantième | 2556 o 2560 (e) | 1 | calendario | 26 | `dateDriveWheel` |
| 56 | Ruota contatrice delle ore | Hour counting wheel | Roue compteuse d'heures | 8600 | 1 | contatore ore | 28 | `hourClutchWheel`, `hourCounterArbor` |
| 57 | Comando del martello delle ore (serie) | Hour hammer operating lever (set) | Jeu commande + marteau heures | 8670 | 1 | contatore ore | 28 | `hourResetLever` |
| 58 | Martello delle ore (serie) | Hour hammer (set) | Jeu commande + marteau heures | 8680 (f) | 1 | contatore ore | 28 | `hourHammer` |
| 59 | Leva di blocco del contatore delle ore | Hour counter lock | Bloqueur du compteur d'heures | 8690 | 1 | contatore ore | 28 | `hourLock` |
| 60 | Molla del martello, 2 funzioni | Hammer spring, 2 functions | Ressort du marteau, 2 fonctions | 8730 | 1 | contatore ore | 28 | `hourSpring` |
| 61 | Tavola del calendario, montata | Calendar platform, assembled | Planche de calendrier, montée | 2551/1 | 1 | calendario | 28 | `calendarPlate` |
| 62 | Indicatore della data | Date indicator | Indicateur de quantième | 2557/1 | 1 | calendario | 30 | `dateDisc` |
| 63 | Scatto della data | Date jumper | Sautoir de quantième | 2576 | 1 | calendario | 30 | `dateJumper` |
| 64 | Scatto dei giorni | Day jumper | Sautoir des jours | 2577 | 1 | calendario | 30 | `dayJumper` |
| 65 | Molla degli scatti | Jumpers spring | Ressort des sautoirs | 2611 | 1 | calendario | 30 | `jumperSpring` |
| 66 | Placca di guardia dello scatto della data | Date jumper maintaining plate | Plaque de maintien du sautoir de quantième | 2595 | 1 | calendario | 30 | `jumperPlate` |
| 67 | Correttore doppio | Double corrector | Correcteur double | 2569 | 1 | calendario | 32 | `doubleCorrector` |
| 68 | Placca di guardia dell'indicatore della data | Date indicator maintaining plate | Plaque de maintien de l'indicateur de quantième | 2535 | 1 | calendario | 32 | `dateMaintainingPlate` |
| 69 | Indicatore dei giorni, montato | Day indicator, assembled | Indicateur du jour, monté | 2561/1 | 1 | calendario | 32 | `dayDisc` |
| 70 | Spessore dell'indicatore | Indicator distance piece | Entretoise de l'indicateur | 2753 | 1 | calendario | 4 (solo elenco) | (non modellato) |

Note sui numeri:

- (a) S5 non ha un numero separato per il ponte montato. S3 riporta 121 per l'assieme e 121/4 per il solo ponte.
- (b) In S5 la racchetta è una sola voce in due pezzi, 303/5. S3 riporta 307 e 300.
- (c) S3 riporta 8140 per il comando montato e 1488 per la ruota d'inversione.
- (d) Nessun numero nella colonna 7750 di S5. S3 riporta 1496 per 44-1 e 1143 per 48-1.
- (e) Incerto. S3 riporta 2556 alla posizione 54 e 2560 alla 55, con lo stesso nome. In S5, 2556 aziona la data e 2560 il giorno. S1 chiama la posizione 55 ruota della data, che sarebbe 2556. Il modello segue i nomi di S1 e le funzioni di S5: ruota della data 55 = 2556, ruota dei giorni 54 = 2560.
- (f) S3 ripete 8670 alle posizioni 57 e 58, perché ETA vende le due leve come serie unica. S5 elenca il martello delle ore a parte, come 8680.

## Viti

| Pos. | Fissa | Q.tà | N. | Pagina | Id modello |
| --- | --- | --- | --- | --- | --- |
| 900 | Massa oscillante (48) | 1 | 51143 | 24 | `rotorScrew` |
| 901 | Camma del cronografo (29) | 1 | 58171 | 16 | `camScrew` |
| 901 | Comando (36) | 1 | 58139 | 18 | `operatingLeverScrew` |
| 902 | Molla della bascula (7) | 1 | 5440 | 8 | `yokeSpringScrew` |
| 902 | Nocciolo della ruota a corona (22) | 2 | 5423 | 12 | `crownWheelCoreScrew1, 2` |
| 902 | Rocchetto (23) | 1 | 5415 | 12 | `ratchetScrew` |
| 902 | Tavola del calendario (61) | 3 | 52551 | 28 | `calendarPlateScrew1, 2, 3` |
| 903 | Ponte del bariletto (18) | 3 | 5106 | 10 | `barrelBridgeScrew1, 2, 3` |
| 903 | Ponte dell'ancora (25) | 2 | 5125 | 14 | `palletBridgeScrew1, 2` |
| 903 | Leva di blocco (33) | 1 | 58200 | 16 | `brakeScrew` |
| 903 | Ponte del cronografo (34) | 2 | 58500 | 18 | `chronoBridgeScrew1, 2` |
| 903 | Ponte del dispositivo automatico (44) | 3 | 51142 | 20 | `autoBridgeScrew1, 2, 3` |
| 903 | Scatto del contatore dei minuti (46) | 1 | 58270 | 22 | `minuteJumperScrew` |
| 904 | Ponte del bilanciere (27) | 1 | 5121 | 14 | `balanceBridgeScrew` |
| 905 | Placca dello scatto della data (66) | 2 (g) | 52595 | 30 | `jumperPlateScrew1, 2` |
| 905 | Placca dell'indicatore della data (68) | 1 (g) | 52535 | 32 | `dateMaintainingPlateScrew` |
| 906 | Scatto del tiretto (11) | 2 | 5445 | 8 | `settingLeverJumperScrew1, 2` |

Totale: 28 viti. (g) L'elenco di S1 p.4 indica una vite per la placca 66 e due per la 68. Gli esplosi di p.30 e p.32 mostrano il contrario, e così S5 p.5. Il modello segue gli esplosi.

## Pezzi senza una posizione propria

Questi pezzi si trovano dentro gli assiemi elencati sopra. S1 non li elenca a parte.

| Pezzo | N. (S5) | Dentro | Id modello |
| --- | --- | --- | --- |
| tamburo e coperchio del bariletto | 182 | 12 | `barrelDrum`, `barrelLid` |
| albero del bariletto | 195 | 12 | `barrelArbor` |
| molla motrice con briglia scorrevole | 771 | 12 | `mainspring` |
| asse dell'ancora | 714 | 24 | (in palletFork) |
| asse del bilanciere | 728 | 26 | `balanceStaff` |
| doppio disco | 730 | 26 | `rollerTable` |
| leva di azzeramento (pulsante inferiore), 31 in S6 | - | 18 | `resetLever` |
| invertitore, 29 in S6 | - | 36 | `reverserLever` |
| doppio martello autoallineante, 8 in S6 | - | 42 | `swingHammer` |
| tubo centrale | 161 | 1 | `centreTube` |

La leva di azzeramento non ha una posizione in S1 né un numero in S5, quindi nel modello il suo codice è vuoto. I disegni del ponte del bariletto (S1 p.11, S2 p.6) la mostrano montata su quel ponte.

Altri pezzi registrati senza posizione: `palletStoneEntry`, `palletStoneExit`, `impulseJewel`, `hairspring`, `stud` (dentro 24 e 26) e 17 pezzi con rubini chiamati `jewel...`. Con i rubini compresi in altri pezzi formano i 25 rubini di ETA; la loro distribuzione è ricostruita.

Dieci pezzi sono dimostrativi e non fanno parte del movimento fornito: `dial`, sei sfere (`hourHand`, `minuteHand`, `smallSecondHand`, `chronoSecondHand`, `minuteCounterHand`, `hourCounterHand`), `crown`, `pusherStart` e `pusherReset`.

## Esclusioni dichiarate

| Pos. | Pezzo | Motivo |
| --- | --- | --- |
| 27, 48 | ponte del bilanciere montato, massa oscillante montata | non sono pezzi separati; i loro componenti sono modellati |
| 44-1 | piede con vite del ponte della carica automatica | non modellato; non influisce sul funzionamento |
| 70 | spessore dell'indicatore | non modellato; S1 lo elenca senza mostrare dove va |
| 166, 5166 (S5) | bride d'incassatura e loro viti | assenti dall'elenco di S1 |

Ogni altra posizione di S1 p.3-5 ha almeno un pezzo. Il controllo è stato fatto confrontando le posizioni scritte in `components.ts` con l'elenco.
