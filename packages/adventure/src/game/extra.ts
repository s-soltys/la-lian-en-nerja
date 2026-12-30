import type * as THREE from 'three';
import type { Player } from '../actors/player';
import type { Prop } from '../world/props';
import type { Use } from './toys';

/** Something only some worlds have: living toys, night, a railway station, a journey. */
export interface Extra {
  fixed(): void; frame(dt: number): void;
  /** What the grab button can work from here. */
  uses?(p: Player, out: Use[]): void;
  /** Take what a child holds out. */
  accept?(p: Player, o: Prop): boolean;
  /** An ordinary shout or a mega one. True if that was all there is to it. */
  shout?(p: Player, r: number, mega: boolean): void;
  /** The shout button with something in the hands. True if it was used up. */
  call?(p: Player): boolean;
  /** Foot out at this spot. */
  kick?(p: Player, x: number, z: number): boolean;
  /** A loud bang. */
  noise?(x: number, z: number, r: number): void;
  /** A water or potion splash burst. */
  splash?(x: number, y: number, z: number, slot: number): void;
  /** Where to look during something special. */
  focus?(): THREE.Vector3 | null;
}
