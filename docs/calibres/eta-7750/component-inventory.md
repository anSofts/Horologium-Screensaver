# ETA/Valjoux 7750: component inventory

**English** | [Italiano](../../it/calibres/eta-7750/component-inventory.md)

Not an official ETA or Swatch Group document. The list follows the spare parts list of S1 p.3-5 (CT 7750 FDE 465595 19). It contains 70 positions, 15 sub-positions and 7 screw types.

- **No.**: historic part number, 7750 column of S5 p.2-5. The link between position and number was checked against S3 p.3-5, which prints both.
- **Qty**: S1 prints a quantity only for position 1-1 and for the screws. For the other parts, one is implied.
- **Page**: exploded view in S1.
- **Model id**: name of the part in `src/calibres/eta7750/data/components.ts`, which registers 152 parts.
- English and French names follow S1, with small corrections. Italian names in the Italian version follow S3.

## Parts

| Pos. | English | Italian | French | No. | Qty | Subsystem | Page | Model id |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Main plate, assembled | Platina, montata | Platine, montée | 100 | 1 | frame | 6 | `mainPlate` |
| 1-1 | Dial fastener | Fermaquadrante | Fixateur de cadran | 144 | 2 | frame | 6 | `dialFastener1`, `dialFastener2` |
| 1-2 | Lower jewelled shock absorber (Incabloc) | Ammortizzatore inferiore con pietra (Incabloc) | Amortisseur empierré de balancier, dessous | 3025 | 1 | balance | 6 | `lowerShock` |
| 2 | Winding pinion | Pignone di carica | Pignon de remontoir | 410 | 1 | keyless works | 6 | `windingPinion` |
| 3 | Sliding pinion | Pignone scorrevole | Pignon coulant | 407 | 1 | keyless works | 6 | `slidingPinion` |
| 4 | Winding stem | Albero di carica | Tige de remontoir | 401 | 1 | keyless works | 6 | `stem` |
| 5 | Setting lever, assembled | Tiretto, montato | Tirette, montée | 443/1 | 1 | keyless works | 8 | `settingLever` |
| 6 | Yoke | Bascula del pignone scorrevole | Bascule de pignon coulant | 435 | 1 | keyless works | 8 | `yoke` |
| 7 | Yoke spring | Molla della bascula | Ressort de bascule | 440 | 1 | keyless works | 8 | `yokeSpring` |
| 8 | Rocking bar, assembled | Bascula del rinvio, montata | Bascule de renvoi, montée | 437 | 1 | keyless works | 8 | `rockingBar` |
| 9 | Time setting gear | Rinvio di messa all'ora | Renvoi de mise à l'heure | 450 | 1 | keyless works | 8 | `settingWheel` |
| 10 | Intermediate setting wheel, assembled | Rinvio intermedio, montato | Renvoi intermédiaire, monté | 453 | 1 | keyless works | 8 | `settingIntermediate` |
| 11 | Setting lever jumper | Scatto del tiretto | Sautoir de tirette | 445 | 1 | keyless works | 8 | `settingLeverJumper` |
| 12 | Movement barrel complete | Bariletto completo | Barillet complet de mouvement | 180/1 | 1 | going train | 10 | (assembly) |
| 13 | Escape wheel | Ruota di scappamento | Roue d'échappement | 705 | 1 | escapement | 10 | `escapeWheel` |
| 14 | Second wheel | Ruota dei secondi | Roue de seconde | 224 | 1 | going train | 10 | `secondsWheel` |
| 15 | Third wheel | Ruota mediana | Roue moyenne | 210 | 1 | going train | 10 | `thirdWheel` |
| 16 | Great wheel | Ruota di grande mediana | Roue de grande moyenne | 201/1 | 1 | going train | 10 | `greatWheel` |
| 17 | Stop lever | Leva stop | Levier stop | 9433 | 1 | keyless works | 10 | `stopLever` |
| 18 | Barrel bridge, jewelled | Ponte del bariletto, con pietre | Pont de barillet, empierré | 106 | 1 | frame | 10 | `barrelBridge` |
| 18-1 | Eccentric of the minute counter jumper | Eccentrico dello scatto dei minuti | Excentrique | 8407 | 1 | minute counter | 10 | `minuteJumperEccentric` |
| 19 | Minute counter driving wheel, 30 min | Ruota conduttrice del contatore dei minuti | Roue entraîneuse du compteur de minutes | 8062 | 1 | minute counter | 12 | `minuteDriver` |
| 20 | Click spring | Molla del cricco | Ressort de cliquet | 434 | 1 | winding | 12 | `clickSpring` |
| 21 | Crown wheel | Ruota a corona | Roue de couronne | 420 | 1 | winding | 12 | `crownWheel` |
| 22 | Crown wheel core | Nocciolo della ruota a corona | Noyau de roue de couronne | 423 | 1 | winding | 12 | `crownWheelCore` |
| 23 | Ratchet wheel | Rocchetto | Rochet | 415 | 1 | winding | 12 | `ratchetWheel` |
| 24 | Pallet fork | Ancora | Ancre | 710 | 1 | escapement | 14 | `palletFork` |
| 25 | Pallet bridge, jewelled | Ponte dell'ancora, con pietre | Pont d'ancre, empierré | 125 | 1 | frame | 14 | `palletBridge` |
| 26 | Timed balance | Bilanciere regolato | Balancier réglé | 721 | 1 | balance | 14 | `balanceWheel` |
| 27 | Balance bridge, assembled | Ponte del bilanciere, montato | Pont de balancier, monté | (a) | 1 | frame | 14 | (assembly) |
| 27-1 | Balance bridge | Ponte del bilanciere | Pont de balancier | 121/4 | 1 | frame | 14 | `balanceBridge` |
| 27-2 | Stud support | Portapitone | Porte-piton | 375 | 1 | balance | 14 | `studSupport` |
| 27-3 | Regulator without pointer, assembled | Racchetta senza freccia, montata | Raquette sans flèche, montée | 303/5 (b) | 1 | balance | 14 | `regulator` |
| 27-4 | Regulator pointer | Freccia della racchetta | Flèche de raquette | 303/5 (b) | 1 | balance | 14 | `regulatorPointer` |
| 27-5 | Regulator corrector | Correttore della racchetta | Correcteur de raquette | 358 | 1 | balance | 14 | `regulatorCorrector` |
| 27-6 | Upper jewelled shock absorber (Incabloc) | Ammortizzatore superiore con pietra (Incabloc) | Amortisseur empierré de balancier, dessus | 3024 | 1 | balance | 14 | `upperShock` |
| 28 | Cam jumper | Scatto della camma | Sautoir de came | 8356 | 1 | chronograph | 16 | `camJumper` |
| 29 | Chronograph cam, assembled | Camma del cronografo, montata | Came de chronographe, montée | 8171 | 1 | chronograph | 16 | `camAssembly` |
| 30 | Detent | Disimpegno | Détente | 8660 | 1 | hour counter | 16 | `detentLever` |
| 31 | Ratchet wheel driving wheel | Ruota conduttrice del rocchetto | Roue entraîneuse de rochet | 1482 | 1 | automatic winding | 16 | `ratchetDriverWheel` |
| 32 | Friction spring for chronograph wheel | Molla-frizione della ruota del cronografo | Ressort-friction de roue de chronographe | 8290 | 1 | chronograph | 16 | `frictionSpring` |
| 33 | Lock (brake), assembled | Leva di blocco (freno), montata | Bloqueur, monté | 8200 | 1 | chronograph | 16 | `brakeLever` |
| 34 | Chronograph bridge, jewelled | Ponte del cronografo, con pietre | Pont de chronographe, empierré | 8500 | 1 | frame | 18 | `chronoBridge` |
| 34-1 | Clutch banking eccentric | Eccentrico di appoggio dell'innesto | Excentrique | 8401 | 1 | chronograph | 18 | `clutchEccentric` |
| 34-2 | Stop click | Cricco d'arresto | Cliquet d'arrêt | 1428 | 1 | automatic winding | 18 | `stopClick` |
| 35 | Operating lever spring | Molla di comando | Ressort de commande | 8335 | 1 | chronograph | 18 | `operatingSpring` |
| 36 | Operating lever, 2 functions, assembled | Comando, 2 funzioni, montato | Commande, 2 fonctions, montée | 8139 (c) | 1 | chronograph | 18 | `operatingLever`, `reverserLever` |
| 37 | Chronograph wheel, 60 s, 30 min | Ruota del cronografo, 60 s, 30 min | Roue de chronographe 60 s, 30 min | 8000 | 1 | chronograph | 20 | `chronoWheel` |
| 38 | Minute counting wheel, 30 min | Ruota contatrice dei minuti, 30 min | Roue compteuse de minutes, 30 min | 8020 | 1 | minute counter | 20 | `minuteCounterWheel` |
| 39 | Oscillating pinion, 60 s | Pignone oscillante, 60 s | Pignon oscillant, 60 s | 8086 | 1 | chronograph | 20 | `oscillatingPinion` |
| 40 | Clutch, 60 s, 2 functions | Innesto, 60 s, 2 funzioni | Embrayage 60 s, 2 fonctions | 8080 | 1 | chronograph | 20 | `clutchLever` |
| 41 | Reduction wheel | Ruota di riduzione | Roue de réduction | 1481 | 1 | automatic winding | 20 | `reductionWheel` |
| 42 | Hammer, assembled | Martello, montato | Marteau, monté | 8220 | 1 | chronograph | 20 | `hammer`, `swingHammer` |
| 43 | Reversing wheel | Ruota d'inversione | Roue d'inversion | 1535 (c) | 1 | automatic winding | 20 | `reverserWheel` |
| 44 | Automatic device bridge, jewelled | Ponte del dispositivo automatico, con pietre | Pont du dispositif automatique, empierré | 1142 | 1 | frame | 20 | `autoBridge` |
| 44-1 | Screw-foot, assembled | Piede con vite, montato | Pied-vis, monté | - (d) | 1 | frame | 20 | (not modelled) |
| 45 | Hammer spring | Molla del martello | Ressort de marteau | 8350 | 1 | chronograph | 22 | `hammerSpring` |
| 46 | Minute counter jumper | Scatto del contatore dei minuti | Sautoir du compteur de minutes | 8270 | 1 | minute counter | 22 | `minuteJumper` |
| 47 | Clutch spring | Molla dell'innesto | Ressort d'embrayage | 8320 | 1 | chronograph | 22 | `clutchSpring` |
| 48 | Oscillating weight, assembled | Massa oscillante, montata | Masse oscillante, montée | 1143/1 | 1 | automatic winding | 24 | (assembly) |
| 48-1 | Oscillating weight | Massa oscillante | Masse oscillante | - (d) | 1 | automatic winding | 24 | `rotor` |
| 48-2 | Ball bearing | Cuscinetto a sfere | Roulement à billes | 1497 | 1 | automatic winding | 24 | `ballBearing` |
| 48-3 | Oscillating weight bolt | Paletto della massa oscillante | Verrou de masse oscillante | 1491 | 1 | automatic winding | 24 | `rotorBolt` |
| 49 | Driving pinion, assembled | Pignone calzante conduttore, montato | Chaussée entraîneuse, montée | 240 | 1 | motion work | 26 | `drivingPinion` |
| 50 | Free cannon pinion | Pignone calzante libero | Chaussée libre | 243 | 1 | motion work | 26 | `cannonPinion` |
| 51 | Minute wheel | Ruota della minuteria | Roue de minuterie | 260 | 1 | motion work | 26 | `minuteWheel` |
| 52 | Intermediate date wheel | Ruota intermedia del datario | Roue intermédiaire de quantième | 2543 | 1 | calendar | 26 | `interDateWheel` |
| 53 | Hour wheel | Ruota delle ore | Roue des heures | 255 | 1 | motion work | 26 | `hourWheel` |
| 54 | Day and date drive wheel | Ruota di azionamento datario e giorno | Roue entraîneuse quantième et jour | 2556 or 2560 (e) | 1 | calendar | 26 | `dayDriveWheel` |
| 55 | Date indicator driving wheel | Ruota conduttrice dell'indicatore della data | Roue entraîneuse de l'indicateur de quantième | 2556 or 2560 (e) | 1 | calendar | 26 | `dateDriveWheel` |
| 56 | Hour counting wheel | Ruota contatrice delle ore | Roue compteuse d'heures | 8600 | 1 | hour counter | 28 | `hourClutchWheel`, `hourCounterArbor` |
| 57 | Hour hammer operating lever (set) | Comando del martello delle ore (serie) | Jeu commande + marteau heures | 8670 | 1 | hour counter | 28 | `hourResetLever` |
| 58 | Hour hammer (set) | Martello delle ore (serie) | Jeu commande + marteau heures | 8680 (f) | 1 | hour counter | 28 | `hourHammer` |
| 59 | Hour counter lock | Leva di blocco del contatore delle ore | Bloqueur du compteur d'heures | 8690 | 1 | hour counter | 28 | `hourLock` |
| 60 | Hammer spring, 2 functions | Molla del martello, 2 funzioni | Ressort du marteau, 2 fonctions | 8730 | 1 | hour counter | 28 | `hourSpring` |
| 61 | Calendar platform, assembled | Tavola del calendario, montata | Planche de calendrier, montée | 2551/1 | 1 | calendar | 28 | `calendarPlate` |
| 62 | Date indicator | Indicatore della data | Indicateur de quantième | 2557/1 | 1 | calendar | 30 | `dateDisc` |
| 63 | Date jumper | Scatto della data | Sautoir de quantième | 2576 | 1 | calendar | 30 | `dateJumper` |
| 64 | Day jumper | Scatto dei giorni | Sautoir des jours | 2577 | 1 | calendar | 30 | `dayJumper` |
| 65 | Jumpers spring | Molla degli scatti | Ressort des sautoirs | 2611 | 1 | calendar | 30 | `jumperSpring` |
| 66 | Date jumper maintaining plate | Placca di guardia dello scatto della data | Plaque de maintien du sautoir de quantième | 2595 | 1 | calendar | 30 | `jumperPlate` |
| 67 | Double corrector | Correttore doppio | Correcteur double | 2569 | 1 | calendar | 32 | `doubleCorrector` |
| 68 | Date indicator maintaining plate | Placca di guardia dell'indicatore della data | Plaque de maintien de l'indicateur de quantième | 2535 | 1 | calendar | 32 | `dateMaintainingPlate` |
| 69 | Day indicator, assembled | Indicatore dei giorni, montato | Indicateur du jour, monté | 2561/1 | 1 | calendar | 32 | `dayDisc` |
| 70 | Indicator distance piece | Spessore dell'indicatore | Entretoise de l'indicateur | 2753 | 1 | calendar | 4 (list only) | (not modelled) |

Notes on the numbers:

- (a) S5 has no separate number for the assembled bridge. S3 prints 121 for it and 121/4 for the bare bridge.
- (b) In S5 the regulator is one item in two pieces, 303/5. S3 prints 307 and 300.
- (c) S3 prints 8140 for the assembled operating lever and 1488 for the reversing wheel.
- (d) No number in the 7750 column of S5. S3 prints 1496 for 44-1 and 1143 for 48-1.
- (e) Uncertain. S3 prints 2556 at position 54 and 2560 at position 55, with the same name. In S5, 2556 drives the date and 2560 drives the day. S1 names position 55 as the date wheel, which would be 2556. The model follows the names in S1 and the functions in S5: date wheel 55 = 2556, day wheel 54 = 2560.
- (f) S3 repeats 8670 at positions 57 and 58, because ETA sells the two levers as one set. S5 lists the hour hammer separately as 8680.

## Screws

| Pos. | Fixes | Qty | No. | Page | Model id |
| --- | --- | --- | --- | --- | --- |
| 900 | Oscillating weight (48) | 1 | 51143 | 24 | `rotorScrew` |
| 901 | Chronograph cam (29) | 1 | 58171 | 16 | `camScrew` |
| 901 | Operating lever (36) | 1 | 58139 | 18 | `operatingLeverScrew` |
| 902 | Yoke spring (7) | 1 | 5440 | 8 | `yokeSpringScrew` |
| 902 | Crown wheel core (22) | 2 | 5423 | 12 | `crownWheelCoreScrew1, 2` |
| 902 | Ratchet wheel (23) | 1 | 5415 | 12 | `ratchetScrew` |
| 902 | Calendar platform (61) | 3 | 52551 | 28 | `calendarPlateScrew1, 2, 3` |
| 903 | Barrel bridge (18) | 3 | 5106 | 10 | `barrelBridgeScrew1, 2, 3` |
| 903 | Pallet bridge (25) | 2 | 5125 | 14 | `palletBridgeScrew1, 2` |
| 903 | Lock (33) | 1 | 58200 | 16 | `brakeScrew` |
| 903 | Chronograph bridge (34) | 2 | 58500 | 18 | `chronoBridgeScrew1, 2` |
| 903 | Automatic device bridge (44) | 3 | 51142 | 20 | `autoBridgeScrew1, 2, 3` |
| 903 | Minute counter jumper (46) | 1 | 58270 | 22 | `minuteJumperScrew` |
| 904 | Balance bridge (27) | 1 | 5121 | 14 | `balanceBridgeScrew` |
| 905 | Date jumper plate (66) | 2 (g) | 52595 | 30 | `jumperPlateScrew1, 2` |
| 905 | Date indicator plate (68) | 1 (g) | 52535 | 32 | `dateMaintainingPlateScrew` |
| 906 | Setting lever jumper (11) | 2 | 5445 | 8 | `settingLeverJumperScrew1, 2` |

Total: 28 screws. (g) The list in S1 p.4 prints one screw for plate 66 and two for plate 68. The exploded views on p.30 and p.32 show the opposite, and so does S5 p.5. The model follows the exploded views.

## Parts without a position of their own

These parts exist inside the assemblies above. S1 does not list them separately.

| Part | No. (S5) | Inside | Model id |
| --- | --- | --- | --- |
| barrel drum and cover | 182 | 12 | `barrelDrum`, `barrelLid` |
| barrel arbor | 195 | 12 | `barrelArbor` |
| mainspring with sliding attachment | 771 | 12 | `mainspring` |
| pallet staff | 714 | 24 | (in palletFork) |
| balance staff | 728 | 26 | `balanceStaff` |
| double roller | 730 | 26 | `rollerTable` |
| reset lever (lower pusher), 31 in S6 | - | 18 | `resetLever` |
| reverser (wig-wag), 29 in S6 | - | 36 | `reverserLever` |
| double self-aligning hammer, 8 in S6 | - | 42 | `swingHammer` |
| centre tube | 161 | 1 | `centreTube` |

The reset lever has no position in S1 and no number in S5, so its code in the model is empty. The drawings of the barrel bridge (S1 p.11, S2 p.6) show it mounted on that bridge.

Other registered parts without a position: `palletStoneEntry`, `palletStoneExit`, `impulseJewel`, `hairspring`, `stud` (inside 24 and 26), and 17 jewel parts named `jewel...`. Together with the jewels inside other parts they make the 25 jewels of ETA; their distribution is reconstructed.

Ten parts are for demonstration and do not belong to the supplied movement: `dial`, six hands (`hourHand`, `minuteHand`, `smallSecondHand`, `chronoSecondHand`, `minuteCounterHand`, `hourCounterHand`), `crown`, `pusherStart` and `pusherReset`.

## Declared exclusions

| Pos. | Part | Reason |
| --- | --- | --- |
| 27, 48 | assembled balance bridge, assembled oscillating weight | not separate parts; their components are modelled |
| 44-1 | screw-foot of the automatic device bridge | not modelled; it does not affect the working of the mechanism |
| 70 | indicator distance piece | not modelled; S1 lists it without showing where it goes |
| 166, 5166 (S5) | casing clamps and their screws | not in the list of S1 |

Every other position of S1 p.3-5 has at least one part. This was checked by comparing the positions written in `components.ts` with the list.
