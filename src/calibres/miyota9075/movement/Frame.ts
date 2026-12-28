import * as THREE from 'three';
import { createJewel } from '../../../geometry/JewelFactory';
import { logoFinish } from '../../../materials/LogoFinish';
import { DIAL_SEAT, JEWELS, zOf } from '../data/layout';
import { SCREWS } from '../data/screws';
import { dial, dialPrint, gmtHand, hourHand, minuteHand, secondHand } from '../geometry/dialParts';
import {
  automaticGuard, balanceBridge, balanceBridgeMarks, barrelTrainBridge, calendarPlate, calendarPlatform, centreWheelBridge, dateDialGuard, dialSpacer, mainPlate, minuteWheelGuard, palletBridge, windingGuard,
} from '../geometry/plates';
import type { Miyota9075Context } from './Context';

export function buildFrame(ctx: Miyota9075Context): void {
  ctx.part('mainPlate').add(mainPlate());
}
/** Bridges, guards, the fixed jewels and the 31 screws. */
export function buildBridges(ctx: Miyota9075Context): void {
  ctx.part('barrelTrainBridge').add(barrelTrainBridge());
  ctx.part('centreWheelBridge').add(centreWheelBridge());
  ctx.part('balanceBridge').add(balanceBridge()).add(balanceBridgeMarks(), 'darkSteel');
  ctx.part('palletBridge').add(palletBridge());
  ctx.part('windingGuard').add(windingGuard());
  ctx.part('automaticGuard').add(automaticGuard());
  for (const [id, { depth, radius, hole }] of Object.entries(JEWELS)) ctx.part(`jewel${id.charAt(0).toUpperCase()}${id.slice(1)}`).add(createJewel(radius, hole, zOf(depth[1]), zOf(depth[0])));
  for (const s of SCREWS) {
    const part = ctx.screw(s.id, s.shape, s.side === 1);
    if (s.side === 0) {
      // Radial screw: its head looks outwards, away from the part it holds.
      const [x, y] = s.fixes === 'dial' ? s.at : [s.at[0] - 1.567, s.at[1] + 6.39];
      part.body.rotation.set(0, 0, 0);
      part.body.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), new THREE.Vector3(x, y, 0).normalize());
    }
    part.root.position.z = DIAL_SEAT - s.depth;
  }
}
export function buildCovers(ctx: Miyota9075Context): void {
  ctx.part('minuteWheelGuard').add(minuteWheelGuard());
  ctx.part('calendarPlate').add(calendarPlate());
  ctx.part('calendarPlatform').add(calendarPlatform());
  ctx.part('dateDialGuard').add(dateDialGuard());
  ctx.part('dialSpacer').add(dialSpacer());
}
/** Demonstration dial and hands: they belong to a watch, not to the movement. */
export function buildDisplay(ctx: Miyota9075Context): void {
  const d = dial();
  const petrol = new THREE.MeshPhysicalMaterial({ color: 0x123c45, metalness: 0.65, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const night = new THREE.MeshStandardMaterial({ color: 0x0b2229, metalness: 0.2, roughness: 0.6 });
  const day = new THREE.MeshStandardMaterial({ color: 0xcfd9d6, metalness: 0.15, roughness: 0.55 });
  const face = ctx.part('dial').add(d.plate, petrol).add(d.feet, 'brass').add(d.markers, 'hand').add(d.track, 'print').add(d.day, day).add(d.night, night).add(d.dayMarks, 'darkSteel').add(d.nightMarks, 'print').add(d.logo, logoFinish('steel'));
  const print = dialPrint();
  if (print) face.addMesh(print.mesh, print.material);
  ctx.part('gmtHand').add(gmtHand()).spin();
  const [h, m] = [hourHand(), minuteHand()];
  ctx.part('hourHand').add(h.frame, 'hand').add(h.lume, 'lume').spin();
  ctx.part('minuteHand').add(m.frame, 'hand').add(m.lume, 'lume').spin();
  ctx.part('secondHand').add(secondHand(), 'hand').spin();
}
