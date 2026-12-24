import * as THREE from 'three';
import type { Anim } from '@kids/core/rig';
import type { Song } from '@kids/core/samples';
import type { KartLang } from './i18n';

export type RoadStyle = 'boardwalk' | 'cobble' | 'dirt' | 'snow' | 'ice' | 'toyroad';

/** Control point along the closed racing loop: [x, y, z, optional bank radians (+ tilts right side up)]. */
export type TrackPoint = [number, number, number] | [number, number, number, number];

export interface TrackSample {
  s: number;
  p: THREE.Vector3;
  tan: THREE.Vector3;
  right: THREE.Vector3;
  up: THREE.Vector3;
  yaw: number;
  bank: number;
}

export interface TerrainSample {
  y: number;
  color: number;
  /** Optional cliff/slope accent color when local slope is steep. */
  slopeColor?: number;
}

export interface ShortcutDef {
  /** Normalized loop progress start & end (supports wrap-around when uStart > uEnd). */
  uStart: number;
  uEnd: number;
  /** -1 for left side of track, +1 for right side. */
  side: -1 | 1;
  /** Extra safe drivable width beyond halfWidth along the shortcut corridor. */
  extraWidth: number;
  /** Inviting distinct path color so kids can spot the legitimate shortcut easily. */
  color?: number;
}

export interface GroundedOpts {
  ry?: number;
  scale?: number;
  /** Minimum extra clearance outside def.halfWidth before placing (default 2.6). */
  minExtra?: number;
  /** Sink depth into lowest corner of terrain when no plinth is used (default 0.18). */
  sink?: number;
  /** Optional maximum terrain slope (rise/run); skips placement if exceeded. */
  maxSlope?: number;
  /** If set, seats model level and extrudes a solid foundation plinth deep into terrain so bottoms never show. */
  plinthColor?: number;
  /** Center mesh XZ bounding box around local origin before placing (useful for town buildings & offset props). */
  centerXZ?: boolean;
  /** Additional local Y offset applied after grounding. */
  yOff?: number;
  /** Explicit override base Y (still adds plinth down into terrain when plinthColor is set). */
  baseY?: number;
}

export interface StageDef {
  id: string;
  icon: string;
  name: Record<KartLang, string>;
  subtitle: Record<KartLang, string>;
  song: Song;
  halfWidth: number;
  wallMargin: number;
  grip: number;
  offroadDrag: number;
  roadStyle: RoadStyle;
  sky: { up: number; down: number; sun: number; fog: number; night?: number };
  ground: number;
  road: number;
  roadAlt: number;
  curbA: number;
  curbB: number;
  bridgeColor?: number;
  pierColor?: number;
  snow?: boolean;
  /** Closed loop control points [x, y, z, bank?]. */
  points: TrackPoint[];
  /** Normalized [u, lateralOffset] placements for boost chevron pads. */
  boosts: [number, number][];
  /** Normalized [u, lateralOffset, optional power] placements for jump ramps. */
  ramps: ([number, number] | [number, number, number])[];
  /** Normalized u positions for rows of spinning gift item boxes. */
  itemRows: number[];
  /** Normalized [uStart, uEnd] sections that are elevated bridges/viaducts (terrain dips underneath instead of rising to meet the road). */
  bridges?: [number, number][];
  /** Clearly marked kid-safe legitimate shortcut bays widening one side of the track. */
  shortcuts?: ShortcutDef[];
  /** Minimap accent color. */
  color: string;
  /** Procedural sculpted 3D terrain height & color function outside the road corridor. */
  terrain: (x: number, z: number, cx: number, cz: number) => TerrainSample;
  /** Stage-specific landmarks, buildings, tunnels, arches, guardrails, spectators, water, and animations. */
  build: (ctx: StageCtx) => void;
}

export interface ArchOpts {
  color?: number;
  accent?: number;
  height?: number;
  thickness?: number;
  style?: 'stone' | 'wood' | 'garland' | 'blocks' | 'neon';
  bannerColor?: number;
}

export interface TunnelOpts {
  color?: number;
  innerColor?: number;
  height?: number;
  ribs?: number;
  lanterns?: boolean;
}

export interface GuardrailOpts {
  color?: number;
  accent?: number;
  height?: number;
  style?: 'rail' | 'stone' | 'wood' | 'snow' | 'boards' | 'blocks';
}

export interface EmitterOpts {
  color: number | number[];
  rate?: number;
  speed?: number;
  spread?: number;
  up?: number;
  size?: number;
  life?: number;
  grav?: number;
}

export interface StageCtx {
  readonly def: StageDef;
  readonly group: THREE.Group;
  readonly samples: TrackSample[];
  readonly length: number;
  readonly bounds: { minX: number; maxX: number; minZ: number; maxZ: number; cx: number; cz: number };

  sampleAt(s: number, outPos?: THREE.Vector3, outTan?: THREE.Vector3, outRight?: THREE.Vector3): {
    p: THREE.Vector3; tan: THREE.Vector3; right: THREE.Vector3; up: THREE.Vector3; yaw: number; bank: number; s: number; idx: number;
  };
  atU(u: number, lat?: number, yOff?: number): {
    x: number; y: number; z: number; yaw: number; bank: number; tan: THREE.Vector3; right: THREE.Vector3; p: THREE.Vector3;
  };
  /** Final blended 3D terrain elevation at (x, z). */
  terrainY(x: number, z: number): number;
  /** Minimum horizontal distance from (x, z) to any road centerline sample. */
  minClearance(x: number, z: number): number;

  /** Place a baked model from any .pakz pack directly at (x, y, z). */
  put(id: string, x: number, y: number, z: number, ry?: number, scale?: number): THREE.Object3D;
  /** Place a baked model safely off-road, seated on the sculpted terrain. Returns null if too close to the road. */
  placeOnTerrain(id: string, x: number, z: number, ry?: number, scale?: number, minExtra?: number, yOff?: number): THREE.Object3D | null;
  /** Ground any baked model cleanly using its true bounding box, optional slope check, and optional deep foundation plinth. */
  placeGrounded(id: string, x: number, z: number, opts?: GroundedOpts): THREE.Object3D | null;
  /** Add a solid box foundation plinth extending straight down into the hillside so undersides never show. */
  addPlinth(x: number, z: number, w: number, d: number, topY: number, color: number, ry?: number, bottomY?: number): THREE.Mesh;
  /** Place a baked model relative to track progress u and lateral offset lat, seated on terrain or road height. */
  placeAlong(id: string, u: number, lat: number, opts?: { ryOff?: number; scale?: number; yOff?: number; onTerrain?: boolean; minExtra?: number }): THREE.Object3D | null;

  /** Add custom procedural geometry/mesh and register disposables for cleanup. */
  add(obj: THREE.Object3D): THREE.Object3D;
  trackDisposable(...objs: (THREE.BufferGeometry | THREE.Material | THREE.Texture)[]): void;
  addAnim(fn: (t: number, dt: number) => void): void;

  /** Build an overhead arch / bunting garland spanning the track at normalized u. */
  addArch(u: number, opts?: ArchOpts): void;
  /** Build a vaulted tunnel / cave / corridor along [uStart, uEnd]. */
  addTunnel(uStart: number, uEnd: number, opts?: TunnelOpts): void;
  /** Build a continuous 3D guardrail / wall / snowbank / fence along [uStart, uEnd] on side -1 (left) or +1 (right) or 0 (both). */
  addGuardrail(uStart: number, uEnd: number, side: -1 | 0 | 1, opts?: GuardrailOpts): void;
  /** Place an animated cheering/waving villager spectator from people.pakz. */
  addSpectator(lookId: string, x: number, y: number, z: number, yaw: number, anim?: Anim): void;
  /** Add a lightweight particle emitter (fountain spray, campfire sparks, volcano lava, fireworks). */
  addEmitter(x: number, y: number, z: number, opts: EmitterOpts): void;
}
