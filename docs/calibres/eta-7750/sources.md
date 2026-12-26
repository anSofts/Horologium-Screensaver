# ETA/Valjoux 7750: sources

**English** | [Italiano](../../it/calibres/eta-7750/sources.md)

This is not an official ETA or Swatch Group document. It explains how a teaching model was built. It is not a repair instruction.

**Adopted revision:** technical communication CT 7750 FDE 465595 **19**, 24.11.2026 (S1). The other documents are used only for cross-checks and to fill gaps.

No third-party PDF, photograph or vector drawing is in this repository. The project contains only its own code, numbers and outlines redrawn by hand. ETA's documents remain the property of ETA SA. Patent US 3,890,779 (S6) is expired.

## Primary sources

| Id | Document | Maker | Revision, date | Pages used | Taken from it |
| --- | --- | --- | --- | --- | --- |
| S1 | [Technical communication 7750, FR/DE/EN](https://shopb2b.eta.ch/technicaldocuments/index/pdf/id/2081/) | ETA SA | CT 7750 FDE 465595 19, 24.11.2026, 44 p. | 1; 3-5; 6-33; 34; 37-38; 39-41 | specifications, parts list, exploded views, tooth counts, functions, adjustment of the chronograph |
| S2 | [Technical communication 7750, FR/DE/EN](https://www.om-mechanics.com/brochures/ETA%207750.pdf) (copy on a dealer site) | ETA SA | CT 7750 FDE 465595 09, 23.08.2011, 24 p. | 1; 6-7; 20-22; 23 | plan views of the parts, axis positions, drawing Z0048782 version 05 (hand-fitting heights) |
| S3 | [Technical communication 7750, EN/ES/IT](https://icaos.it/wp-content/uploads/2012/05/7750ita.pdf) (copy on a third-party site) | ETA SA | CT 7750 ESI 465853 08, 25.01.2011 | 1; 3-5 | Italian names, historic number of each position |
| S4 | [Technical communication 7750, EN/ES/IT](https://irp.cdn-website.com/2e7e368f/files/uploaded/7750_tech_communication_EN_IT_ES.pdf) (copy on a third-party site) | ETA SA | CT 7750 ESI 465853 16, 13.08.2019 | 1 | cross-check of the specifications |
| S5 | [Technical communication 7750-7765](https://www.watchmaterial.com/content/eta_7750-7765.pdf) (copy on a dealer site) | ETA SA | 299 555, 25.09.2003, 32 p. | 1; 2-5; 21; 23-24 | historic numbers (7750 column only), parts inside the assemblies, minute-counter adjustment |
| S6 | [US patent 3,890,779, "Chronograph watch"](https://patents.google.com/patent/US3890779A/en) | E. Capt and G. Gander, for Valjoux SA | priority CH 5000/73, 6 April 1973; filed 4 April 1974; granted 24 June 1975; expired | text, fig. 1-6 | causal sequence, lever outlines, order of the layers |

## Secondary sources

| Id | Document | Taken from it | Reliability |
| --- | --- | --- | --- |
| S7 | [W. Odets, "The Valjoux 7750 Chronograph", parts 1 and 2, TimeZone](https://www.minus4plus6.com/pdf/TheValjoux7750Chronograph.pdf) (print of 21.02.2010) | the ratchet winds clockwise seen from the caseback; one-way winding; early versions | good photographs, one error on the lower pusher |
| S8 | [swissworldwatches.com, 7750 history](http://www.swissworldwatches.com/valjoux-history-7750.html) | direction of the quick correction; rotor direction | enthusiast page, no document quoted |
| S9 | [ETA portal, 7750 page](https://portal.eta.ch/en/7750-7750-5.html) | one-way automatic winding, 54 h typical, 25 jewels, slow-switching calendar | maker's page; read as a page summary |
| S10 | [LIV, 7750 winder guide](https://www.livwatches.com/blogs/stories/liv-7750-winder-guide) | winds clockwise seen from the caseback; 800 turns per day | brand page; the number is a winder setting, not an ETA value |
| S11 | [Caliber Corner, 7750](https://calibercorner.com/eta-valjoux-caliber-7750/) | rotor winds clockwise only; 48 h; 49°; early models at 21,600 | database |
| S12 | [Monochrome, 50 years of the 7750](https://monochrome-watches.com/valjoux-7750-chronograph-history-50-years-technical-explanation-evolution-clones-in-depth-review) | early plastic parts, 17 then 25 jewels, about 45 h | magazine |
| S13 | [Ranfft, ETA 7750](https://ranfft.org/caliber/11412-ETA-7750) | 42 h; 49° | database; origin of the data not stated |

S8 to S13 were read through a page-reading tool that summarises the text. They support no geometry.

A document on cousinsuk.com refused access (HTTP 403). The refusal was respected and the document was not used.

## Contradictions and choices

| Topic | What the sources say | Choice |
| --- | --- | --- |
| Teeth of the going train | The operating scheme (S1 p.37-38, S5 p.21) draws **84** teeth on the barrel and on the great, third and seconds wheels, and 8 leaves on the escape pinion. S1 marks it "non contractual picture". The part drawings of S1 p.10-11 give 102, 72, 75 and 120. | Part drawings. A train of equal 84-tooth wheels does not give 28,800 vibrations per hour with the seconds wheel at one turn per minute. |
| Teeth of the chronograph wheel | **200** in S1 p.37 and p.39; **72** in S1 p.41, S2 p.20-21 and S5 p.23-24; **180** in S5 p.21. | 200. It is the only one of the three that gives one turn per minute with pinions of 15 and 25. |
| Lower pusher | S7 says that it stops the chronograph. S1 p.34, S2 p.22 and S6 say that the upper pusher starts and stops, and the lower one resets. | S1, S2, S6. |
| Hours without quick correction | 20:00-02:00 in S1 p.34, S2 p.22, S3, S4. 19:00-03:00 in S8. Oris gives [21:00-03:00](https://helpcenter.oris.ch/hc/en-gb/articles/24706316344849) in a general instruction, not specific to this calibre. | 20:00-02:00. |
| Power reserve | S1: 48 h minimum, 54 h typical. S2, S3, S4: a single value of 48 h, not marked as minimum. S5 gives no value. Secondary: about 45 h (S12), 42 h (S13). | 54 h typical, 48 h minimum. No ETA document consulted gives 42-46 h. |
| Jewels | 25 in S1, S2, S3 and S4 p.1. The bridge drawn in S2 p.6 is engraved "28 jewels, twenty-eight"; the bridge in S1 p.11 is engraved "25 jewels, twenty-five". | 25. The engraving in S2 is probably artwork of another version; no source explains it. |
| Early versions | S7: 21,600 and 28,800 versions, 17 jewels at first. S8, S12: 17 jewels at first, then 25. | Not modelled. |
| Lock of the hour counter | S6: a shoe that rubs on a smooth disc. S1 p.28 detail A: the disc has fine teeth on its rim. S12: the early lever was plastic and engages a toothed wheel. | Function as in S6. The toothed rim belongs to the current version. |
| Screws of the calendar plates (905) | S1 p.4: one for plate 66, two for plate 68. The exploded views show two on 66 (p.30) and one on 68 (p.32). S5 p.5 also gives two (52595) and one (52535). | Two on 66, one on 68. |
| Wheels 54 and 55 | S3: 54 = 2556 and 55 = 2560, both with the same name. S1: 54 = day and date drive wheel, 55 = date indicator driving wheel. In S5, 2556 is the date wheel and 2560 the day wheel. | The number of each position is left uncertain. |
| Number of the operating lever | 8139 in S5, 8140 in S3 (assembled lever). | Both are quoted. |
| Number of the reversing wheel | 1535 in S5, 1488 in S3. | Both are quoted. |
| Winding direction of the rotor | S7 (from the ratchet), S10 and S11: clockwise from the caseback. S8: anticlockwise seen from the dial. | The two statements agree. |

## Not found

- An ETA table of tooth numbers.
- Dimensioned drawings of single parts, apart from the hand-fitting drawing.
- An ETA value for turns per day, for the escapement angles or for the balance diameter.
- A documented 7750 variant with ceramic parts.
