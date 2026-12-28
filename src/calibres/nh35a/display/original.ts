import type { ComponentDef } from '../../../data/types';
import { dialText } from '../../../materials/Decals';
import { logoFinish } from '../../../materials/LogoFinish';
import type { DisplayDesign, Pieces } from '../../common/display';
import { text } from '../../common/register';
import { DRAWN } from '../data/mount';
import { createDial, createHand } from './dialParts';
import register from './original.json';

const hand = (kind: Parameters<typeof createHand>[0]): Pieces => {
  const { body, lume } = createHand(kind);
  return [{ geometry: body }, lume && { geometry: lume, material: 'lume' }];
};

/** Blue sports dial after the reference photograph, luminous markers and pencil hands. */
export const original: DisplayDesign = {
  id: 'original', name: text('Blue diver', 'Diver blu'),
  register: register as unknown as ComponentDef[],
  build() {
    const { plate, frames, lume, track, logo } = createDial();
    const { textWidth, textY } = DRAWN.dial;
    return {
      dial: [
        { geometry: plate }, { geometry: frames, material: 'hand' }, { geometry: lume, material: 'lume' }, { geometry: track, material: 'dateWhite' }, { geometry: logo, material: logoFinish('white') },
        dialText('AUTOMATIC', textWidth, textY, DRAWN.levels.dial[1]),
      ],
      hands: { hourHand: hand('hour'), minuteHand: hand('minute'), secondHand: hand('second') },
    };
  },
};
