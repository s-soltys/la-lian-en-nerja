import * as THREE from 'three';
import { angDiff, clamp, pick, rand } from '../core/model';
import { audio, type Tone } from '../core/audio';
import { fx } from '../game/fx';
import type { Game } from '../game/game';
import type { Prop, PropId } from '../world/props';
import { BERLIN, PL } from '../core/level';
import { walkable } from '../world/nav';
import type { Npc } from './npc';
import type { Player } from './player';

/** Small pictures for things, so gossip and wishes make sense to a child who cannot read. */
export const PIC: Partial<Record<PropId, string>> = {
  orange: '🍊', lemon: '🍋', apple: '🍎', tomato: '🍅', watermelon: '🍉', melonHalf: '🍉', pumpkin: '🎃', carrot: '🥕', bread: '🥖', sandwich: '🥪', fish: '🐟', icecream: '🍦', cake: '🍰', cupcake: '🧁', banana: '🍌', churros: '🥨', sausages: '🌭', cheese: '🧀', avocado: '🥑', mango: '🥭', pineapple: '🍍', popcorn: '🍿', candyfloss: '🍭', lollipop: '🍭', grapes: '🍇', turron: '🍫',
  football: '⚽', volleyball: '🏐', beachball: '🏖️', duck: '🦆', teddy: '🧸', octopus: '🐙', robot: '🤖', drum: '🥁', trumpet: '🎺', guitar: '🎸', maracas: '🪇', kite: '🪁', dice: '🎲', boat: '⛵', yoyo: '🪀', umbrella: '☂️', cana: '🍺', jarra: '🍹', tapas: '🫒', paella: '🥘', castanets: '🪭', fan: '🪭', lantern: '🏮', boombox: '📻', cremosa: '🥧', flour: '👻', domino: '🧱', ketchup: '🍅', mustard: '🌭', keg: '🛢️', jamon: '🍖', balloon: '🎈', skateboard: '🛹', scooter: '🛴',
  cup: '☕', plate: '🍽️', juice: '🥤', teapot: '🫖', vase: '🏺', dish: '🍽️', tray: '☕', pot: '🪴', poinsettia: '🌺', radio: '📻', book: '📖', newspaper: '📰', letter: '✉️', camera: '📷', phone: '📱', keys: '🔑', clock: '⏰', magnifier: '🔍', soap: '🧼', broom: '🧹', bucket: '🪣', basket: '🧺', parcel: '📦', suitcase: '🧳', handbag: '👜', candle: '🕯️', star: '⭐', wreath: '🎄', shell: '🐚', flowercrown: '🌸', brush: '🖌️',
  shirt: '👕', dress: '👗', sock: '🧦', scarf: '🧣', towel: '🏖️', bloomers: '🩳', giftRed: '🎁', giftBlue: '🎁', giftGreen: '🎁', giftPink: '🎁', strawhat: '👒', sunhat: '👒', crown: '👑', santahat: '🎅', policecap: '👮', chair: '🪑', stool: '🪑', wagon: '🛒', gnome: '🧙',
  sniezka: '❄️', klocekA: '🧱', klocekB: '🧱', klocekC: '🧱', klocekD: '🧱', pierogi: '🥟', paczek: '🍩', dino: '🦖', ciuchcia: '🚂', lalka: '🪆', lopata: '⛏️', krazek: '🏒', sanki: '🛷', jabluszko: '🛷',
  brezel: '🥨', currywurst: '🌭', pfandflasche: '♻️', swan_boat: '🦢'
};
const KID = ['👧', '👦'], NAME = ['Gaia', 'Elian'];
interface Nature { /** Helps people up and sweeps. */ kind?: number; /** Laughs, throws things back. */ funny?: number; /** Tells tales and tells off. */ strict?: number; /** Looks for a chat. */ social?: number; wants?: PropId[]; treat?: PropId }
const NATURE: Record<string, Nature> = {
  abuela: { kind: 0.9, funny: 0.4, social: 0.6, wants: ['lemon', 'scarf', 'basket', 'orange'], treat: 'cupcake' }, paco: { kind: 0.4, funny: 0.9, strict: 0.5, social: 0.7, wants: ['radio', 'churros', 'juice'], treat: 'orange' }, luis: { funny: 0.6, social: 0.5, wants: ['tray', 'plate', 'bread'], treat: 'juice' }, ramon: { strict: 0.8, funny: 0.2, wants: ['newspaper', 'cup', 'book'], treat: 'turron' },
  manolo: { funny: 0.7, kind: 0.4, wants: ['sandwich', 'bucket', 'bread'], treat: 'fish' }, olga: { funny: 0.7, social: 0.5, wants: ['sunglasses', 'juice', 'camera', 'pineapple'] }, klaus: { funny: 0.6, social: 0.8, wants: ['icecream', 'camera', 'churros'] }, lucia: { kind: 0.7, funny: 0.6, wants: ['letter', 'parcel', 'apple'] }, nina: { kind: 0.7, funny: 0.7, wants: ['mango', 'balloon'], treat: 'icecream' }, santa: { kind: 1, funny: 1, wants: ['guitar', 'cake', 'giftRed', 'giftBlue'], treat: 'lollipop' },
  hektor: { kind: 0.7, funny: 0.9, social: 0.5, wants: ['drum', 'cup', 'guitar'], treat: 'balloon' }, marta: { kind: 1, funny: 0.6, social: 0.5, wants: ['teddy', 'octopus', 'duck', 'flowercrown'], treat: 'cupcake' }, pintora: { funny: 0.6, kind: 0.5, wants: ['brush', 'paintRed', 'orange', 'poinsettia'] }, pepa: { kind: 0.7, funny: 0.6, wants: ['egg', 'lemon', 'phone'], treat: 'churros' }, rafa: { funny: 0.8, social: 0.4, wants: ['castanets', 'maracas', 'juice'] },
  agente: { strict: 1, kind: 0.4, wants: ['magnifier', 'churros', 'keys'] }, leo: { funny: 1, wants: ['football', 'popcorn'] }, vega: { funny: 1, wants: ['teddy', 'candyfloss', 'kite'] }, tendera: { strict: 0.5, funny: 0.4, social: 0.6, wants: ['sunglasses', 'scarf', 'cup'], treat: 'lollipop' }, tendero: { strict: 0.6, social: 0.6, wants: ['clock', 'book', 'sandwich'] }, jardinero: { kind: 0.8, social: 0.5, wants: ['wateringcan', 'poinsettia', 'apple'], treat: 'apple' },
  juguetera: { funny: 0.9, kind: 0.5, wants: ['robot', 'dice', 'yoyo'], treat: 'lollipop' }, pareja_a: { funny: 0.5, social: 0.4, wants: ['icecream', 'poinsettia'] }, pareja_b: { funny: 0.5, wants: ['icecream'] }, vecina: { strict: 0.7, social: 1, wants: ['broom', 'bread', 'pot'], treat: 'turron' }, curro: { funny: 0.9, kind: 0.5, social: 0.5, wants: ['cana', 'lemon', 'plate'], treat: 'juice' }, carmen: { funny: 0.8, kind: 0.5, wants: ['castanets', 'fan', 'poinsettia'], treat: 'lollipop' }, domingo: { funny: 0.6, strict: 0.4, wants: ['cana', 'newspaper'] }, eusebio: { funny: 0.6, strict: 0.5, wants: ['tapas', 'cana'] }, paqui: { kind: 0.9, funny: 0.5, social: 0.4, wants: ['lemon', 'tomato', 'fish'], treat: 'cupcake' }, gwen: { funny: 0.9, social: 0.5, wants: ['camera', 'sunglasses', 'icecream'] }, toni: { funny: 0.6, wants: ['parcel', 'sandwich'] }, ines: { kind: 1, funny: 0.4, strict: 0.2, wants: ['candle', 'orange', 'star'], treat: 'turron' }, mateo: { funny: 1, wants: ['skateboard', 'football', 'popcorn'] },
  vecino: { strict: 0.3, social: 1, funny: 0.6, wants: ['newspaper', 'football', 'sandwich'] },
  fina: { kind: 0.9, funny: 0.7, social: 0.6, wants: ['cup', 'cupcake', 'scarf'], treat: 'cupcake' }, merche: { funny: 1, kind: 0.6, social: 0.6, wants: ['juice', 'book', 'cake'], treat: 'cake' }, borja: { funny: 0.6, kind: 0.6, wants: ['juice', 'banana', 'apple'], treat: 'apple' }, lupe: { kind: 0.8, funny: 0.5, social: 0.5, wants: ['tomato', 'lemon', 'bread'], treat: 'orange' }, kiko: { funny: 1, wants: ['football', 'icecream', 'candyfloss'] },
  rosario: { kind: 0.9, funny: 0.7, social: 0.4, wants: ['cake', 'balloon', 'juice'], treat: 'cupcake' }, genaro: { kind: 0.6, strict: 0.3, funny: 0.5, wants: ['egg', 'carrot', 'orange'], treat: 'orange' }, chema: { funny: 0.9, kind: 0.4, wants: ['popcorn', 'juice'], treat: 'popcorn' }, abril: { funny: 1, wants: ['skateboard', 'juice'] }, lola: { funny: 1, wants: ['cupcake', 'balloon', 'teddy'] }, hugo: { funny: 1, wants: ['cake', 'popcorn'] },
  dziadek: { kind: 0.8, funny: 0.7, strict: 0.2, social: 0.6, wants: ['newspaper', 'bread', 'basket', 'cup'], treat: 'apple' }, babcia: { kind: 1, funny: 0.5, social: 0.6, wants: ['scarf', 'basket', 'teapot', 'flour'], treat: 'paczek' }, szymon: { funny: 1, kind: 0.7, social: 0.4, wants: ['camera', 'skateboard', 'juice'], treat: 'sniezka' }, tomek: { funny: 0.8, kind: 0.6, social: 0.7, wants: ['cup', 'pierogi', 'newspaper'], treat: 'orange' }, sylwia: { kind: 0.8, funny: 0.6, social: 0.8, wants: ['cup', 'camera', 'paczek'], treat: 'cupcake' }, natalia: { funny: 1, kind: 0.7, social: 0.6, wants: ['camera', 'scarf', 'balloon'], treat: 'lollipop' },
  halina: { kind: 0.6, funny: 0.6, social: 0.8, wants: ['cup', 'ornament', 'scarf'], treat: 'paczek' }, zbyszek: { strict: 0.6, funny: 0.6, social: 1, wants: ['lopata', 'newspaper', 'cup'], treat: 'apple' }, trener: { strict: 0.4, funny: 0.7, kind: 0.5, wants: ['football', 'megaphone', 'banana'], treat: 'banana' }, kasia: { funny: 0.8, kind: 0.6, wants: ['lollipop', 'scarf', 'juice'], treat: 'popcorn' }, lesniczy: { kind: 0.9, strict: 0.3, wants: ['carrot', 'apple', 'cheese'], treat: 'apple' }, grazyna: { strict: 0.6, social: 0.8, funny: 0.4, wants: ['broom', 'orange', 'cup'], treat: 'orange' }, listonosz: { funny: 0.6, kind: 0.6, wants: ['letter', 'parcel', 'paczek'] }, kuba: { funny: 1, wants: ['football', 'popcorn'] }, zuzia: { funny: 1, wants: ['sanki', 'lalka', 'candyfloss'] }, stas: { funny: 1, wants: ['krazek', 'paczek'] },
  bartek: { funny: 1, social: 0.4, wants: ['drum', 'popcorn', 'scarf'], treat: 'popcorn' }, ola: { funny: 0.9, wants: ['trumpet', 'camera', 'juice'] }, pawel: { funny: 0.5, kind: 0.6, wants: ['juice', 'banana'], treat: 'banana' }, igor: { funny: 1, wants: ['football', 'juice'] }, roman: { strict: 0.8, funny: 0.4, wants: ['lopata', 'cup', 'broom'] }, iga: { funny: 0.8, kind: 0.5, wants: ['volleyball', 'juice'] }, krystyna: { strict: 0.6, social: 1, wants: ['basket', 'apple', 'handbag'], treat: 'lollipop' }, kamil: { funny: 0.6, wants: ['parcel', 'sandwich'] }, adam: { strict: 0.3, funny: 0.4, social: 0.5, wants: ['newspaper', 'cup', 'book'] },
  jadwiga: { kind: 1, funny: 0.6, social: 0.6, wants: ['scarf', 'cup', 'paczek'], treat: 'cupcake' }, henryk: { funny: 0.9, kind: 0.6, social: 0.6, wants: ['newspaper', 'cup'], treat: 'lollipop' }, magda: { funny: 0.7, kind: 0.6, wants: ['scarf', 'cup'] }, michal: { funny: 0.7, wants: ['cup', 'stick'] }, leszek: { funny: 0.8, kind: 0.5, wants: ['cup', 'ornament', 'star'], treat: 'ornament' }, hania: { funny: 1, wants: ['lalka', 'paczek', 'sniezka'] }, tymek: { funny: 0.9, wants: ['stick', 'sausages', 'lantern'] }, lena: { funny: 0.9, kind: 0.6, wants: ['bread', 'lantern', 'apple'] }, ewa: { kind: 0.9, funny: 0.6, social: 0.5, wants: ['sanki', 'camera', 'cup'], treat: 'cupcake' },
  yusuf: { kind: 0.9, funny: 0.8, social: 1, wants: ['pfandflasche', 'newspaper', 'cup'], treat: 'brezel' },
  kalle: { funny: 0.9, kind: 0.6, social: 0.7, wants: ['currywurst', 'bread', 'can'], treat: 'currywurst' },
  schmidt: { strict: 0.5, social: 1, funny: 0.6, wants: ['scarf', 'cup', 'apple'], treat: 'brezel' },
  krause: { strict: 0.7, funny: 0.8, social: 0.5, wants: ['broom', 'newspaper', 'pfandflasche'] },
  mia: { funny: 0.9, kind: 0.8, social: 0.6, wants: ['brush', 'paintRed', 'paintBlue', 'pfandflasche'], treat: 'lollipop' },
  bruno: { funny: 1, kind: 0.7, social: 0.9, wants: ['megaphone', 'drum', 'fizz'], treat: 'balloon' },
  aylin: { kind: 1, funny: 0.7, social: 0.8, wants: ['brezel', 'cup', 'apple'], treat: 'brezel' },
  linh: { kind: 1, funny: 0.6, social: 0.7, wants: ['wateringcan', 'orange', 'lemon'], treat: 'flowercrown' },
  otto: { funny: 0.8, kind: 0.6, social: 0.6, wants: ['sandwich', 'camera', 'currywurst'], treat: 'juice' },
  greta: { strict: 0.3, kind: 0.9, social: 0.6, wants: ['apple', 'carrot', 'pfandflasche'], treat: 'apple' },
  jonas: { funny: 0.8, social: 0.7, wants: ['parcel', 'currywurst', 'fizz'] },
  lotte: { strict: 0.7, funny: 0.9, social: 0.8, wants: ['currywurst', 'brezel', 'cup'] },
  uwe: { strict: 0.4, funny: 0.7, social: 0.6, wants: ['newspaper', 'brezel', 'cup'] },
  sven: { funny: 0.7, kind: 0.6, wants: ['juice', 'banana', 'pfandflasche'], treat: 'apple' },
  hilde: { strict: 0.5, funny: 0.7, social: 0.9, wants: ['teddy', 'camera', 'book'], treat: 'lollipop' },
  emil: { funny: 1, kind: 0.6, wants: ['currywurst', 'crown', 'cup'], treat: 'balloon' },
  klaus_b: { funny: 0.8, social: 0.9, wants: ['camera', 'brezel', 'icecream'] },
  gwen_b: { funny: 0.8, social: 0.9, wants: ['sunglasses', 'currywurst', 'camera'] },
  rosa: { kind: 0.9, funny: 0.8, social: 0.7, wants: ['cup', 'brezel', 'scarf'], treat: 'cupcake' },
  bear: { kind: 1, funny: 1, social: 1, wants: ['brezel', 'icecream', 'balloon', 'currywurst'], treat: 'lollipop' },
  ben: { funny: 1, wants: ['football', 'currywurst', 'fizz'] },
  emre: { funny: 1, wants: ['football', 'popcorn', 'brezel'] },
  finn: { funny: 1, wants: ['skateboard', 'pfandflasche', 'icecream'] },
  lina: { funny: 1, wants: ['scooter', 'candyfloss', 'balloon'] },
  ida: { funny: 1, wants: ['teddy', 'cupcake', 'icecream'] },
  noor: { funny: 1, wants: ['kite', 'brezel', 'balloon'] },
  stefan: { funny: 0.7, social: 0.9, wants: ['newspaper', 'cup', 'brezel'] },
  katja: { funny: 0.9, kind: 0.8, social: 0.9, wants: ['icecream', 'pineapple', 'fizz'] },
  tobias: { funny: 0.9, social: 0.8, wants: ['volleyball', 'juice', 'currywurst'] },
  petra: { kind: 1, social: 0.9, wants: ['bread', 'apple', 'scarf'], treat: 'brezel' },
  heinz: { strict: 0.3, social: 0.8, wants: ['newspaper', 'cup', 'brezel'] },
  anita: { funny: 0.7, kind: 0.8, social: 0.9, wants: ['teddy', 'book', 'handbag'], treat: 'lollipop' },
  markus: { funny: 0.8, social: 0.8, wants: ['camera', 'currywurst', 'fizz'] },
  sabine: { kind: 0.9, social: 0.9, wants: ['cupcake', 'brezel', 'apple'], treat: 'cupcake' },
  jan: { funny: 0.8, social: 0.8, wants: ['camera', 'brush', 'paintBlue'] },
  clara: { funny: 0.9, kind: 0.8, social: 0.8, wants: ['paintRed', 'balloon', 'icecream'] },
  franz: { kind: 0.9, social: 0.7, wants: ['wateringcan', 'apple', 'carrot'], treat: 'apple' },
  max: { funny: 1, wants: ['skateboard', 'fizz', 'currywurst'] },
  maja: { kind: 1, funny: 0.8, social: 0.9, wants: ['balloon', 'teddy', 'brezel'], treat: 'balloon' },
  nico: { funny: 0.9, kind: 0.8, wants: ['volleyball', 'football', 'currywurst'] }
};
const SMALL = BERLIN ? ['🥨 lecker!', '🌭 Currywurst!', '🐻 Hallo!', '🚦💚', '♻️ Pfand!', '🎤🎶', '🎨✨', '🦢💦', '☀️😎', '🚲💨'] : PL ? ['❄️🥶', '🎄🎁❓', '⚽🥅!', '🐟💶…', '🎶💃', '🥟 mniam!', '⛄😄', '👶💛', '☕❓', '🛷💨!'] : ['☀️😎', '🎄🎁❓', '⚽🥅!', '🐟💶…', '🎶💃', '🥖🧀 ¡mmm!', '🌊🏊', '👶💛', '☕❓', '🎅🚐!'];
export interface News { pic: string; slot: number; t: number; about: string }

/** What a villager thinks of each child, and what they decide to do about it. */
export class Mind {
  /** From -3 (cross) to 3 (best friends), one per child. */
  readonly like: [number, number] = [0, 0]; readonly nature: Nature; wish: { id: PropId; until: number; shown: number } | null = null; buddy: { p: Player; until: number } | null = null;
  private wishAt = rand(6, 60); private chatAt = rand(10, 50); private ballAt = 0; private warnAt = 0; private treatAt = 0; private heard: News | null = null;
  constructor(private n: Npc, private g: Game) { this.nature = NATURE[n.id] ?? {}; }
  feel(slot: number, d: number) { if (slot < 0) return; const was = this.like[slot]; this.like[slot] = clamp(was + d, -3, 3); if (d > 0 && was < 2 && this.like[slot] >= 2) this.later('💛', 1.4); }
  private later(s: string, after: number) { setTimeout(() => { if (!this.n.busy) this.n.say(s); }, after * 1000); }
  /** Runs a few times a second while nothing else is going on. True if it started something. */
  think(): boolean {
    const n = this.n, g = this.g, t = g.time; if (n.cast.id === 'refunfuno' || g.party) return false;
    for (const s of [0, 1]) this.like[s] *= 0.9985;
    const kid = g.players.filter(p => p.active).sort((a, b) => a.dist(n.pos.x, n.pos.z) - b.dist(n.pos.x, n.pos.z))[0], d = kid ? kid.dist(n.pos.x, n.pos.z) : 99;
    if (this.buddy) {
      const { p, until } = this.buddy, far = p.dist(n.pos.x, n.pos.z);
      if (t > until || !p.active || far > 20) { this.buddy = null; n.react([{ anim: 'wave', for: 1, say: '👋', voice: 'adios', face: p }]); return true; }
      if (far > 2.4) { const a = Math.atan2(n.pos.x - p.pos.x, n.pos.z - p.pos.z); n.go(p.pos.x + Math.sin(a) * 1.5, p.pos.z + Math.cos(a) * 1.5, far > 5 ? 5.4 : 3.6, 0.9, () => {}); return true; }
      if (!p.grounded && !p.ride && n.grounded) n.body.setLinvel({ x: 0, y: 4.4, z: 0 }, true); n.react([{ anim: p.rig.anim === 'cheer' ? 'cheer' : 'idle', for: 0.3, face: p }]); return true;
    }
    // Pass a stray ball back.
    if (t > this.ballAt && d < 14 && !n.sitting) for (const p of g.village.props) if (p.def.ball && p.touchedBy >= 0 && !p.holder && p.idle < 5 && t - p.thrownAt < 7 && t - p.thrownAt > 0.8 && p.speed < 3 && n.dist(p.pos.x, p.pos.z) < 5 && walkable(p.pos.x, p.pos.z)) { this.ballAt = t + 9; this.passBack(p); return true; }
    if (!kid || d > 9) return this.gossip(t);
    if (this.like[kid.slot] <= -1.8 && d < 3.4 && t > this.warnAt) { this.warnAt = t + 11; n.react([{ anim: 'crossed', for: 1.7, say: pick(['👀', '🧐']), voice: 'ojo', face: kid }]); return true; }
    if (this.like[kid.slot] >= 1.6 && this.nature.treat && d < 3.6 && !kid.held && !kid.ride && t > this.treatAt && !n.sitting) { this.treatAt = t + 70; const id = this.nature.treat; n.react([{ anim: 'reach', for: 0.8, say: PIC[id] ?? '🎁', voice: 'toma', face: kid, then: () => { if (!kid.held && !kid.ride && kid.dist(n.pos.x, n.pos.z) < 6) g.handTo(kid, id); } }, { anim: 'wave', for: 0.9, face: kid }]); return true; }
    // Wishes: a picture in a bubble; bring it and they are delighted.
    if (this.wish) { if (t > this.wish.until) { this.wish = null; this.wishAt = t + rand(40, 90); } else if (t > this.wish.shown && d < 5.5) { this.wish.shown = t + 14; n.say(`💭 ${PIC[this.wish.id]} ❓`, 'hm', 2.4, true); } }
    else if (t > this.wishAt && d < 7 && this.nature.wants) { const id = pick(this.nature.wants.filter(w => PIC[w] && g.village.props.some(p => p.id === w && p.holder !== n && Math.hypot(p.pos.x - n.pos.x, p.pos.z - n.pos.z) < 60))); if (id) this.wish = { id, until: t + 80, shown: 0 }; else this.wishAt = t + 40; }
    return this.gossip(t);
  }
  /** Walk up to somebody and talk about what the children did. */
  private gossip(t: number): boolean {
    const n = this.n, g = this.g; if (t < this.chatAt || !this.nature.social || n.sitting) return false; this.chatAt = t + rand(30, 70) / this.nature.social; if (!g.seen(n.pos)) return false;
    const news = this.heard && t - this.heard.t < 150 ? this.heard : g.news.filter(w => t - w.t < 90 && w.about !== n.id).at(-1) ?? null;
    if (!news && !g.players.some(p => p.active && p.dist(n.pos.x, n.pos.z) < 7.5)) return false;
    const o = g.npcs.filter(q => q !== n && q.id !== 'refunfuno' && !q.busy && !q.quest && !q.errand && !q.sitting && q.dist(n.pos.x, n.pos.z) < 9 && Math.abs(q.pos.y - n.pos.y) < 1).sort((a, b) => a.dist(n.pos.x, n.pos.z) - b.dist(n.pos.x, n.pos.z))[0]; if (!o) return false;
    const a = Math.atan2(n.pos.x - o.pos.x, n.pos.z - o.pos.z), x = o.pos.x + Math.sin(a) * 1.15, z = o.pos.z + Math.cos(a) * 1.15; if (!walkable(x, z)) return false;
    o.react([{ anim: 'idle', for: n.dist(x, z) / 1.6 + 0.3, face: n }]);
    n.go(x, z, 1.7, 12, () => {
      if (o.quest || o.errand || o.busy && o.dist(x, z) > 3) return; const msg = news && news.about !== o.id ? news : null; const say = msg ? `${KID[msg.slot] ?? '👻'}${msg.pic}❗` : pick(SMALL), laugh = (o.mind.nature.funny ?? 0) > 0.45, back = msg ? (laugh ? '😂😂' : '😱') : pick(SMALL), amb = !msg;
      if (msg && msg.slot >= 0) { o.mind.heard = msg; o.mind.feel(msg.slot, laugh ? 0.25 : -0.5); }
      n.react([{ anim: 'chat', for: 1.9, say, voice: 'chat', face: o, ambient: amb }, { anim: 'idle', for: 1.6, face: o }, { anim: msg ? 'shrug' : 'chat', for: 1.4, say: msg ? '🤷' : pick(SMALL), voice: 'chat', face: o, ambient: amb }, { anim: 'laugh', for: 1, face: o }]);
      o.react([{ anim: 'idle', for: 1.9, face: n }, { anim: laugh ? 'laugh' : msg ? 'startle' : 'chat', for: 1.6, say: back, voice: laugh ? 'hoho' : 'chat', face: n, ambient: amb }, { anim: 'idle', for: 1.4, face: n }, { anim: 'chat', for: 1, say: '😄', face: n, ambient: amb }]);
    }); return true;
  }
  private passBack(p: Prop) {
    const n = this.n, g = this.g, slot = p.touchedBy; n.go(p.pos.x, p.pos.z, 3.2, 5, () => { const kid = g.players[slot as 0 | 1]; if (p.dead || p.holder || !kid?.active || n.dist(p.pos.x, p.pos.z) > 1.6) return; n.yaw = Math.atan2(kid.pos.x - n.pos.x, kid.pos.z - n.pos.z); g.lob(p, kid.pos, 1); p.touchedBy = -1; audio.impact('ball', 6); n.react([{ anim: 'kick', for: 0.35 }, { anim: 'cheer', for: 0.9, say: '⚽', voice: 'toma', face: kid }]); this.feel(slot, 0.4); });
  }
  /** Something happened nearby. */
  witness(kind: 'steal' | 'smash' | 'fall' | 'bang', x: number, z: number, o: { slot?: number; who?: Npc; pic?: string }): boolean {
    const n = this.n, g = this.g, N = this.nature, slot = o.slot ?? -1; if (n.busy || n.quest || n.errand || n.sitting || n.id === 'refunfuno' || o.who === n) return false;
    const d = n.dist(x, z), sees = d < 3 || Math.abs(angDiff(n.yaw, Math.atan2(x - n.pos.x, z - n.pos.z))) < 1.4; if (!sees) return false; const kid = slot >= 0 ? g.players[slot as 0 | 1] : undefined;
    if (kind === 'steal' && d < 8 && Math.random() < (N.strict ?? 0)) { if (slot >= 0) this.feel(slot, -0.3); n.react([{ anim: 'point', for: 1.3, say: `¡${KID[slot] ?? ''}${o.pic ?? '❗'}!`, voice: 'oye', face: kid }]); if (o.who && !o.who.busy && !o.who.quest) o.who.warned(slot); return true; }
    if (kind === 'fall' && d < 9 && o.who) {
      if (Math.random() < (N.kind ?? 0)) { const w = o.who; n.go(w.pos.x + 0.7, w.pos.z + 0.4, 3, 7, () => { n.react([{ anim: 'reach', for: 1.1, say: '🥺', voice: 'bien', face: w }, { anim: 'idle', for: 0.6, face: w }]); if (!w.quest) w.react([{ anim: 'shrug', for: 0.9, say: '😅', voice: 'gracias', face: n }]); }); return true; }
      if (Math.random() < (N.funny ?? 0)) { n.react([{ anim: 'laugh', for: 1.8, say: '😂', voice: 'hoho', face: o.who }]); if (slot >= 0) this.feel(slot, 0.3); return true; }
    }
    if (kind === 'smash' && d < 9) {
      if (Math.random() < (N.kind ?? 0) + 0.2 && walkable(x, z) && g.time > g.sweepTill) { g.sweepTill = g.time + 14; n.react([{ anim: 'startle', for: 0.6, say: '😮' }, { anim: 'shrug', for: 0.7, say: '🧹', voice: 'barrer', then: () => n.go(x + 0.6, z + 0.3, 2.2, 9, () => n.react([{ anim: 'sweep', for: 3.4, tool: 'broom', then: () => { fx.clean(x, z, 1.6); g.sweepTill = 0; } }, { anim: 'idle', for: 0.5, say: '😌✨' }])) }]); return true; }
      if (Math.random() < (N.funny ?? 0)) { n.react([{ anim: 'laugh', for: 1.5, say: '😂💥', voice: 'hoho', face: kid }]); return true; }
      if (Math.random() < (N.strict ?? 0)) { this.feel(slot, -0.5); n.react([{ anim: 'crossed', for: 1.5, say: '😠', voice: 'oye', face: kid }]); return true; }
    }
    return false;
  }
  /** Pick up what hit you and send it back. */
  revenge(p: Prop, kid: Player) {
    const n = this.n, g = this.g; if (p.dead || p.holder || p.def.kind !== 'hold' || p.def.mass > 1.7 || p.def.breaks && p.def.breaks < 6 && !p.def.splash) return false;
    n.go(p.pos.x, p.pos.z, 3, 6, () => { if (p.dead || p.holder || n.dist(p.pos.x, p.pos.z) > 1.4) return; p.take(n); n.held = p; n.react([{ anim: 'windup', for: 0.75, say: pick(['😜', '😏', '😈']), voice: 'verás', face: kid, then: () => { if (n.held !== p) return; n.held = null; p.body.setTranslation({ x: n.pos.x + Math.sin(n.yaw) * 0.7, y: n.pos.y + 1.3, z: n.pos.z + Math.cos(n.yaw) * 0.7 }, true); p.release(new THREE.Vector3(), 4); g.lob(p, kid.pos, 0.75); p.touchedBy = -1; p.flungBy = n; p.thrownAt = g.time; audio.whoosh(); } }, { anim: 'throw', for: 0.3 }, { anim: 'laugh', for: 1.3, say: '😝', voice: 'hoho', face: kid }]); }); return true;
  }
  /** The village children join in, copy the shout and tag along for a while. */
  tagAlong(p: Player) { if (this.like[p.slot] < -1) return false; const fresh = !this.buddy; this.buddy = { p, until: this.g.time + 35 }; this.n.react([{ anim: 'idle', for: 0.3, face: p }, { anim: 'cheer', for: 0.9, say: fresh ? '🤩' : '😄', voice: fresh ? 'juego' : 'ola', face: p }]); return true; }
  greeting(p: Player): { say: string; anim: 'wave' | 'crossed' | 'hug' | 'clap'; voice: Tone } {
    const l = this.like[p.slot], name = NAME[p.slot], hat = p.hat?.id; this.feel(p.slot, 0.2); if (hat && this.n.myHat === p.hat) return { say: '¡Mi gorro! 😮', anim: 'crossed', voice: 'oye' };
    const line = hat && ({ crown: '¡Majestad! 👑', policecap: '¡A la orden! 👮', santahat: '¡Jo, jo, jo! 🎅', pirate: '¡Arrr! 🏴‍☠️', wizard: '¡Abracadabra! ✨', chefhat: '¡Oído, cocina! 👨‍🍳', antlers: '¿Un reno? 🦌', helmet: '¡Brum, brum! 🏎️', cordobes: '¡Olé! 💃', watermelonHat: '¡Qué fresco! 🍉' } as Partial<Record<PropId, string>>)[hat]; if (line && Math.random() < 0.75) return { say: line, anim: 'clap', voice: 'hoho' };
    if (l <= -1.8) return { say: pick(['🙄', '😤']), anim: 'crossed', voice: 'ojo' }; if (l >= 1.6) return { say: pick(['💛', '🥰']), anim: 'hug', voice: name === 'Gaia' ? 'olaG' : 'olaE' };
    return { say: pick(['👋', '😄', '😊', '👋😄']), anim: 'wave', voice: Math.random() < 0.4 ? (name === 'Gaia' ? 'olaG' : 'olaE') : 'ola' };
  }
}
