import { AXES, CAGE_RADII } from '../calibres/breguet569/data/layout';
import { Breguet569Engine } from '../calibres/breguet569/simulation/Breguet569Engine';
import { Breguet569Movement } from '../calibres/breguet569/movement/Breguet569Movement';
import { SharedCivilDrive } from './civil-clock';
import { frontModel } from './front';
import { MODES } from './modes';
import type { Calibre } from './registry';

/**
 * Parts that the plate, the dial or another part covers from this side at any moment: without them the picture is the same to
 * the pixel, shadows included, and a third of the triangles is saved. Those that ride on the cage are always drawn.
 */
export const COVERED: readonly string[] = `
  largeWheelBridge windingBridge mainspringUpper mainspringLower springDivider fuseeCarrier fuseePlanet windingWheel windingIntermediate fuseeRatchet
  fuseeClick fuseeClickSpring drumRatchet drumClick drumClickSpring reservePlanets largeWheel windingPinion slidingPinion settingLever
  settingLeverJumper yoke yokeSpring settingWheel1 settingWheel2 settingWheel4 settingWheel5 settingPillar motionCover minuteWheel hourWheel
  jewelSecondUpper jewelLargeLower jewelLargeUpper jewelCannonLower jewelCannonUpper jewelFuseeLower jewelDrumLower jewelSetting2Lower
  jewelSetting2Upper jewelSetting3Upper jewelSetting4Lower jewelSetting4Upper jewelSetting5Lower jewelSetting5Upper jewelSettingPillarLower
  jewelSettingPillarUpper jewelConeUpper jewelConeLower jewelGreatWheel jewelPlanetUpper jewelPlanetLower jewelFuseePad1 jewelFuseePad2 jewelFuseePad3
  jewelDrumLidLower motionCoverScrew1 motionCoverScrew2 drumLidLowerScrew1 drumLidLowerScrew2 drumLidLowerScrew3 fuseeRingScrew1 fuseeRingScrew2
  fuseeRingScrew3 greatWheelScrew1 greatWheelScrew2 secondWheelBridgeScrew largeWheelBridgeScrew settingBridgeScrew keylessBridgeScrew1
  keylessBridgeScrew2 fuseeRatchetScrew drumRatchetScrew fuseeClickScrew drumClickScrew drumClickSpringScrew yokeSpringScrew settingLeverJumperScrew
  setting1Screw1 setting1Screw2 windingWheelScrew windingIntermediateScrew
`.trim().split(/\s+/);

/** Half the side of the picture, mm. */
const HALF = 18.2;
/** Square round the cage of the tourbillon, 0.15 mm wider than its ring. */
const LIVELY = {
  x: (HALF + AXES.cage[0] - CAGE_RADII.ring - 0.15) / (2 * HALF),
  y: (HALF - AXES.cage[1] - CAGE_RADII.ring - 0.15) / (2 * HALF),
  size: (2 * (CAGE_RADII.ring + 0.15)) / (2 * HALF),
};

/** Everything is on show on the dial side: small dial, fusee and chain, and the cage that turns once a minute. */
export const breguet569Saver: Calibre = {
  id: 'Breguet 569', calendar: false, modes: MODES, rightExtension: 0.2, lively: LIVELY,
  create(c, canvas, aux) {
    const drive = new SharedCivilDrive(new Breguet569Engine());
    return frontModel(c, canvas, aux, {
      radius: HALF, aspect: 1.2,
      build: (library) => Breguet569Movement.create(drive.engine, library),
      sample: (now, ms) => drive.sample(now, ms),
      covered: new Set(COVERED),
      // The dial is small: what covers the movement is the plate.
      clear: ['mainPlate'],
    });
  },
};
