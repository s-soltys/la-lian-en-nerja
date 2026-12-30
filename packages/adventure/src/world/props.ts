import * as THREE from 'three';
import { P, clamp, rand } from '../core/model';
import { audio, type Surface } from '../core/audio';
import { G, GRAVITY, RAPIER, STEP, world } from '../core/physics';
import { fx } from '../game/fx';
import type { Song } from '../core/samples';
import { geo, meta, part } from './assets';
import { BERLIN } from '../core/level';
import { heightAt, waterAt } from './terrain';

type Shape = ['ball', number] | ['box', number, number, number, number?, number?, number?] | ['cyl', number, number, number?];
type Fit = 'ball' | 'cyl' | 'box' | ((w: number, h: number, d: number) => Shape[]);
export interface Def {
  /** hold: carried in the hands. drag: pulled along the ground. hat: goes straight on the head. */
  kind: 'hold' | 'drag' | 'hat';
  mass: number; snd: Surface;
  /** Collider, fitted to the size of the model. */
  fit: Fit;
  bounce?: number; damp?: number; friction?: number;
  /** Speed change that breaks it. */
  breaks?: number; wet?: boolean; into?: string; shards?: number;
  /** Lift per kilo in water. Above 1 floats. */
  float?: number;
  food?: boolean; ball?: boolean; gift?: boolean;
  /** A sound toy: shouting while holding it plays it. */
  plays?: 'drum' | 'bells' | 'brass' | 'shake' | 'pluck' | 'rumble' | 'squeak' | 'camera' | 'megaphone' | 'gadget';
  /** Soaks whoever it bursts on. */
  splash?: boolean; /** Colour of a crayon. */ draws?: number; /** Covers whoever it bursts on. */ messy?: boolean; paint?: number; slip?: boolean;
  /** Turn when carried. */
  turn?: [number, number, number];
}
const T = 0.06;
const tub: Fit = (w, h, d) => [['box', w, T, d, 0, -h / 2 + T / 2, 0], ['box', w, h, T, 0, 0, d / 2 - T / 2], ['box', w, h, T, 0, 0, -d / 2 + T / 2], ['box', T, h, d, w / 2 - T / 2, 0, 0], ['box', T, h, d, -w / 2 + T / 2, 0, 0]];
/** A tub that starts part of the way up, for things on wheels or with a tall handle. */
const cart = (from: number, to: number, foot = 0.7): Fit => (w, h, d) => { const lo = -h / 2 + h * from, hi = -h / 2 + h * to, m = (lo + hi) / 2, k = hi - lo; return [['box', w, T, d, 0, lo, 0], ['box', w, k, T, 0, m, d / 2 - T / 2], ['box', w, k, T, 0, m, -d / 2 + T / 2], ['box', T, k, d, w / 2 - T / 2, m, 0], ['box', T, k, d, -w / 2 + T / 2, m, 0], ['box', w * foot, h * from, d * foot, 0, -h / 2 + (h * from) / 2, 0]]; };
const seat: Fit = (w, h, d) => [['box', w * 0.94, h * 0.5, d * 0.9, 0, -h * 0.25, 0.02], ['box', w * 0.94, h * 0.5, 0.08, 0, h * 0.25, -d / 2 + 0.06]];
const stand: Fit = (w, h) => [['cyl', w / 2, 0.06, h / 2 - 0.04], ['cyl', 0.1, h * 0.85, 0], ['cyl', w * 0.27, 0.06, -h / 2 + 0.03]];
const bike: Fit = (_w, h, d) => [['box', 0.2, h * 0.9, d * 0.92, 0, 0, 0]];
const shade: Fit = (w, h) => [['cyl', 0.3, 0.14, -h / 2 + 0.07], ['cyl', 0.05, h * 0.9, 0], ['cyl', w * 0.36, 0.12, h / 2 - 0.42]];
const D = (kind: Def['kind'], mass: number, snd: Surface, fit: Fit, o: Partial<Def> = {}): Def => ({ kind, mass, snd, fit, ...o });
const food = (mass: number, fit: Fit = 'ball', o: Partial<Def> = {}): Def => D('hold', mass, 'fruit', fit, { food: true, float: 1.3, damp: 0.9, bounce: 0.2, ...o });
const toy = (mass: number, fit: Fit = 'box', o: Partial<Def> = {}): Def => D('hold', mass, 'wood', fit, { float: 1.4, ...o });
const gift = (o: Partial<Def> = {}): Def => D('hold', 1.2, 'soft', 'box', { float: 1.7, gift: true, ...o });
const cloth = (o: Partial<Def> = {}): Def => D('hold', 0.5, 'soft', 'box', { damp: 2, float: 1.05, ...o });
const hat = (o: Partial<Def> = {}): Def => D('hat', 0.25, 'soft', 'cyl', { damp: 1.4, float: 1.8, ...o });
const china = (mass: number, shards: number, o: Partial<Def> = {}): Def => D('hold', mass, 'clay', 'cyl', { breaks: 6, shards, ...o });

const living = (mass: number, snd: Surface, o: Partial<Def> = {}): Def => D('hold', mass, snd, 'cyl', { damp: 1.2, float: 1.5, friction: 0.4, bounce: 0.15, ...o });
const crayon = (c: number): Def => toy(0.3, 'box', { draws: c, turn: [0, 1.57, -0.7] });
const marble = (): Def => D('hold', 0.25, 'ball', 'ball', { bounce: 0.55, damp: 0.7, float: 2 });

export const DEFS = {
  orange: food(0.4), lemon: food(0.4), apple: food(0.4), tomato: food(0.4, 'ball', { breaks: 8.5, wet: true, shards: 0xd9493a, splash: false }), avocado: food(0.4), mango: food(0.4), egg: food(0.15, 'ball', { breaks: 4.5, wet: true, shards: 0xf6e3b0 }),
  watermelon: food(4, 'ball', { bounce: 0.1, damp: 0.7, breaks: 6.4, wet: true, into: 'melonHalf', shards: 0xd9485a, float: 1.25 }), melonHalf: food(1.4, 'cyl'), pumpkin: food(3, 'ball', { damp: 1.2, breaks: 9, wet: true, shards: 0xe08433 }), pineapple: food(1.2, 'cyl'),
  carrot: food(0.3, 'cyl', { turn: [0, 0, 1.2] }), bread: food(0.4, 'box', { snd: 'soft' }), sandwich: food(0.4, 'box', { snd: 'soft' }), fish: food(0.6, 'box', { friction: 0.2, float: 1.05 }), icecream: food(0.2, 'cyl', { snd: 'soft', float: 1.1 }), turron: food(0.5, 'box', { snd: 'wood' }), cake: food(0.8, 'cyl', { snd: 'soft' }), cupcake: food(0.3, 'cyl', { snd: 'soft' }),
  banana: food(0.6, 'box'), bananaPeel: D('hold', 0.2, 'soft', 'cyl', { slip: true, damp: 3, friction: 0.9 }), churros: food(0.4, 'cyl', { snd: 'soft' }), sausages: food(0.7, 'box', { snd: 'soft' }), cheese: food(1.2, 'cyl', { snd: 'wood' }), espeto: food(0.6, 'box', { snd: 'wood' }), popcorn: food(0.3, 'cyl', { snd: 'soft', breaks: 7, shards: 0xf6ecd2 }), candyfloss: food(0.2, 'cyl', { snd: 'soft', damp: 2 }), lollipop: food(0.2, 'box', { snd: 'wood' }), grapes: food(0.3, 'cyl', { snd: 'soft' }),
  volleyball: D('hold', 0.5, 'ball', 'ball', { bounce: 0.75, damp: 0.5, float: 2.6, ball: true }), football: D('hold', 0.5, 'ball', 'ball', { bounce: 0.65, damp: 0.55, float: 2.4, ball: true }), beachball: D('hold', 0.25, 'ball', 'ball', { bounce: 0.8, damp: 0.6, float: 4, ball: true }),
  duck: D('hold', 0.3, 'ball', 'ball', { bounce: 0.4, damp: 1.5, float: 2.4, plays: 'squeak' }), teddy: toy(0.4, 'ball', { snd: 'soft', damp: 2, plays: 'squeak' }), octopus: toy(0.4, 'ball', { snd: 'soft', damp: 2, plays: 'squeak' }), dice: toy(0.3, 'box', { snd: 'soft', bounce: 0.4 }),
  bucket: toy(0.6, 'cyl'), spade: toy(0.3), starfish: toy(0.3, 'cyl', { snd: 'soft', float: 0.8 }), shell: D('hold', 0.2, 'clay', 'box'), stick: toy(0.3, 'box', { float: 1.6 }), balloonWater: D('hold', 0.4, 'soft', 'ball', { breaks: 3.4, wet: true, splash: true, shards: 0x8fd8d8, float: 1.05 }), balloon: D('hold', 0.12, 'soft', 'ball', { damp: 1.5, breaks: 11, shards: 0xf08fb8, float: 5 }),
  skateboard: D('hold', 1.2, 'wood', 'box', { friction: 0.04, damp: 1.5 }), scooter: D('hold', 1.5, 'metal', 'box', { friction: 0.2 }), pinwheel: toy(0.2), drum: toy(0.9, 'cyl', { plays: 'drum' }), maracas: toy(0.3, 'box', { plays: 'shake' }), trumpet: D('hold', 0.7, 'metal', 'box', { plays: 'brass' }), tambourine: D('hold', 0.4, 'metal', 'box', { plays: 'bells' }), toycar: toy(0.5, 'box', { friction: 0.06, snd: 'metal' }), frisbee: toy(0.2, 'cyl', { damp: 0.2 }), boomerang: toy(0.2), umbrella: toy(0.6, 'box', { damp: 2 }), yoyo: toy(0.2), robot: D('hold', 1, 'metal', 'box', { float: 0.7 }), boat: toy(0.4, 'box', { float: 2.4 }), kite: toy(0.3, 'box', { snd: 'soft', damp: 2 }),
  cup: china(0.3, P.white), plate: china(0.4, P.white), dish: china(0.7, 0x6fa3cf), vase: china(0.9, 0x5f8fc4), teapot: china(0.7, P.white), juice: china(0.3, 0xf0a04a, { snd: 'glass', wet: true, food: true }), snowglobe: china(0.8, 0xcfeaf2, { snd: 'glass', wet: true }), perfume: china(0.4, 0xf0b6cf, { snd: 'glass', wet: true }), tray: D('hold', 0.7, 'metal', 'cyl'),
  pot: china(3, P.terra, { breaks: 6.6 }), poinsettia: china(2, P.red, { breaks: 6.6 }), can: D('hold', 0.35, 'metal', () => [['cyl', 0.11, 0.265]], { friction: 0.5, float: 1.5 }), radio: D('hold', 1.6, 'metal', 'box', { plays: 'gadget' }), book: toy(0.5), wateringcan: D('hold', 0.9, 'metal', 'box', { float: 1.1 }), broom: toy(0.8, 'box', { turn: [1.3, 0, 0] }), gnome: china(2.4, P.red, { breaks: 9 }),
  shirt: cloth(), bloomers: cloth(), towel: cloth(), sock: cloth(), dress: cloth(), scarf: cloth(), clothes: cloth({ mass: 0.9 }), flipflop: cloth({ mass: 0.2 }), pillow: cloth(), toiletroll: D('hold', 0.2, 'soft', 'cyl', { damp: 0.3 }), rug: D('hold', 2.6, 'soft', 'box', { damp: 1 }),
  rod: toy(0.6, 'box', { turn: [0.9, 0, 0] }), guitar: toy(1.3, 'box', { turn: [0, 0, 1.1], plays: 'pluck' }), letter: D('hold', 0.1, 'soft', 'box', { damp: 2 }), newspaper: D('hold', 0.3, 'soft', 'box'), basket: D('hold', 0.9, 'wood', cart(0, 0.55, 1), { float: 1.6 }), lantern: D('hold', 0.8, 'metal', 'box'), fan: toy(0.2), castanets: toy(0.3, 'box', { plays: 'shake' }), clock: D('hold', 0.7, 'metal', 'box', { plays: 'bells' }), megaphone: D('hold', 0.8, 'metal', 'box', { plays: 'megaphone' }), soap: toy(0.9, 'box', { snd: 'soft' }), camera: D('hold', 0.7, 'metal', 'box', { plays: 'camera' }), handbag: cloth({ mass: 0.8 }), suitcase: D('hold', 2.2, 'wood', 'box', { float: 1.3 }),
  paintRed: D('hold', 1.3, 'metal', 'cyl', { paint: 0xd64a40, float: 0.9 }), paintBlue: D('hold', 1.3, 'metal', 'cyl', { paint: 0x3f73a8, float: 0.9 }), paintYellow: D('hold', 1.3, 'metal', 'cyl', { paint: 0xeebf45, float: 0.9 }), brush: toy(0.2), hammer: toy(1), keys: D('hold', 0.3, 'metal', 'box', { plays: 'bells' }), phone: toy(0.3), magnifier: toy(0.3), parcel: D('hold', 1, 'soft', 'box', { float: 1.5 }), cone: D('hold', 0.9, 'soft', 'cyl', { float: 1.6 }), tyre: D('hold', 2.4, 'soft', 'cyl', { bounce: 0.35, float: 1.4 }), box: D('hold', 1, 'soft', 'box', { float: 1.6 }),
  giftRed: gift(), giftBlue: gift(), giftGreen: gift(), giftPink: gift(), giftbag: D('hold', 0.6, 'soft', 'box', { float: 1.4 }), ornament: D('hold', 0.2, 'glass', 'ball', { bounce: 0.35, damp: 0.6, breaks: 9, shards: P.red, float: 2 }), star: toy(0.5, 'box', { snd: 'metal' }), candle: toy(0.4, 'cyl'), necklace: toy(0.5), wreath: toy(0.4, 'box', { snd: 'soft' }), zambomba: china(1.2, P.terra, { breaks: 8, plays: 'rumble' }),
  strawhat: hat(), sunhat: hat(), flatcap: hat(), bluecap: hat(), bucketHat: hat(), santahat: hat(), antlers: hat(), crown: hat({ snd: 'metal' }), pirate: hat(), cordobes: hat(), policecap: hat(), chefhat: hat(), flowercrown: hat(), helmet: hat({ snd: 'wood' }), beret: hat(), wizard: hat(), sunglasses: hat({ fit: 'box' }), watermelonHat: hat(),
  chair: D('drag', 5, 'wood', seat, { friction: 0.5, float: 1.3 }), stool: D('drag', 4, 'wood', 'cyl', { friction: 0.5, float: 1.3 }), table: D('drag', 9, 'metal', stand, { friction: 0.6 }), crate: D('drag', 3, 'wood', tub, { friction: 0.5, float: 1.8 }), barrel: D('drag', 8, 'wood', 'cyl', { damp: 0.6, float: 1.7 }), bin: D('drag', 5, 'metal', 'cyl', { damp: 0.6, float: 1.4 }), wagon: D('drag', 5, 'metal', cart(0.35, 0.75, 0.8), { friction: 0.05, damp: 0.9, float: 1.6 }), barrow: D('drag', 6, 'metal', cart(0.45, 0.95, 0.6), { friction: 0.12, damp: 0.9 }), trolley: D('drag', 5, 'metal', cart(0.42, 0.85, 0.8), { friction: 0.04, damp: 0.9 }),
  // The beer garden and the box of tricks.
  cana: china(0.3, 0xf0c04a, { snd: 'glass', wet: true }), jarra: china(0.7, 0xf0a04a, { snd: 'glass', wet: true }), tapas: china(0.5, P.white), paella: D('hold', 2.4, 'metal', 'cyl', { food: true, damp: 1 }), jamon: food(1.6, 'cyl', { damp: 1 }), keg: D('drag', 5, 'metal', 'cyl', { damp: 0.5, float: 1.6 }), boombox: D('hold', 1.8, 'metal', 'box', { plays: 'gadget' }),
  fizz: D('hold', 0.6, 'glass', 'cyl', { plays: 'gadget', float: 1.4 }), ketchup: D('hold', 0.4, 'soft', 'cyl', { plays: 'gadget', float: 1.2 }), mustard: D('hold', 0.4, 'soft', 'cyl', { plays: 'gadget', float: 1.2 }), extinguisher: D('hold', 1.3, 'metal', 'cyl', { plays: 'gadget' }), marbles: D('hold', 0.6, 'glass', 'cyl', { plays: 'gadget' }), whoopee: D('hold', 0.3, 'soft', 'box', { plays: 'gadget', damp: 3 }),
  flour: D('hold', 1.2, 'soft', 'box', { breaks: 4, shards: 0xfaf5ea, messy: true }), cremosa: D('hold', 0.5, 'soft', 'cyl', { breaks: 3, shards: 0xfff7ea, messy: true, damp: 1.5 }), rake: D('hold', 0.9, 'wood', 'box', { damp: 2 }), domino: D('drag', 2.2, 'wood', 'box', { friction: 0.55, damp: 0.15 }),
  bolo: D('hold', 0.7, 'wood', () => [['cyl', 0.1, 0.84]], { friction: 0.5, damp: 0.3 }), bola: D('hold', 3.4, 'wood', 'ball', { ball: true, bounce: 0.05, damp: 0.25, float: 0.9 }), valla: D('drag', 3, 'metal', 'box', { friction: 0.5 }),
  wegiel: D('hold', 0.5, 'stone', 'ball', { damp: 1.4 }), bilet: D('hold', 0.1, 'soft', 'box', { damp: 2.5 }), bici_a: D('drag', 6, 'metal', bike, { friction: 0.3 }), bici_b: D('drag', 6, 'metal', bike, { friction: 0.3 }), salta_a: D('drag', 1.6, 'ball', 'ball', { bounce: 0.6, damp: 1.5, float: 3 }), salta_b: D('drag', 1.6, 'ball', 'ball', { bounce: 0.6, damp: 1.5, float: 3 }),
  parasol: D('drag', 7, 'metal', shade, { float: 1.3 }), deckchair: D('drag', 4, 'wood', (w, h, d) => [['box', w, h * 0.45, d, 0, -h * 0.27, 0]], { float: 1.5 }), lounger: D('drag', 6, 'wood', (w, h, d) => [['box', w, h * 0.5, d, 0, -h * 0.25, 0]], { float: 1.5 }), flamingo: D('drag', 1.5, 'ball', (w, h) => [['cyl', w * 0.48, 0.32, -h / 2 + 0.17]], { bounce: 0.5, damp: 1, float: 4 }), cooler: D('drag', 4, 'soft', 'box', { float: 1.6 }), menuboard: D('drag', 3, 'wood', 'box', { float: 1.3 }), mannequin: D('drag', 5, 'wood', 'cyl', { float: 1.2 }), bigpot: D('drag', 12, 'clay', (w, h) => [['cyl', 0.34, h * 0.45, -h * 0.27]], {}), surfboard: D('drag', 3, 'wood', 'box', { float: 3 }), pouffe: D('drag', 2, 'soft', 'cyl', { float: 1.3 }), drumkit: D('drag', 6, 'wood', 'box'), xylophone: toy(1, 'box', { plays: 'bells' }), hay: D('drag', 6, 'soft', 'box', { float: 1.5 }), scarecrow: D('drag', 4, 'wood', (w, h) => [['cyl', 0.24, h * 0.96]], { float: 1.4 })
  ,
  // The winter level.
  sniezka: D('hold', 0.22, 'soft', 'ball', { breaks: 2.6, messy: true, shards: 0xffffff, damp: 0.8 }), klocekA: toy(0.3, 'box'), klocekB: toy(0.3, 'box'), klocekC: toy(0.3, 'box'), klocekD: toy(0.3, 'box'), pierogi: food(0.8, 'cyl', { snd: 'clay' }), paczek: food(0.2, 'cyl', { snd: 'soft' }), dino: toy(0.6, 'box', { snd: 'soft', plays: 'squeak' }), ciuchcia: toy(0.6, 'box', { friction: 0.06 }), lalka: toy(0.3, 'box', { snd: 'soft', plays: 'squeak' }),
  lopata: toy(0.9, 'box', { damp: 1.5 }), krazek: D('hold', 0.3, 'wood', 'cyl', { friction: 0.03, ball: true, damp: 0.6 }), sanki: D('hold', 2.2, 'wood', 'box', { friction: 0.08, damp: 1.5 }), jabluszko: D('hold', 0.8, 'soft', 'box', { friction: 0.05, damp: 1.5 }),
  // Toys with a mind of their own, and what lies about on the floor of a children's room.
  zolnierz: living(0.7, 'metal'), myszka: living(0.5, 'metal'), zabka: living(0.4, 'metal'), pingwin: living(0.6, 'metal'), kurzak: living(0.15, 'soft'), piesek: living(0.2, 'ball', { bounce: 0.6 }), lala: living(0.5, 'soft'), misio: living(0.6, 'soft'), robocik: living(1, 'metal'), dinek: living(0.7, 'soft'), kaczka: living(0.3, 'ball', { float: 2.2 }), kaczka_b: living(0.5, 'ball', { float: 2.2 }), osmiornica: living(0.5, 'soft'),
  kredka_r: crayon(0xe2453c), kredka_y: crayon(0xf2b92e), kredka_g: crayon(0x5aa552), kredka_b: crayon(0x3f7fc4), kredka_p: crayon(0xe87fb0), kredka_o: crayon(0xf08a35),
  guzik: toy(0.2, 'cyl', { friction: 0.2 }), naparstek: hat({ snd: 'metal' }), spinacz: D('hold', 0.1, 'metal', 'box'), magnes: D('hold', 0.8, 'metal', 'box'), gumka: toy(0.8, 'box', { snd: 'soft', bounce: 0.5 }), kosc: toy(0.3, 'box'), jajo: D('hold', 0.6, 'clay', 'ball', { damp: 1, float: 1.2 }), kluczyk: D('hold', 0.2, 'metal', 'box', { plays: 'bells' }),
  kulka_r: marble(), kulka_b: marble(), kulka_y: marble(), kulka_g: marble(),
  // Late-summer Berlin.
  brezel: food(0.3, 'cyl', { snd: 'soft' }), currywurst: food(0.5, 'box', { snd: 'clay' }), pfandflasche: D('hold', 0.25, 'clay', 'cyl', { float: 1.5, bounce: 0.35 }),
  swan_boat: D('drag', 2.6, 'wood', (w, h) => [['cyl', w * 0.45, 0.38, -h / 2 + 0.2]], { bounce: 0.3, damp: 1.2, float: 4.5 }),
  // Kid-friendly Zombie World.
  bubblegun: D('hold', 0.65, 'metal', 'box', { float: 1.3 }),
  brain_jelly: food(0.45, 'cyl', { snd: 'soft', bounce: 0.45, float: 1.4 }),
  garlic_bread: food(0.38, 'box', { snd: 'soft', float: 1.3 }),
  giant_pumpkin: food(2.6, 'ball', { damp: 1.1, breaks: 8, wet: true, shards: 0xe08433, float: 1.35 }),
  potion_jar: china(0.45, 0x6ce5dc, { snd: 'glass', breaks: 5, wet: true, splash: true, float: 1.1 }),
  z_hat: hat()
} satisfies Record<string, Def>;
export type PropId = keyof typeof DEFS;

function shapes(id: PropId): Shape[] {
  const f = (DEFS[id] as Def).fit, b = geo(id).boundingBox!, w = b.max.x - b.min.x, h = b.max.y - b.min.y, d = b.max.z - b.min.z, cy = (b.max.y + b.min.y) / 2;
  const foot = meta(id).foot as number | undefined; if (foot !== undefined) return [['cyl', Math.max(0.16, (w + d) / 4 * 0.78), b.max.y - foot, (b.max.y + foot) / 2]];
  if (typeof f === 'function') return f(w, h, d);
  if (f === 'ball') return [['ball', Math.min((w + h + d) / 6, Math.min(w, h) / 2 + 0.02) * 0.97]];
  if (f === 'cyl') return [['cyl', (w + d) / 4 * 0.94, h * 0.98, cy]];
  return [['box', Math.max(0.05, w * 0.94), Math.max(0.05, h * 0.98), Math.max(0.05, d * 0.94), 0, cy, 0]];
}

const WHEELS = new Set<string>(['wagon', 'trolley', 'barrow']);
/** These never fall over. */
const UPRIGHT = new Set<string>(['bici_a', 'bici_b', 'salta_a', 'salta_b']);
export interface Holder { isPlayer: boolean }
const V = new THREE.Vector3(), Q = new THREE.Quaternion();

export class Prop {
  readonly def: Def; readonly body: RAPIER.RigidBody; readonly mesh: THREE.Mesh; readonly radius: number; readonly half: number;
  readonly home = { p: new THREE.Vector3(), q: new THREE.Quaternion() };
  holder: (Holder & object) | null = null;
  /** Name of the villager who wants it back. */
  owner?: string;
  pinned = false; dead = false; worn = false; /** Set when this is a toy with a mind of its own. */ alive: object | null = null;
  /** Seconds since a child or a knock last moved it. */
  idle = 0; touchedBy = -1; thrownAt = -99; wetFor = 0; /** Villager who threw it. */ flungBy: object | null = null;
  /** Force of the last bump, for things that go off. */
  knock = 0; /** What a radio is playing. */ song: Song | null = null; tunedAt = -99;
  private prevP = new THREE.Vector3(); private prevQ = new THREE.Quaternion(); private curP = new THREE.Vector3(); private curQ = new THREE.Quaternion();
  private lastV = new THREE.Vector3();
  constructor(readonly id: PropId, scene: THREE.Scene, x: number, y: number | undefined, z: number, ry = 0, readonly temp = false) {
    this.def = DEFS[id]; const shape = shapes(id);
    let lo = 0, rad = 0;
    for (const s of shape) {
      if (s[0] === 'ball') { lo = Math.max(lo, s[1]); rad = Math.max(rad, s[1]); }
      else if (s[0] === 'box') { lo = Math.max(lo, s[2] / 2 - (s[5] ?? 0)); rad = Math.max(rad, Math.min(s[1], s[3]) / 2); }
      else { lo = Math.max(lo, s[2] / 2 - (s[3] ?? 0)); rad = Math.max(rad, s[1]); }
    }
    this.half = lo; this.radius = rad;
    const Y = (y ?? heightAt(x, z)) + lo + 0.015;
    this.body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, Y, z).setRotation({ x: 0, y: Math.sin(ry / 2), z: 0, w: Math.cos(ry / 2) })
      .setLinearDamping(0.05).setAngularDamping(this.def.damp ?? 0.4).setCcdEnabled(rad < 0.22));
    for (const [i, s] of shape.entries()) {
      const c = s[0] === 'ball' ? RAPIER.ColliderDesc.ball(s[1]) : s[0] === 'box' ? RAPIER.ColliderDesc.cuboid(s[1] / 2, s[2] / 2, s[3] / 2).setTranslation(s[4] ?? 0, s[5] ?? 0, s[6] ?? 0) : RAPIER.ColliderDesc.cylinder(s[2] / 2, s[1]).setTranslation(0, s[3] ?? 0, 0);
      world.createCollider(c.setMass(this.def.mass * (id === 'parasol' ? (i ? 0.04 : 0.92) : 1 / shape.length)).setRestitution(this.def.bounce ?? 0.08).setFriction(this.def.friction ?? 0.75).setCollisionGroups(G.prop), this.body);
    }
    if (UPRIGHT.has(id)) this.body.setEnabledRotations(false, true, false, true);
    this.mesh = part(id); scene.add(this.mesh);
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
  /** Keep something with wheels on its wheels while a child pulls or rides it. */
  steady(on: boolean) {
    if (!WHEELS.has(this.id)) return; this.body.setEnabledRotations(!on, true, !on, true); if (!on) return;
    const q = this.body.rotation(), l = Math.hypot(q.y, q.w), t = this.body.translation(); if (Math.abs(q.x) + Math.abs(q.z) > 0.12) this.body.setTranslation({ x: t.x, y: t.y + 0.25, z: t.z }, true);
    this.body.setRotation(l < 0.05 ? { x: 0, y: 0, z: 0, w: 1 } : { x: 0, y: q.y / l, z: 0, w: q.w / l }, true); this.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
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
      const drift = !BERLIN && p.z > 19 ? 0.14 : 0;
      this.body.applyImpulse({ x: -v.x * m * 1.6 * depth * STEP, y: (GRAVITY * (this.def.float ?? 0.5) * depth - v.y * 3.2 * depth) * m * STEP, z: (-v.z * 1.6 + drift) * m * depth * STEP }, false);
      const a = this.body.angvel(), k = 1 - 1.8 * STEP * depth;
      this.body.setAngvel({ x: a.x * k, y: a.y * k, z: a.z * k }, false);
      return false;
    }
    if (this.wetFor > 0 && (w === null || p.y - this.radius > w + 0.3)) this.wetFor = 0;
    if (dv > 1.7) {
      audio.impact(this.def.snd, dv, this.def.mass); this.knock = Math.max(this.knock, dv);
      if (this.def.breaks && dv > this.def.breaks) return true;
    }
    return false;
  }
  show(alpha: number) {
    if (this.pinned && alpha !== 1) return;
    this.mesh.position.copy(V.lerpVectors(this.prevP, this.curP, alpha)); this.mesh.quaternion.copy(Q.slerpQuaternions(this.prevQ, this.curQ, alpha));
  }
}
