import * as THREE from 'three';
import { Model, P, clamp, rand } from '../core/model';
import { audio, type Surface } from '../core/audio';
import { G, GRAVITY, RAPIER, STEP, world } from '../core/physics';
import { fx } from '../game/fx';
import { heightAt, waterAt } from './terrain';

type Shape = ['ball', number] | ['box', number, number, number, number?, number?, number?] | ['cyl', number, number, number?];
export interface Def {
  make: (m: Model) => void;
  shape: Shape[];
  /** hold: carried in the hands. drag: pulled along the ground. hat: goes straight on the head. */
  kind: 'hold' | 'drag' | 'hat';
  mass: number; snd: Surface;
  bounce?: number; damp?: number; friction?: number;
  /** Speed change that breaks it. */
  breaks?: number; wet?: boolean; into?: string; shards?: number;
  /** Lift per kilo in water. Above 1 floats. */
  float?: number;
  food?: boolean; ball?: boolean; gift?: boolean;
  /** Turn when carried. */
  turn?: [number, number, number];
}
const tub = (w: number, h: number, d: number, y = 0): Shape[] => [['box', w, 0.06, d, 0, y - h / 2 + 0.03, 0], ['box', w, h, 0.06, 0, y, d / 2], ['box', w, h, 0.06, 0, y, -d / 2], ['box', 0.06, h, d, w / 2, y, 0], ['box', 0.06, h, d, -w / 2, y, 0]];
const fruit = (r: number, c: number, leaf: number = P.greenDark): Def => ({ make: m => m.ball(r, c).cyl(0.01, 0.01, 0.05, P.woodDark, 0, r + 0.01).box(0.08, 0.015, 0.04, leaf, 0.04, r + 0.02, 0, 0, 0.4, 0.3), shape: [['ball', r]], kind: 'hold', mass: 0.4, snd: 'fruit', bounce: 0.3, damp: 0.9, float: 1.3, food: true });
const gift = (w: number, h: number, d: number, c: number, rib: number): Def => ({
  make: m => m.box(w, h, d, c).box(w + 0.015, h + 0.015, 0.07, rib).box(0.07, h + 0.015, d + 0.015, rib).torus(0.07, 0.025, rib, 0.07, h / 2 + 0.05, 0, 0, 0, 0.5).torus(0.07, 0.025, rib, -0.07, h / 2 + 0.05, 0, 0, 0, -0.5),
  shape: [['box', w, h, d]], kind: 'hold', mass: 1.2, snd: 'soft', float: 1.7, gift: true });
const cloth = (c: number, make?: (m: Model) => void): Def => ({ make: make ?? (m => m.box(0.62, 0.6, 0.05, c)), shape: [['box', 0.5, 0.5, 0.07]], kind: 'hold', mass: 0.5, snd: 'soft', damp: 2, float: 1.05 });

export const DEFS = {
  // food
  orange: fruit(0.11, P.orange), lemon: { ...fruit(0.095, P.lemon), make: (m: Model) => { m.ball(0.095, P.lemon, 0, 0, 0, 1.25, 1, 1).ball(0.03, P.lemon, 0.12, 0, 0); } }, apple: fruit(0.105, P.red), tomato: fruit(0.1, 0xd9493a),
  watermelon: { make: m => { m.ball(0.26, 0x4f8a4a, 0, 0, 0, 1.2, 1, 1); for (let i = 0; i < 7; i++) m.torus(0.262, 0.014, 0x35653a, 0, 0, 0, (i / 7) * Math.PI, Math.PI / 2, 0); }, shape: [['ball', 0.27]], kind: 'hold', mass: 4, snd: 'fruit', bounce: 0.1, damp: 0.7, breaks: 6.4, wet: true, into: 'melonHalf', shards: 0xd9485a, float: 1.25, food: true },
  melonHalf: { make: m => m.add(new THREE.SphereGeometry(0.26, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0x4f8a4a, 0, 0.08).cyl(0.25, 0.25, 0.02, 0xf0ead2, 0, 0.08).cyl(0.225, 0.225, 0.03, 0xdb4a5b, 0, 0.09).box(0.02, 0.035, 0.04, P.black, 0.08, 0.09, 0.05).box(0.02, 0.035, 0.04, P.black, -0.1, 0.09, 0).box(0.02, 0.035, 0.04, P.black, 0.02, 0.09, -0.12), shape: [['cyl', 0.2, 0.2]], kind: 'hold', mass: 1.4, snd: 'fruit', float: 1.2, food: true },
  pumpkin: { make: m => { for (let i = 0; i < 6; i++) m.ball(0.15, i % 2 ? 0xe08433 : 0xd4762b, Math.cos(i * 1.047) * 0.1, 0, Math.sin(i * 1.047) * 0.1, 1, 1.15, 1); m.cyl(0.025, 0.04, 0.12, P.greenDark, 0, 0.21); }, shape: [['ball', 0.21]], kind: 'hold', mass: 3, snd: 'fruit', damp: 1.2, breaks: 9, wet: true, shards: 0xe08433, float: 1.3, food: true },
  carrot: { make: m => m.cyl(0.055, 0.012, 0.3, P.orange, 0, 0).box(0.03, 0.18, 0.03, P.green, 0.02, 0.22, 0, 0, 0, -0.25).box(0.03, 0.18, 0.03, P.greenDark, -0.02, 0.22, 0, 0, 0, 0.25), shape: [['cyl', 0.06, 0.34]], kind: 'hold', mass: 0.3, snd: 'fruit', float: 1.1, food: true, turn: [0, 0, 1.2] },
  bread: { make: m => { m.cap(0.075, 0.5, 0xcf9a55, 0, 0, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 4; i++) m.box(0.03, 0.02, 0.11, 0xf0d9a5, -0.2 + i * 0.13, 0.07, 0, 0, 0.5, 0); }, shape: [['box', 0.62, 0.13, 0.14]], kind: 'hold', mass: 0.4, snd: 'soft', float: 1.4, food: true },
  fish: { make: m => m.ball(0.13, 0x86a5b0, 0, 0, 0, 1.6, 0.75, 0.42).slab([[0, 0], [0.14, 0.1], [0.14, -0.1]], 0.02, 0x6f8f9c, 0.18).ball(0.016, P.black, -0.13, 0.025, 0.045).ball(0.016, P.black, -0.13, 0.025, -0.045), shape: [['box', 0.44, 0.15, 0.1]], kind: 'hold', mass: 0.6, snd: 'fruit', friction: 0.25, float: 1.05, food: true },
  icecream: { make: m => m.cyl(0.075, 0.01, 0.24, 0xd9a75f, 0, -0.06).ball(0.09, P.pinkLight, 0, 0.1).ball(0.07, P.cream, 0.02, 0.2).ball(0.025, P.red, 0.03, 0.28), shape: [['cyl', 0.07, 0.36]], kind: 'hold', mass: 0.2, snd: 'soft', float: 1.1, food: true },
  turron: { make: m => m.box(0.34, 0.09, 0.2, 0xe5cfa4).box(0.36, 0.1, 0.08, P.red), shape: [['box', 0.35, 0.1, 0.2]], kind: 'hold', mass: 0.5, snd: 'wood', food: true },
  cake: { make: m => { m.torus(0.17, 0.085, 0xc58a4d, 0, 0, 0, Math.PI / 2).torus(0.17, 0.05, P.white, 0, 0.055, 0, Math.PI / 2); for (let i = 0; i < 8; i++) m.ball(0.028, [P.red, P.green, P.orange][i % 3], Math.cos(i * 0.785) * 0.17, 0.11, Math.sin(i * 0.785) * 0.17); }, shape: [['cyl', 0.25, 0.17]], kind: 'hold', mass: 0.8, snd: 'soft', food: true },
  // balls and toys
  volleyball: { make: m => m.ball(0.2, P.yellow).torus(0.165, 0.045, P.blue, 0, 0, 0, 0.6, 0.4).torus(0.165, 0.045, P.blue, 0, 0, 0, 1.6, 1.2), shape: [['ball', 0.21]], kind: 'hold', mass: 0.5, snd: 'ball', bounce: 0.75, damp: 0.5, float: 2.6, ball: true },
  football: { make: m => { m.ball(0.19, P.white); for (let i = 0; i < 12; i++) { const y = 1 - (i / 11) * 2, a = i * 2.4, q = Math.sqrt(1 - y * y); m.ball(0.055, P.dark, Math.cos(a) * q * 0.152, y * 0.152, Math.sin(a) * q * 0.152); } }, shape: [['ball', 0.195]], kind: 'hold', mass: 0.5, snd: 'ball', bounce: 0.65, damp: 0.55, float: 2.4, ball: true },
  beachball: { make: m => { for (let i = 0; i < 6; i++) m.add(new THREE.SphereGeometry(0.33, 5, 12, (i / 6) * Math.PI * 2, Math.PI / 3), [P.red, P.white, P.blue, P.white, P.yellow, P.white][i]); }, shape: [['ball', 0.33]], kind: 'hold', mass: 0.25, snd: 'ball', bounce: 0.8, damp: 0.6, float: 4, ball: true },
  duck: { make: m => m.ball(0.13, P.yellow, 0, -0.03, 0, 1, 0.8, 1.25).ball(0.085, P.yellow, 0, 0.11, 0.08).cyl(0.01, 0.035, 0.08, P.orange, 0, 0.1, 0.18, Math.PI / 2).ball(0.014, P.black, 0.05, 0.135, 0.14).ball(0.014, P.black, -0.05, 0.135, 0.14), shape: [['ball', 0.13]], kind: 'hold', mass: 0.3, snd: 'ball', bounce: 0.4, damp: 1.5, float: 2.4 },
  teddy: { make: m => { m.ball(0.14, 0xb08556, 0, -0.05).ball(0.115, 0xb08556, 0, 0.15).ball(0.05, 0xd5b189, 0, 0.13, 0.09); for (const s of [1, -1]) m.ball(0.045, 0xb08556, s * 0.09, 0.24).ball(0.06, 0xb08556, s * 0.14, 0, 0.03, 1.4, 1, 1).ball(0.065, 0xb08556, s * 0.08, -0.17, 0.08).ball(0.014, P.black, s * 0.04, 0.18, 0.1); }, shape: [['ball', 0.17]], kind: 'hold', mass: 0.4, snd: 'soft', damp: 2, float: 1.3 },
  bucket: { make: m => m.cyl(0.17, 0.12, 0.26, P.red, 0, 0, 0, 0, 0, 0, 14, true).cyl(0.12, 0.12, 0.02, P.red, 0, -0.12).cyl(0.15, 0.11, 0.24, 0x8d302b, 0, 0.005, 0, 0, 0, 0, 14, true).torus(0.17, 0.014, P.yellow, 0, 0.13, 0, Math.PI / 2).torus(0.16, 0.01, P.white, 0, 0.13, 0, 0, 0, 0, Math.PI), shape: [['cyl', 0.15, 0.27]], kind: 'hold', mass: 0.6, snd: 'wood', float: 1.4 },
  spade: { make: m => m.cyl(0.016, 0.016, 0.34, P.yellow, 0, 0.08).box(0.13, 0.17, 0.02, P.yellow, 0, -0.16).box(0.1, 0.03, 0.03, P.yellow, 0, 0.25), shape: [['box', 0.13, 0.5, 0.05]], kind: 'hold', mass: 0.3, snd: 'wood', float: 1.2 },
  starfish: { make: m => m.star(0.17, 0.06, 0xe07a4e, 0, 0, 0, Math.PI / 2), shape: [['cyl', 0.13, 0.07]], kind: 'hold', mass: 0.3, snd: 'soft' },
  shell: { make: m => m.ball(0.1, 0xf0cdb8, 0, 0, 0, 1.2, 0.6, 1).ball(0.05, 0xe2a994, 0.08, 0.02, 0), shape: [['ball', 0.08]], kind: 'hold', mass: 0.2, snd: 'clay' },
  stick: { make: m => m.cyl(0.022, 0.03, 0.7, P.woodDark, 0, 0, 0, 0, 0, Math.PI / 2).cyl(0.012, 0.018, 0.2, P.woodDark, 0.12, 0.08, 0, 0, 0, -0.6), shape: [['box', 0.7, 0.05, 0.05]], kind: 'hold', mass: 0.3, snd: 'wood', float: 1.6 },
  // home and café
  cup: { make: m => m.cyl(0.06, 0.045, 0.09, P.white).cyl(0.05, 0.05, 0.01, 0x6b4630, 0, 0.042).torus(0.03, 0.009, P.white, 0.07, 0, 0).cyl(0.09, 0.07, 0.015, P.white, 0, -0.05), shape: [['cyl', 0.075, 0.11]], kind: 'hold', mass: 0.3, snd: 'clay', breaks: 6.5, shards: P.white },
  plate: { make: m => m.cyl(0.17, 0.1, 0.03, P.white).cyl(0.12, 0.12, 0.032, P.blueLight, 0, 0.002), shape: [['cyl', 0.16, 0.035]], kind: 'hold', mass: 0.4, snd: 'clay', breaks: 5.5, shards: P.white },
  juice: { make: m => m.cyl(0.055, 0.045, 0.17, 0xf0a04a).cyl(0.06, 0.055, 0.03, 0xdfe9ea, 0, 0.09).cyl(0.008, 0.008, 0.17, P.red, 0.02, 0.13, 0, 0, 0, -0.2), shape: [['cyl', 0.055, 0.19]], kind: 'hold', mass: 0.3, snd: 'glass', breaks: 5.5, wet: true, shards: 0xf0a04a, food: true },
  tray: { make: m => m.cyl(0.26, 0.25, 0.025, P.metal).torus(0.26, 0.014, P.metalDark, 0, 0.012, 0, Math.PI / 2), shape: [['cyl', 0.26, 0.035]], kind: 'hold', mass: 0.7, snd: 'metal' },
  pot: { make: m => m.cyl(0.2, 0.14, 0.3, P.terra, 0, -0.1).cyl(0.23, 0.22, 0.07, P.terraDark, 0, 0.06).cyl(0.19, 0.19, 0.02, P.woodDark, 0, 0.09).blob(0.2, P.greenDark, 0, 0.22).blob(0.07, P.pink, 0.12, 0.32, 0.08).blob(0.07, P.pink, -0.1, 0.35, 0.05).blob(0.07, P.pink, 0, 0.3, 0.17).blob(0.07, P.pink, 0.02, 0.38, -0.08), shape: [['cyl', 0.2, 0.36, -0.08]], kind: 'hold', mass: 3, snd: 'clay', breaks: 6.6, shards: P.terra },
  poinsettia: { make: m => { m.cyl(0.17, 0.12, 0.24, P.terra, 0, -0.1); for (let i = 0; i < 9; i++) m.ball(0.12, i % 3 ? P.red : P.greenDark, Math.cos(i * 0.7) * 0.13, 0.12 + (i % 2) * 0.05, Math.sin(i * 0.7) * 0.13, 1.2, 0.35, 0.8); m.ball(0.04, P.yellow, 0, 0.2); }, shape: [['cyl', 0.17, 0.32, -0.06]], kind: 'hold', mass: 2, snd: 'clay', breaks: 6.6, shards: P.red },
  can: { make: m => m.cyl(0.11, 0.11, 0.26, P.red).cyl(0.112, 0.112, 0.1, P.cream).cyl(0.105, 0.105, 0.265, P.metal), shape: [['cyl', 0.11, 0.265]], kind: 'hold', mass: 0.35, snd: 'metal', friction: 0.5, float: 1.5 },
  radio: { make: m => { m.box(0.5, 0.3, 0.17, 0xd8574a).box(0.42, 0.2, 0.18, P.cream, 0, -0.02).cyl(0.075, 0.075, 0.19, P.dark, -0.11, -0.02, 0, Math.PI / 2).cyl(0.075, 0.075, 0.19, P.dark, 0.11, -0.02, 0, Math.PI / 2).torus(0.17, 0.014, P.dark, 0, 0.13, 0, 0, 0, 0, Math.PI).cyl(0.008, 0.008, 0.4, P.metal, 0.2, 0.32, 0, 0, 0, -0.3); }, shape: [['box', 0.5, 0.3, 0.18]], kind: 'hold', mass: 1.6, snd: 'metal' },
  book: { make: m => m.box(0.26, 0.05, 0.34, P.blue).box(0.24, 0.035, 0.35, P.cream, 0.02), shape: [['box', 0.27, 0.05, 0.35]], kind: 'hold', mass: 0.5, snd: 'wood' },
  wateringcan: { make: m => m.cyl(0.13, 0.14, 0.26, 0x5e9a8d).cyl(0.02, 0.03, 0.34, 0x5e9a8d, 0.24, 0.05, 0, 0, 0, -0.9).cyl(0.06, 0.03, 0.05, P.metal, 0.38, 0.16, 0, 0, 0, -0.9).torus(0.12, 0.016, 0x477a70, -0.1, 0.06), shape: [['cyl', 0.15, 0.27]], kind: 'hold', mass: 0.9, snd: 'metal', float: 1.1 },
  broom: { make: m => m.cyl(0.018, 0.018, 1.15, P.woodPale, 0, 0.2).box(0.32, 0.24, 0.07, 0xd6b062, 0, -0.48).box(0.32, 0.03, 0.08, P.red, 0, -0.38), shape: [['box', 0.3, 1.35, 0.08]], kind: 'hold', mass: 0.8, snd: 'wood', turn: [1.3, 0, 0], float: 1.3 },
  gnome: { make: m => m.cyl(0.13, 0.17, 0.3, P.blue, 0, -0.14).ball(0.12, P.skin, 0, 0.08).cyl(0.005, 0.13, 0.3, P.red, 0, 0.28).ball(0.11, P.white, 0, 0.02, 0.06, 0.9, 1.1, 0.6).ball(0.03, 0xe0957a, 0, 0.09, 0.13), shape: [['cyl', 0.16, 0.6, 0.02]], kind: 'hold', mass: 2.4, snd: 'clay', breaks: 9, shards: P.red },
  shirt: cloth(P.blueLight, m => { m.box(0.44, 0.56, 0.05, P.blueLight).box(0.22, 0.2, 0.05, P.blueLight, 0.28, 0.17, 0, 0, 0, -0.5).box(0.22, 0.2, 0.05, P.blueLight, -0.28, 0.17, 0, 0, 0, 0.5); }),
  bloomers: cloth(P.white, m => { m.box(0.56, 0.2, 0.06, P.white, 0, 0.18); for (const s of [1, -1]) { m.box(0.26, 0.4, 0.06, P.white, s * 0.15, -0.06).box(0.28, 0.05, 0.08, P.pinkLight, s * 0.15, -0.26); for (let i = 0; i < 4; i++) m.ball(0.035, P.red, s * (0.08 + (i % 2) * 0.14), -0.18 + i * 0.1, 0.02); } }),
  towel: cloth(P.orange, m => { for (let i = 0; i < 6; i++) m.box(0.1, 0.62, 0.05, i % 2 ? P.white : P.teal, -0.25 + i * 0.1); }),
  sock: cloth(P.red, m => { for (let i = 0; i < 4; i++) m.box(0.15, 0.1, 0.06, i % 2 ? P.white : P.red, 0, 0.2 - i * 0.1); m.box(0.27, 0.12, 0.06, P.red, 0.06, -0.2).ball(0.05, P.white, 0, 0.27); }),
  rod: { make: m => m.cyl(0.008, 0.022, 1.9, P.woodDark, 0, 0.4).cyl(0.05, 0.05, 0.06, P.metalDark, 0, -0.3, 0.04, 0, 0, Math.PI / 2), shape: [['box', 0.06, 1.9, 0.06, 0, 0.4, 0]], kind: 'hold', mass: 0.6, snd: 'wood', turn: [0.9, 0, 0], float: 1.3 },
  guitar: { make: m => m.ball(0.2, 0xc98a4b, 0, -0.2, 0, 1, 1, 0.4).ball(0.155, 0xc98a4b, 0, 0.03, 0, 1, 1, 0.48).cyl(0.06, 0.06, 0.02, P.woodDark, 0, -0.1, 0.08, Math.PI / 2).box(0.06, 0.6, 0.04, P.woodDark, 0, 0.42, 0.02).box(0.1, 0.16, 0.04, P.woodDark, 0, 0.78, 0), shape: [['box', 0.38, 1.1, 0.16, 0, 0.15, 0]], kind: 'hold', mass: 1.3, snd: 'wood', turn: [0, 0, 1.1], float: 1.5 },
  letter: { make: m => m.box(0.24, 0.02, 0.16, P.white).box(0.05, 0.022, 0.05, P.red, 0.07, 0.002, -0.03), shape: [['box', 0.24, 0.03, 0.16]], kind: 'hold', mass: 0.1, snd: 'soft', damp: 2 },
  basket: { make: m => { m.cyl(0.3, 0.24, 0.26, 0xc59a5c, 0, 0, 0, 0, 0, 0, 14, true).cyl(0.28, 0.22, 0.25, 0xa57c45, 0, 0.005, 0, 0, 0, 0, 14, true).cyl(0.24, 0.24, 0.02, 0xa57c45, 0, -0.12).torus(0.3, 0.025, 0xb0854a, 0, 0.13, 0, Math.PI / 2).torus(0.28, 0.02, 0xb0854a, 0, 0.13, 0, 0, 0, 0, Math.PI); }, shape: tub(0.5, 0.26, 0.5), kind: 'hold', mass: 0.9, snd: 'wood', float: 1.6 },
  lantern: { make: m => m.box(0.18, 0.24, 0.18, 0xffe2a0).box(0.21, 0.03, 0.21, P.dark, 0, 0.13).box(0.21, 0.03, 0.21, P.dark, 0, -0.13).cyl(0.02, 0.12, 0.08, P.dark, 0, 0.18, 0, 0, 0, 0, 4).torus(0.05, 0.01, P.dark, 0, 0.25), shape: [['box', 0.2, 0.32, 0.2]], kind: 'hold', mass: 0.8, snd: 'metal' },
  giftRed: gift(0.4, 0.32, 0.4, P.red, P.yellow), giftBlue: gift(0.5, 0.26, 0.34, P.blue, P.white), giftGreen: gift(0.32, 0.42, 0.32, P.greenDark, P.red), giftPink: gift(0.44, 0.24, 0.44, P.pinkLight, P.purple),
  ornament: { make: m => m.ball(0.13, P.red).cyl(0.04, 0.04, 0.04, P.yellow, 0, 0.14).torus(0.125, 0.014, P.yellow, 0, 0, 0, Math.PI / 2), shape: [['ball', 0.13]], kind: 'hold', mass: 0.2, snd: 'glass', bounce: 0.35, damp: 0.6, breaks: 9, shards: P.red, float: 2 },
  // hats
  strawhat: { make: m => m.cyl(0.36, 0.37, 0.025, 0xe2c582, 0, -0.06).cyl(0.17, 0.2, 0.17, 0xe2c582, 0, 0.03).cyl(0.205, 0.205, 0.05, P.blue, 0, -0.025), shape: [['cyl', 0.3, 0.16]], kind: 'hat', mass: 0.25, snd: 'soft', damp: 1.4, float: 2 },
  sunhat: { make: m => m.cyl(0.42, 0.44, 0.02, P.pinkLight, 0, -0.06).ball(0.2, P.pinkLight, 0, -0.03, 0, 1, 0.85, 1).cyl(0.21, 0.21, 0.05, P.white, 0, -0.025), shape: [['cyl', 0.34, 0.16]], kind: 'hat', mass: 0.25, snd: 'soft', damp: 1.4, float: 2 },
  flatcap: { make: m => m.ball(0.21, 0x8d7f6a, 0, -0.02, 0, 1, 0.5, 1.1).box(0.28, 0.025, 0.14, 0x7c6f5b, 0, -0.05, 0.22), shape: [['cyl', 0.2, 0.13]], kind: 'hat', mass: 0.25, snd: 'soft', damp: 1.4, float: 1.6 },
  bluecap: { make: m => m.cyl(0.18, 0.2, 0.13, P.blueDark, 0, 0.01).box(0.3, 0.02, 0.17, P.dark, 0, -0.05, 0.21).ball(0.03, P.yellow, 0, 0.03, 0.19), shape: [['cyl', 0.2, 0.14]], kind: 'hat', mass: 0.25, snd: 'soft', damp: 1.4, float: 1.6 },
  bucketHat: { make: m => m.cyl(0.18, 0.21, 0.15, P.yellow, 0, 0.02).cyl(0.21, 0.32, 0.08, P.yellow, 0, -0.07), shape: [['cyl', 0.26, 0.17]], kind: 'hat', mass: 0.25, snd: 'soft', damp: 1.4, float: 1.8 },
  santahat: { make: m => m.torus(0.19, 0.055, P.white, 0, -0.05, 0, Math.PI / 2).cyl(0.11, 0.2, 0.2, P.red, 0, 0.06).cyl(0.05, 0.11, 0.16, P.red, 0.05, 0.2, 0, 0, 0, -0.6).ball(0.06, P.white, 0.14, 0.25), shape: [['cyl', 0.2, 0.26, 0.05]], kind: 'hat', mass: 0.25, snd: 'soft', damp: 1.4, float: 1.8 },
  antlers: { make: m => { m.torus(0.19, 0.02, P.red, 0, -0.03, 0, 0, 0, 0, Math.PI); for (const s of [1, -1]) m.cyl(0.018, 0.022, 0.26, P.woodDark, s * 0.14, 0.23, 0, 0, 0, -s * 0.35).cyl(0.014, 0.016, 0.13, P.woodDark, s * 0.23, 0.27, 0, 0, 0, -s * 1.1).cyl(0.014, 0.016, 0.1, P.woodDark, s * 0.13, 0.33, 0, 0, 0, s * 0.5); }, shape: [['box', 0.42, 0.3, 0.1, 0, 0.1, 0]], kind: 'hat', mass: 0.2, snd: 'soft', damp: 1.4, float: 1.5 },
  // big things
  chair: { make: m => { m.box(0.44, 0.05, 0.44, P.blue, 0, 0, 0).box(0.44, 0.08, 0.05, P.blue, 0, 0.42, -0.2).box(0.44, 0.08, 0.05, P.blue, 0, 0.26, -0.2); for (const x of [0.19, -0.19]) m.box(0.05, 0.42, 0.05, P.blueDark, x, -0.22, 0.19).box(0.05, 0.92, 0.05, P.blueDark, x, 0.03, -0.2); }, shape: [['box', 0.44, 0.46, 0.44, 0, -0.2, 0], ['box', 0.44, 0.46, 0.06, 0, 0.24, -0.2]], kind: 'drag', mass: 5, snd: 'wood', friction: 0.5, float: 1.3 },
  table: { make: m => m.cyl(0.55, 0.55, 0.05, P.white, 0, 0.33, 0, 0, 0, 0, 22).cyl(0.04, 0.04, 0.66, P.dark, 0, 0).cyl(0.28, 0.3, 0.04, P.dark, 0, -0.34), shape: [['cyl', 0.55, 0.05, 0.33], ['cyl', 0.1, 0.6, 0], ['cyl', 0.3, 0.05, -0.335]], kind: 'drag', mass: 9, snd: 'metal', friction: 0.6 },
  crate: { make: m => { m.box(0.7, 0.04, 0.5, P.wood, 0, -0.16); for (const s of [1, -1]) for (const y of [-0.08, 0.1]) m.box(0.7, 0.13, 0.03, P.woodPale, 0, y, s * 0.25).box(0.03, 0.13, 0.5, P.woodPale, s * 0.35, y, 0); }, shape: tub(0.7, 0.36, 0.5), kind: 'drag', mass: 3, snd: 'wood', friction: 0.5, float: 1.8 },
  barrel: { make: m => m.cyl(0.29, 0.33, 0.4, P.wood, 0, 0.2).cyl(0.33, 0.29, 0.4, P.wood, 0, -0.2).torus(0.32, 0.02, P.dark, 0, 0.12, 0, Math.PI / 2).torus(0.32, 0.02, P.dark, 0, -0.12, 0, Math.PI / 2).cyl(0.27, 0.27, 0.01, P.woodDark, 0, 0.4), shape: [['cyl', 0.32, 0.8]], kind: 'drag', mass: 8, snd: 'wood', damp: 0.6, float: 1.7 },
  bin: { make: m => m.cyl(0.29, 0.24, 0.75, P.greenDark).cyl(0.31, 0.31, 0.07, P.dark, 0, 0.4).ball(0.05, P.dark, 0, 0.46), shape: [['cyl', 0.29, 0.84]], kind: 'drag', mass: 5, snd: 'metal', damp: 0.6, float: 1.4 },
  wagon: { make: m => { m.box(1, 0.05, 0.62, 0x9f3a33, 0, -0.08); for (const s of [1, -1]) m.box(1, 0.26, 0.05, P.red, 0, 0.05, s * 0.3).box(0.05, 0.26, 0.62, P.red, s * 0.49, 0.05); for (const x of [0.33, -0.33]) for (const z of [0.34, -0.34]) m.cyl(0.13, 0.13, 0.06, P.dark, x, -0.17, z, Math.PI / 2).cyl(0.05, 0.05, 0.07, P.yellow, x, -0.17, z, Math.PI / 2); m.cyl(0.018, 0.018, 0.7, P.dark, 0.8, 0.13, 0, 0, 0, -1.05).cyl(0.02, 0.02, 0.24, P.dark, 1.1, 0.3, 0, Math.PI / 2); }, shape: [...tub(1, 0.28, 0.64, 0.04), ['box', 0.9, 0.18, 0.6, 0, -0.2, 0]], kind: 'drag', mass: 5, snd: 'metal', friction: 0.05, damp: 0.9, float: 1.6 },
  barrow: { make: m => { m.box(0.8, 0.05, 0.5, P.greenDark, 0, -0.02); for (const s of [1, -1]) m.box(0.8, 0.26, 0.04, P.green, 0, 0.12, s * 0.26, s * 0.12).box(0.04, 0.26, 0.5, P.green, s * 0.4, 0.12).box(1.4, 0.04, 0.05, P.wood, -0.25, -0.07, s * 0.2).box(0.05, 0.28, 0.05, P.dark, -0.28, -0.2, s * 0.2); m.cyl(0.17, 0.17, 0.08, P.dark, 0.52, -0.17, 0, Math.PI / 2).cyl(0.07, 0.07, 0.09, P.orange, 0.52, -0.17, 0, Math.PI / 2); }, shape: [...tub(0.8, 0.3, 0.52, 0.12), ['box', 0.9, 0.3, 0.36, 0.1, -0.19, 0]], kind: 'drag', mass: 6, snd: 'metal', friction: 0.12, damp: 0.9 },
  parasol: { make: m => { m.cyl(0.035, 0.035, 2.2, P.white, 0, 0.1).cyl(0.3, 0.32, 0.12, P.stone, 0, -1.02); for (let i = 0; i < 8; i++) m.add(new THREE.ConeGeometry(1.25, 0.5, 2, 1, true, (i / 8) * Math.PI * 2, Math.PI / 4), i % 2 ? P.white : P.red, 0, 1.2); m.ball(0.06, P.red, 0, 1.47); }, shape: [['cyl', 0.3, 0.14, -1.02], ['cyl', 0.05, 2.1, 0.1], ['cyl', 0.9, 0.12, 1.12]], kind: 'drag', mass: 7, snd: 'metal', float: 1.3 },
  deckchair: { make: m => { for (const s of [1, -1]) m.box(0.05, 0.05, 1.1, P.woodPale, s * 0.27, -0.05, 0, 0.35).box(0.05, 0.05, 1, P.woodPale, s * 0.27, -0.1, 0.05, -0.55); for (let i = 0; i < 5; i++) m.box(0.1, 0.03, 1.05, i % 2 ? P.white : P.blue, -0.2 + i * 0.1, 0, 0, 0.38); }, shape: [['box', 0.58, 0.12, 1.1, 0, -0.02, 0], ['box', 0.5, 0.36, 0.5, 0, -0.18, 0]], kind: 'drag', mass: 4, snd: 'wood', float: 1.5 },
  flamingo: { make: m => { m.torus(0.42, 0.17, P.pinkLight, 0, 0, 0, Math.PI / 2).cyl(0.07, 0.1, 0.55, P.pinkLight, 0, 0.3, 0.45).ball(0.13, P.pinkLight, 0, 0.6, 0.5).cyl(0.02, 0.06, 0.17, P.dark, 0, 0.56, 0.65, 2).ball(0.02, P.black, 0.1, 0.65, 0.56).ball(0.02, P.black, -0.1, 0.65, 0.56); }, shape: [['cyl', 0.56, 0.3]], kind: 'drag', mass: 1.5, snd: 'ball', bounce: 0.5, damp: 1, float: 4 }
} satisfies Record<string, Def>;
export type PropId = keyof typeof DEFS;

export interface Holder { isPlayer: boolean }
const V = new THREE.Vector3(), Q = new THREE.Quaternion();
const geoCache = new Map<string, THREE.BufferGeometry>();

export class Prop {
  readonly def: Def; readonly body: RAPIER.RigidBody; readonly mesh: THREE.Mesh; readonly radius: number; readonly half: number;
  readonly home = { p: new THREE.Vector3(), q: new THREE.Quaternion() };
  holder: (Holder & object) | null = null;
  /** Name of the villager who wants it back. */
  owner?: string;
  pinned = false; dead = false; worn = false;
  /** Seconds since a child or a knock last moved it. */
  idle = 0; touchedBy = -1; thrownAt = -99; wetFor = 0;
  private prevP = new THREE.Vector3(); private prevQ = new THREE.Quaternion(); private curP = new THREE.Vector3(); private curQ = new THREE.Quaternion();
  private lastV = new THREE.Vector3();
  constructor(readonly id: PropId, scene: THREE.Scene, x: number, y: number | undefined, z: number, ry = 0, readonly temp = false) {
    this.def = DEFS[id];
    let lo = 0, rad = 0;
    for (const s of this.def.shape) {
      if (s[0] === 'ball') { lo = Math.max(lo, s[1]); rad = Math.max(rad, s[1]); }
      else if (s[0] === 'box') { lo = Math.max(lo, s[2] / 2 - (s[5] ?? 0)); rad = Math.max(rad, Math.min(s[1], s[3]) / 2); }
      else { lo = Math.max(lo, s[2] / 2 - (s[3] ?? 0)); rad = Math.max(rad, s[1]); }
    }
    this.half = lo; this.radius = rad;
    const Y = (y ?? heightAt(x, z)) + lo + 0.015;
    this.body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, Y, z).setRotation({ x: 0, y: Math.sin(ry / 2), z: 0, w: Math.cos(ry / 2) })
      .setLinearDamping(0.05).setAngularDamping(this.def.damp ?? 0.4).setCcdEnabled(rad < 0.22));
    for (const s of this.def.shape) {
      const c = s[0] === 'ball' ? RAPIER.ColliderDesc.ball(s[1]) : s[0] === 'box' ? RAPIER.ColliderDesc.cuboid(s[1] / 2, s[2] / 2, s[3] / 2).setTranslation(s[4] ?? 0, s[5] ?? 0, s[6] ?? 0) : RAPIER.ColliderDesc.cylinder(s[2] / 2, s[1]).setTranslation(0, s[3] ?? 0, 0);
      world.createCollider(c.setMass(this.def.mass / this.def.shape.length).setRestitution(this.def.bounce ?? 0.08).setFriction(this.def.friction ?? 0.75).setCollisionGroups(G.prop), this.body);
    }
    let g = geoCache.get(id);
    if (!g) { const m = new Model(); this.def.make(m); geoCache.set(id, (g = m.geo())); }
    this.mesh = new Model().mesh(); this.mesh.geometry = g; scene.add(this.mesh);
    this.home.p.set(x, Y, z); this.home.q.set(0, Math.sin(ry / 2), 0, Math.cos(ry / 2));
    this.snap();
  }
  get pos() { return this.curP; }
  get speed() { const v = this.body.linvel(); return Math.hypot(v.x, v.y, v.z); }
  get away() { return this.curP.distanceTo(this.home.p); }
  pin() { this.pinned = true; this.body.setBodyType(RAPIER.RigidBodyType.Fixed, false); return this; }
  unpin(v?: THREE.Vector3) {
    if (!this.pinned) return;
    this.pinned = false; this.body.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
    if (v) this.body.setLinvel(v, true);
  }
  snap() { const p = this.body.translation(), q = this.body.rotation(); this.curP.set(p.x, p.y, p.z); this.curQ.set(q.x, q.y, q.z, q.w); this.prevP.copy(this.curP); this.prevQ.copy(this.curQ); this.lastV.set(0, 0, 0); this.show(1); }
  take(h: Holder & object) {
    this.pinned = false; this.holder = h; this.idle = 0;
    this.body.setBodyType(RAPIER.RigidBodyType.KinematicPositionBased, true);
    this.groups(G.held);
  }
  release(v: THREE.Vector3, spin = 0) {
    this.holder = null; this.worn = false; this.idle = 0;
    this.body.setBodyType(RAPIER.RigidBodyType.Dynamic, true); this.groups(G.prop);
    this.body.setLinvel(v, true); this.body.setAngvel({ x: rand(-spin, spin), y: rand(-spin, spin), z: rand(-spin, spin) }, true);
    this.lastV.copy(v);
  }
  private groups(g: number) { for (let i = 0; i < this.body.numColliders(); i++) this.body.collider(i).setCollisionGroups(g); }
  goHome() {
    this.holder = null; this.worn = false; this.groups(G.prop);
    this.body.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
    this.body.setTranslation(this.home.p, true); this.body.setRotation(this.home.q, true);
    this.body.setLinvel({ x: 0, y: 0, z: 0 }, true); this.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    this.idle = 0; this.touchedBy = -1; this.snap();
  }
  /** After each physics step: floating, impacts and breaking. Returns true if it just broke. */
  after(t: number): boolean {
    this.idle += STEP;
    if (this.pinned) return false;
    this.prevP.copy(this.curP); this.prevQ.copy(this.curQ);
    if (this.body.isSleeping()) return false;
    const p = this.body.translation(), q = this.body.rotation();
    this.curP.set(p.x, p.y, p.z); this.curQ.set(q.x, q.y, q.z, q.w);
    if (this.holder) { this.lastV.set(0, 0, 0); return false; }
    // Squeezed through the ground by a crowd? Put it back on top, or home if it left the map.
    const ground = heightAt(p.x, p.z);
    if (p.y < ground - 0.35) {
      if (p.y < ground - 6 || !Number.isFinite(p.y)) this.goHome();
      else { this.body.setTranslation({ x: p.x, y: ground + this.half + 0.1, z: p.z }, true); this.body.setLinvel({ x: 0, y: 0, z: 0 }, true); this.snap(); }
      return false;
    }
    const v = this.body.linvel();
    const dv = Math.hypot(v.x - this.lastV.x, v.y - this.lastV.y + GRAVITY * STEP, v.z - this.lastV.z);
    this.lastV.set(v.x, v.y, v.z);
    if (this.speed > 0.8) this.idle = 0;
    const w = waterAt(p.x, p.z, t);
    if (w !== null && p.y - this.radius < w && p.y > w - 3) {
      const depth = clamp((w - p.y + this.radius) / (this.radius * 2)), m = this.body.mass();
      if (this.wetFor === 0 && v.y < -1.2) { fx.splash(p.x, w, p.z, clamp(-v.y / 7, 0.2, 1)); audio.splash(clamp(-v.y / 9, 0.1, 0.8)); }
      this.wetFor += STEP;
      const drift = p.z > 17 ? 0.14 : 0;
      this.body.applyImpulse({ x: -v.x * m * 1.6 * depth * STEP, y: (GRAVITY * (this.def.float ?? 0.5) * depth - v.y * 3.2 * depth) * m * STEP, z: (-v.z * 1.6 + drift) * m * depth * STEP }, false);
      const a = this.body.angvel(), k = 1 - 1.8 * STEP * depth;
      this.body.setAngvel({ x: a.x * k, y: a.y * k, z: a.z * k }, false);
      return false;
    }
    if (this.wetFor > 0 && (w === null || p.y - this.radius > w + 0.3)) this.wetFor = 0;
    if (dv > 1.7) {
      audio.impact(this.def.snd, dv, this.def.mass);
      if (this.def.breaks && dv > this.def.breaks) return true;
    }
    return false;
  }
  show(alpha: number) {
    if (this.pinned && alpha !== 1) return;
    this.mesh.position.copy(V.lerpVectors(this.prevP, this.curP, alpha)); this.mesh.quaternion.copy(Q.slerpQuaternions(this.prevQ, this.curQ, alpha));
  }
}
