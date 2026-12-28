/** Teeth of the gears hidden in the cone. */
export interface DifferentialSpec {
  readonly arborPinion: number;
  readonly planetWheel: number;
  readonly planetPinion: number;
  readonly coneGear: number;
}

/**
 * Fusee that goes on driving while it is wound. The great wheel carries a planet: its wheel meets a pinion of the winding
 * arbor, its pinion a gear of the cone. With the arbor held by its click the cone turns with the great wheel, a little
 * slower. When the arbor is turned, the cone goes back against the pull of the chain, and the planet leans on the great
 * wheel in the direction of running: the train never loses its drive, and no maintaining spring is needed.
 */
export class FuseeDifferential {
  /** Share of the arbor in the turn of the cone; the rest is that of the great wheel. */
  readonly share: number;

  constructor({ arborPinion, planetWheel, planetPinion, coneGear }: DifferentialSpec) {
    this.share = (arborPinion * planetPinion) / (planetWheel * coneGear);
    if (!(this.share > 0 && this.share < 1)) throw new Error('With these teeth the cone would not follow the great wheel');
  }
  cone(greatWheel: number, arbor: number): number {
    return greatWheel + (arbor - greatWheel) * this.share;
  }
  /** Turn of the planet about its own post, relative to the great wheel. */
  planet(greatWheel: number, arbor: number, { arborPinion, planetWheel }: DifferentialSpec): number {
    return (-(arbor - greatWheel) * arborPinion) / planetWheel;
  }
}
