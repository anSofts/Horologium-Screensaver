import * as THREE from 'three';
import { LEVERS, MINUTE_JUMPER, SWING_JOINT } from '../data/levers';
import {
  brakeLever, camAssembly, camJumper, chronoWheel, clutchLever, clutchSpring, detentLever, eccentric, frictionSpring, hammer, hammerSpring, hourCounter, hourHammer, hourLock, hourResetLever, hourSpring,
  minuteCounterWheel, minuteDriver, minuteJumper, MINUTE_BEAK, operatingLever, operatingSpring, OSCILLATING, oscillatingPinion, resetLever, reverserLever, swingHammer,
} from '../geometry/chronographParts';
import { HAMMER_RESET_ANGLE, hourHammerPivot, rotate } from '../geometry/hammers';
import type { ChronoPose } from '../simulation/state';
import type { Eta7750Context } from './Context';

const TAU = Math.PI * 2;

/** Wheels and pinion of the chronograph. */
export function buildChronoTrain(ctx: Eta7750Context): void {
  const c = chronoWheel();
  ctx.part('chronoWheel').add(c.wheel, undefined, { low: c.low }).add(c.heart, 'steel').add(c.arbor, 'steel').spin();
  ctx.part('frictionSpring').add(frictionSpring());

  // At zero a tooth gap of the counter holds the beak of its jumper; the driving wheel is phased from that.
  const g = ctx.graph.gear('minuteCounter');
  const d = ctx.graph.gear('minuteDriver');
  const phase = MINUTE_BEAK.angle + TAU / 60;
  const beta = Math.atan2(d.y - g.y, d.x - g.x);
  const driverPhase = beta + Math.PI + ((beta - phase) * g.teeth - Math.PI) / d.teeth;
  const counter = minuteCounterWheel(phase, g.pitchRadius);
  ctx.part('minuteCounterWheel').add(counter.wheel, undefined, { low: counter.low }).add(counter.heart, 'steel').add(counter.arbor, 'steel').spin();
  const driver = minuteDriver(driverPhase, d.pitchRadius);
  ctx.part('minuteDriver').add(driver.wheel, undefined, { low: driver.low }).add(driver.hub).add(driver.jewel, 'ruby').spin();

  const lower = ctx.graph.gear('oscillatingLower');
  const pinion = ctx.part('oscillatingPinion').add(oscillatingPinion(lower.pitchRadius, lower.phase));
  // The part is placed on its lower pivot: the body leans around it and then turns on its own axis.
  pinion.body.position.z = 0;
  const height = OSCILLATING.upperPivot - OSCILLATING.lowerPivot;
  const down = new THREE.Vector3(0, 0, -1);
  const axis = new THREE.Vector3();
  const spin = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 0, 1);
  ctx.pose('oscillatingPinion', (s, body) => {
    const [x, y] = s.chrono.pinionTilt;
    axis.set(x, y, -height).normalize();
    body.quaternion.setFromUnitVectors(down, axis).multiply(spin.setFromAxisAngle(up, s.angles.oscillating));
  });

  const hour = hourCounter();
  const clutch = ctx.part('hourClutchWheel');
  ctx.layered(clutch, 'hourClutch', 'hourClutchWheel', { bore: 0.42, spokes: 3, hubRadius: 0.75, rimWidth: 0.25 });
  clutch.add(hour.clutchSpring, 'spring').spin();
  ctx.part('hourCounterArbor').add(hour.disc).add(hour.heart).add(hour.arbor).spin();
}

/** Cam, levers and springs. Every lever turns about its own pivot by the angle found in the state. */
export function buildChronoLevers(ctx: Eta7750Context): void {
  const cam = camAssembly();
  ctx.part('camAssembly').add(cam.lower, 'darkSteel').add(cam.middle).add(cam.upper, 'satin');
  const turn = (id: string, geometry: THREE.BufferGeometry, key: { [K in keyof ChronoPose]: ChronoPose[K] extends number ? K : never }[keyof ChronoPose]): void => {
    ctx.part(id).add(geometry);
    ctx.pose(id, (s, body) => { body.rotation.z = s.chrono[key]; });
  };
  ctx.pose('camAssembly', (s, body) => { body.rotation.z = s.chrono.cam; });
  turn('clutchLever', clutchLever(), 'clutchLever');
  turn('brakeLever', brakeLever(), 'brake');
  turn('detentLever', detentLever(), 'detent');
  turn('operatingLever', operatingLever(), 'operatingLever');
  turn('resetLever', resetLever(), 'resetLever');
  turn('hammer', hammer(), 'hammer');
  turn('hourLock', hourLock(), 'hourLock');
  turn('hourResetLever', hourResetLever(), 'hourResetLever');

  /** Part hinged on a lever: its joint follows the lever and then it turns by its own angle. */
  const hinged = (id: string, geometry: THREE.BufferGeometry, lever: readonly [number, number], joint: readonly [number, number], angles: (c: ChronoPose) => readonly [number, number]): void => {
    ctx.part(id).add(geometry);
    ctx.pose(id, (s, body) => {
      const [carrier, own] = angles(s.chrono);
      const [x, y] = rotate(joint, carrier, lever);
      body.position.x = x - joint[0];
      body.position.y = y - joint[1];
      body.rotation.z = carrier + own;
    });
  };
  hinged('swingHammer', swingHammer(), LEVERS.hammer.pivot, SWING_JOINT, (c) => [c.hammer, c.swing - HAMMER_RESET_ANGLE]);
  hinged('reverserLever', reverserLever(), LEVERS.operatingLever.pivot, LEVERS.reverser.pivot, (c) => [c.operatingLever, c.reverser]);

  ctx.part('hourHammer').add(hourHammer());
  ctx.pose('hourHammer', (s, body) => {
    // The eccentric of the detent shaft carries the pivot.
    const [x, y] = hourHammerPivot(s.chrono.detent);
    body.position.x = x - LEVERS.hourHammer.pivot[0];
    body.position.y = y - LEVERS.hourHammer.pivot[1];
    body.rotation.z = s.chrono.hourHammer;
  });

  const jumper = camJumper();
  ctx.part('camJumper').add(jumper.body).add(jumper.blade, undefined, { node: 'blade' });
  ctx.pose('camJumper', (s, _body, part) => { part.node('blade').rotation.z = s.chrono.camJumper; });
  const minute = minuteJumper();
  const [rx, ry] = [minute.root[0] - MINUTE_JUMPER.screw[0], minute.root[1] - MINUTE_JUMPER.screw[1]];
  ctx.part('minuteJumper').add(minute.foot).add(minute.blade, undefined, { node: 'blade' }).node('blade').position.set(rx, ry, 0);
  const blade = Math.hypot(MINUTE_BEAK.tip[0] - minute.root[0], MINUTE_BEAK.tip[1] - minute.root[1]);
  ctx.pose('minuteJumper', (s, _body, part) => { part.node('blade').rotation.z = s.chrono.minuteJumper / blade; });

  ctx.part('hammerSpring').add(hammerSpring());
  ctx.pose('hammerSpring', (s, body) => { body.rotation.z = s.chrono.hammerSpring; });
  ctx.part('clutchSpring').add(clutchSpring());
  ctx.part('operatingSpring').add(operatingSpring());
  ctx.part('hourSpring').add(hourSpring());
  ctx.part('clutchEccentric').add(eccentric([5.86, 6.12]));
  ctx.part('minuteJumperEccentric').add(eccentric([5.14, 5.34]));
}
