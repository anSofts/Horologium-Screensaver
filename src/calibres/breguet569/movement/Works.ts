import { createJewel } from '../../../geometry/JewelFactory';
import { logoFinish } from '../../../materials/LogoFinish';
import { JEWELS, KEYLESS, PLATE_FACE, STEM_TRAVEL, zOf } from '../data/layout';
import { SCREWS } from '../data/screws';
import { dial, hourHand, minuteHand } from '../geometry/dialParts';
import { cageBridge, cageBridgeSetting, dialBridge, keylessBridge, largeWheelBridge, mainPlate, motionCover, secondWheelBridge, windingBridge } from '../geometry/plates';
import {
  arborBetween, cannonArbor, cannonPipe, crown, hourPipe, largeWindows, PIPES, secondWindows, settingLever, settingLeverJumper, settingPillar, slidingPinion, stem, windingPinion, yoke, yokeSpring,
} from '../geometry/trainParts';
import type { Breguet569Context } from './Context';

/** Arbors that turn with a carrier rather than round their own place. */
const CARRIED = new Set(['cage', 'drum', 'fuseeCone', 'greatWheel', 'reserveRing', 'fuseeArbor']);

/** Plate, bridges, jewels and screws. */
export function buildFrame(ctx: Breguet569Context): void {
  ctx.part('mainPlate').add(mainPlate());
}
export function buildBridges(ctx: Breguet569Context): void {
  ctx.part('dialBridge').add(dialBridge());
  ctx.part('cageBridge').add(cageBridge()).add(cageBridgeSetting(), 'brass');
  ctx.part('secondWheelBridge').add(secondWheelBridge());
  ctx.part('largeWheelBridge').add(largeWheelBridge());
  ctx.part('windingBridge').add(windingBridge());
  ctx.part('keylessBridge').add(keylessBridge());
  ctx.part('motionCover').add(motionCover());
  for (const [id, { depth, radius, hole }] of Object.entries(JEWELS)) {
    // Those of the balance are inside its two bearings.
    if (id.startsWith('balance')) continue;
    const part = ctx.part(`jewel${id.charAt(0).toUpperCase()}${id.slice(1)}`).add(createJewel(radius, hole, zOf(depth[1]), zOf(depth[0])));
    if (part.def.arbor && CARRIED.has(part.def.arbor)) ctx.carried(part.id);
  }
  for (const s of SCREWS) {
    const part = ctx.screw(s.id, s.shape, s.side === 1);
    part.root.position.z = PLATE_FACE - s.depth;
    if (part.def.arbor && CARRIED.has(part.def.arbor)) ctx.carried(part.id);
  }
}

/** Large and second wheel, between the fusee and the cage. */
export function buildTrain(ctx: Breguet569Context): void {
  const large = ctx.part('largeWheel');
  ctx.layered(large, 'largeWheel', 'largeWheel', { bore: 0.4, holes: largeWindows() });
  ctx.layered(large, 'largePinion', 'largePinion', { bore: 0.4 }, 'steel');
  large.add(arborBetween('largeLower', 'largeUpper', 0.41), 'steel').spin();
  const second = ctx.part('secondWheel');
  ctx.layered(second, 'secondWheel', 'secondWheel', { bore: 0.3, holes: secondWindows() });
  ctx.layered(second, 'secondPinion', 'secondPinion', { bore: 0.3 }, 'steel');
  second.add(arborBetween('secondLower', 'secondUpper', 0.31), 'steel').spin();
}

export function buildMotion(ctx: Breguet569Context): void {
  const arbor = ctx.part('cannonArbor');
  ctx.layered(arbor, 'cannonArborPinion', 'cannonArborPinion', { bore: 0.54 });
  arbor.add(cannonArbor()).spin();
  const cannon = ctx.part('cannonPinion');
  ctx.layered(cannon, 'cannonPinion', 'cannonPinion', { bore: PIPES.arbor + 0.005 });
  cannon.add(cannonPipe()).spin();
  const minute = ctx.part('minuteWheel');
  ctx.layered(minute, 'minuteWheel', 'minuteWheel', { bore: 0.25 });
  ctx.layered(minute, 'minutePinion', 'minutePinion', { bore: 0.25 }, 'steel');
  minute.spin();
  const hour = ctx.part('hourWheel');
  ctx.layered(hour, 'hourWheel', 'hourWheel', { bore: PIPES.hourBore });
  hour.add(hourPipe()).spin();
}

const RAD = Math.PI / 180;
/** The yoke stands in the groove of the sliding pinion, level with the stem. */
const yokeAngle = (slide: number): number => Math.atan2(-slide, KEYLESS.yoke[1]);

export function buildKeyless(ctx: Breguet569Context): void {
  const onStem = (id: string): number => ctx.def(id).position[0];
  ctx.part('stem').add(stem(onStem('stem')));
  ctx.part('crown').add(crown());
  ctx.part('slidingPinion').add(slidingPinion(onStem('slidingPinion')));
  const wheel = ctx.graph.gear('windingContrate');
  const n = ctx.graph.gear('windingPinion').teeth;
  ctx.part('windingPinion').add(windingPinion(onStem('windingPinion'), (wheel.phase * wheel.teeth) / n + Math.PI / n));
  for (const [id, angle] of [['stem', 'stem'], ['crown', 'stem'], ['slidingPinion', 'slidingPinion'], ['windingPinion', 'windingPinion']] as const) {
    // Built around the stem axis, which is the height of these parts.
    ctx.part(id).body.position.z = 0;
    ctx.pose(id, (s, body) => {
      body.rotation.x = s.angles[angle];
      body.position.x = id === 'windingPinion' ? 0 : id === 'slidingPinion' ? s.clutchShift : s.stemShift;
    });
  }
  ctx.part('settingLever').add(settingLever());
  ctx.pose('settingLever', (s, body) => { body.rotation.z = (s.stemShift / STEM_TRAVEL[1]) * KEYLESS.leverTurnDeg * RAD; });
  ctx.part('settingLeverJumper').add(settingLeverJumper());
  ctx.part('yoke').add(yoke());
  ctx.pose('yoke', (s, body) => { body.rotation.z = -yokeAngle(s.clutchShift); });
  ctx.part('yokeSpring').add(yokeSpring());
  for (let i = 1; i <= 5; i++) {
    const id = `setting${i}` as 'setting1' | 'setting2' | 'setting3' | 'setting4' | 'setting5';
    const part = ctx.part(`settingWheel${i}`);
    ctx.layered(part, id, id, { bore: i === 1 ? 0.46 : 0.25 });
    if (id !== 'setting1') part.add(arborBetween(`${id}Lower`, `${id}Upper`, 0.26), 'steel');
    part.spin();
  }
  const pillar = ctx.part('settingPillar');
  ctx.layered(pillar, 'settingPillarUpper', 'settingPillarUpper', { bore: 0.41 });
  ctx.layered(pillar, 'settingPillarLower', 'settingPillarLower', { bore: 0.41 }, 'steel');
  pillar.add(settingPillar(), 'steel').spin();
}

/** Original dial and hands of the model. */
export function buildDisplay(ctx: Breguet569Context): void {
  const d = dial();
  ctx.part('dial').add(d.plate).add(d.ring, 'satin').add(d.markers, 'handBlue').add(d.track, 'handBlue').add(d.logo, logoFinish('blue'));
  ctx.part('hourHand').add(hourHand()).spin();
  ctx.part('minuteHand').add(minuteHand()).spin();
}
