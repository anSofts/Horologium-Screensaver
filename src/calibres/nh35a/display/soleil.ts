import type { ComponentDef } from '../../../data/types';
import { dialText } from '../../../materials/Decals';
import { logoFinish } from '../../../materials/LogoFinish';
import type { DisplayDesign, Pieces } from '../../common/display';
import { text } from '../../common/register';
import { DRAWN } from '../data/mount';
import { createSoleilDial, createSoleilHand, edgeShade } from './soleilParts';
import register from './soleil.json';

/** The metal comes first and the lume second: the screensaver repaints them by their place. */
const hand = (kind: Parameters<typeof createSoleilHand>[0]): Pieces => {
  const { polished, lume, brushed } = createSoleilHand(kind);
  return [{ geometry: polished }, lume && { geometry: lume, material: 'lumeSoft' }, brushed && { geometry: brushed, material: 'handSatin' }];
};

/** Petrol sunburst diver with applied markers and faceted hands. */
export const soleil: DisplayDesign = {
  id: 'soleil', name: text('Petrol sunburst diver', 'Diver soleil petrolio'),
  register: register as unknown as ComponentDef[],
  build() {
    const { plate, chamfers, tops, lume, track, logo } = createSoleilDial();
    const { textWidth, textY } = DRAWN.dial;
    return {
      dial: [
        // The plate comes first: the screensaver repaints it.
        { geometry: plate }, { geometry: chamfers, material: 'polished' }, { geometry: tops, material: 'indexSatin' }, { geometry: lume, material: 'lumeSoft' },
        { geometry: track, material: 'dateWhite' }, { geometry: logo, material: logoFinish('white') },
        edgeShade(), dialText('AUTOMATIC', textWidth, textY, DRAWN.levels.dial[1]),
      ],
      hands: { hourHand: hand('hour'), minuteHand: hand('minute'), secondHand: hand('second') },
    };
  },
};
