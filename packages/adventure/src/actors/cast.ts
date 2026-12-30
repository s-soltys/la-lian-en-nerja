import * as THREE from 'three';
import { audio } from '../core/audio';
import { BERLIN, PL, TOY, TRAIN, ZOMBIE } from '../core/level';
import { berliners } from './berliners';
import { zombieCast } from './zombies_cast';
import { passengers } from './pasazerowie';
import { rand } from '../core/model';
import type { Game } from '../game/game';
import { fx } from '../game/fx';
import { CAMP, CART, CASTLE, COOP, MILL, LAIR, PIER, SLEIGH, TREE } from '../world/map';
import type { Prop } from '../world/props';
import { heightAt } from '../world/terrain';
import type { Cast, Npc, Step } from './npc';
import { neighbours } from './sasiedzi';

const N = Math.PI, S = 0, E = Math.PI / 2, W = -Math.PI / 2;

/** The purple grump: creeps to the tree, takes a present, carries it off to his cave. */
function grump(g: Game) {
  let mode: 'wait' | 'go' | 'back' | 'flee' = 'wait', timer = 9, want: Prop | null = null;
  const loot = (p: Prop) => p.def.gift && Math.hypot(p.pos.x - TREE.x, p.pos.z - TREE.z) < 4.6 && !p.holder;
  return {
    brain(n: Npc) {
      if (mode === 'wait') {
        const there = n.goTo(LAIR.x, LAIR.z, 2); n.rig.anim = there ? 'laugh' : 'idle'; if (there) { n.turn(S, 5); timer -= 1 / 60; }
        if (timer <= 0) { want = g.village.props.filter(loot).sort((a, b) => n.dist(a.pos.x, a.pos.z) - n.dist(b.pos.x, b.pos.z))[0] ?? null; if (want) { mode = 'go'; n.say('🤫🎁', undefined, 1.5, true); } else timer = 12; }
      } else if (mode === 'go') {
        if (!want || want.dead || !loot(want)) { mode = 'wait'; timer = 2; want = null; return true; }
        const close = n.dist(want.pos.x, want.pos.z) < 22; n.rig.anim = close ? 'sneak' : 'idle';
        if (n.goTo(want.pos.x, want.pos.z, close ? 2.3 : 3.6, 1) || n.dist(want.pos.x, want.pos.z) < 1) { want.take(n); n.held = want; want.touchedBy = -1; mode = 'back'; n.react([{ anim: 'reach', for: 0.5 }, { anim: 'laugh', for: 1, say: '¡Je, je, je!', voice: 'hoho', face: 'keep' }]); }
      } else if (mode === 'back') {
        if (!n.held) { mode = 'flee'; return true; }
        n.rig.anim = 'carry'; if (n.goTo(LAIR.x + (g.time * 7 % 3) - 1.5, LAIR.z - 1.6, 2.7, 0.8)) { n.letGo(new THREE.Vector3(0, 1, -0.6)); mode = 'wait'; timer = 14; want = null; }
      } else { n.rig.anim = 'grabby'; if (n.goTo(LAIR.x, LAIR.z, 4.3, 0.7)) { mode = 'wait'; timer = 16; } }
      return true;
    },
    onOla(n: Npc, _p: unknown, d: number, mega: boolean) {
      if (d > (mega ? 14 : 5.5) || n.busy) return true;
      const caught = !!n.held; if (caught) { n.letGo(new THREE.Vector3(0, 4, 0)); g.tasks.done('grump', n.pos); }
      mode = 'flee'; want = null;
      n.react([{ anim: 'startle', for: 0.7, say: caught ? '¡GRRRR! 🎁' : '¡Grrr!', voice: 'ay' }]); n.body.setLinvel({ x: 0, y: 4, z: 0 }, true); return true;
    }
  };
}

/** A child who plays football: runs after the ball and kicks it at the goal. */
function striker(g: Game) {
  let rest = 0;
  return (n: Npc) => {
    const ball = g.village.props.filter(p => p.id === 'football' && !p.holder && p.pos.x > 55 && p.pos.x < 74 && p.pos.z > -19 && p.pos.z < -7).sort((a, b) => n.dist(a.pos.x, a.pos.z) - n.dist(b.pos.x, b.pos.z))[0];
    if (!ball || (rest -= 1 / 60) > 0) return false; const gx = 73.6 - ball.pos.x, gz = -13 - ball.pos.z, l = Math.hypot(gx, gz) || 1, bx = ball.pos.x - (gx / l) * 0.55, bz = ball.pos.z - (gz / l) * 0.55; n.rig.anim = 'idle';
    if (n.goTo(bx, bz, 3.4, 0.5) || n.dist(ball.pos.x, ball.pos.z) < 0.75) { n.yaw = Math.atan2(gx, gz); const k = rand(4, 8.5); ball.body.setLinvel({ x: (gx / l) * k, y: rand(1.5, 3.4), z: (gz / l) * k + rand(-1.6, 1.6) }, true); ball.idle = 0; if (g.nearness(n.pos) > 0.1) audio.impact('ball', 6); n.react([{ anim: 'kick', for: 0.3 }]); rest = rand(0.4, 1.6); if (Math.random() < 0.08) { rest = 6; n.say('🥵', undefined, 1.5, true); } }
    return true;
  };
}
const beside = (g: Game, id: string, off: number) => (n: Npc) => { const a = g.npcs.find(q => q.id === id)!, x = a.pos.x + Math.cos(a.yaw) * off, z = a.pos.z - Math.sin(a.yaw) * off, d = n.dist(x, z); if (d > 0.7) { n.goTo(x, z, d > 3 ? 2.6 : 1.7, 0.5); n.rig.anim = 'idle'; } else { n.turn(a.yaw, 4); n.rig.anim = a.rig.speed < 0.2 && a.rig.anim !== 'idle' ? a.rig.anim : 'idle'; } return true; };

/** Bounces up and down on the castle floor. */
const hopper = (x: number, z: number, off: number) => (n: Npc) => { const t = (n.game.time + off) * 1.25 % 1; n.place(x + Math.sin(n.game.time * 0.7 + off) * 0.5, heightAt(x, z) + 0.6 + 4 * t * (1 - t) * 0.85, z); n.rig.anim = 'cheer'; };

export function villagers(g: Game): Cast[] {
  if (TOY) return []; if (TRAIN) return passengers(g); if (ZOMBIE) return zombieCast(g); if (BERLIN) return berliners(g); if (PL) return neighbours(g);
  const v = g.village, chairs = v.props.filter(p => p.id === 'chair'), at = (x: number, z: number) => chairs.find(c => Math.hypot(c.home.p.x - x, c.home.p.z - z) < 0.3)!;
  const ramonChair = at(-16.58, 11.6), gr = grump(g), L = v.mish, shop = (x: number, z: number, face: number, o: Partial<Step> & { for: number }): Step => ({ at: L(x, z), face: g.mishYaw + face, ...o });
  const pour = (dx: number, dz: number) => (n: Npc) => { if (Math.random() < 0.3) fx.bit(n.pos.x + dx * 0.65, n.pos.y + 0.8, n.pos.z + dz * 0.65, dx * 0.9, 0.3, dz * 0.9, 0xbfeaf2, 0.03, 0.45); };
  return [
    { id: 'abuela', look: 'abuela', voice: [215, 1.08], at: [-9.4, -56.4], speed: 0.85, hello: ['¡Hola, cariño!', '¡Hola, mi vida!'], steps: [
      { at: [-18.1, -55.8], face: W, do: 'water', for: 9, tool: 'wateringcan', tick: pour(-1, 0) }, { at: [-18.1, -52.2], face: W, do: 'water', for: 8, tool: 'wateringcan', tick: pour(-1, 0), say: '🍅' },
      { at: [-8.2, -54.4], face: N, do: 'cook', for: 7, say: '🧦' }, { at: [-6.6, -57.6], face: S, do: 'sweep', for: 9, tool: 'broom' }, { at: [-9.6, -59.3], face: S, do: 'knit', for: 15, seat: 0.45, say: '🧶' }, { at: [-8.6, -56], face: S, do: 'idle', for: 5 }] },
    { id: 'paco', look: 'paco', voice: [125, 0.97], at: [-12, -24.2], hat: 'strawhat', hello: ['¡Hola, peques!', '¡Hola, hola!'], steps: [
      { at: [-12, -24], face: S, do: 'call', for: 9, say: '¡Naranjas! 🍊' }, { at: [-7.5, -24], face: S, do: 'cook', for: 8, say: '¡Pescado! 🐟' }, { at: [-3, -24], face: S, do: 'call', for: 8, say: '¡Pan y queso! 🧀' }, { at: [-5.6, -19.2], face: W, do: 'sweep', for: 8, tool: 'broom' }] },
    { id: 'juguetera', look: 'juguetera', voice: [205, 1.05], at: [1.5, -24], hello: ['¡Hola, hola! 🪀'], steps: [{ at: [1.5, -24], face: S, do: 'call', for: 9, say: '¡Juguetes! 🤖' }, { at: [6, -24], face: S, do: 'cook', for: 7, say: '🍭' }, { at: [10.5, -24], face: S, do: 'idle', for: 8, say: '🎄' }] },
    { id: 'tendera', look: 'tendera', voice: [198, 1.04], at: [-12, -15.1], hello: ['¡Hola, guapos!'], steps: [{ at: [-12, -15], face: S, do: 'cook', for: 8, say: '🧣' }, { at: [-3, -15], face: S, do: 'call', for: 9, say: '¡Cerámica! 🏺' }, { at: [10.5, -15], face: S, do: 'call', for: 8, say: '¡Sombreros! 🎩' }] },
    { id: 'jardinero', look: 'jardinero', voice: [112, 0.95], at: [-7.5, -15.1], speed: 0.85, hello: ['¡Hola, hola! 🌱'], steps: [{ at: [-7.5, -15], face: S, do: 'call', for: 8, say: '¡Flores! 🌺' }, { at: [-9, -10.9], face: N, do: 'water', for: 8, tool: 'wateringcan', tick: pour(0, -1) }, { at: [-5.8, -11], face: N, do: 'water', for: 6, tool: 'wateringcan', tick: pour(0, -1) }] },
    { id: 'tendero', look: 'tendero', voice: [120, 0.98], at: [1.5, -15.1], hello: ['¡Hola, amigos!'], steps: [{ at: [1.5, -15], face: S, do: 'think', for: 8, say: '🔍' }, { at: [6, -15], face: S, do: 'call', for: 8, say: '¡Música! 🥁' }, { at: [3.8, -15.6], face: S, do: 'read', for: 12, seat: 0.45, tool: 'book' }] },
    { id: 'pepa', look: 'pepa', voice: [185, 1.02], at: [18.6, -23.6], hello: ['¡Hola, mis niños! 🥨'], calm: true, steps: [{ at: [18.4, -20.9], face: S, do: 'cook', for: 14, fix: 0.42, say: '¡Churros! 🍫' }, { at: [19.2, -20.9], face: S, do: 'call', for: 7, fix: 0.42, say: '¡Calentitos!' }] },
    { id: 'agente', look: 'agente', voice: [118, 0.96], at: [22, -28], hat: 'policecap', hello: ['¡Hola, ciudadanos!'], steps: [{ at: [23.4, -28.6], face: S, do: 'whistle', for: 7, say: '🚗👉' }, { at: [14.6, -18.4], face: W, do: 'crossed', for: 6 }, { at: [16.4, -10.6], face: N, do: 'think', for: 6 }, { at: [-14.6, -18], face: E, do: 'idle', for: 5 }, { at: [23.2, -20], face: E, do: 'crossed', for: 6, say: '🧐' }] },
    { id: 'luis', look: 'luis', voice: [150, 1], at: [-17.2, 8.8], hello: ['¡Hola!', '¡Hola, chicos!'], steps: [
      { at: [-17.2, 8.6], face: N, do: 'idle', for: 4 }, { at: [-22, 11.4], face: N, do: 'tray', for: 4, tool: 'tray', say: '☕' }, { at: [-17.2, 8.6], face: N, do: 'idle', for: 4 }, { at: [-12.8, 11.5], face: N, do: 'tray', for: 4, tool: 'tray', say: '🥤' }, { at: [-18.2, 13], face: N, do: 'tray', for: 4, tool: 'tray', say: '☕' }, { at: [-20, 8.9], face: N, do: 'cook', for: 8 }, { at: [-24.6, 14.6], face: E, do: 'idle', for: 6, say: '🥱' }],
      onOla: (n, _p, d) => {
        if (n.rig.anim !== 'tray' || d > 4.2 || n.busy) return false;
        const f = [Math.sin(n.yaw), Math.cos(n.yaw)], y = n.pos.y + 1.15;
        for (const [id, up] of [['tray', 0], ['juice', 0.1], ['cup', 0.1]] as const) { const p = v.add(id, n.pos.x + f[0] * 0.75 + (id === 'cup' ? 0.15 : id === 'juice' ? -0.12 : 0), n.pos.z + f[1] * 0.75, { y: y + up, temp: true }); p.body.setLinvel({ x: f[0] * 1.6, y: 3.6, z: f[1] * 1.6 }, true); p.body.setAngvel({ x: 5, y: 1, z: 4 }, true); }
        n.react([{ anim: 'startle', for: 1, say: '¡AAAY! ❗', voice: 'ay' }, { anim: 'shrug', for: 1.4, say: '😩', voice: 'jo' }]); n.at = 0; g.tasks.done('tray', n.pos); return true;
      } },
    { id: 'ramon', look: 'ramon', voice: [110, 0.95], at: [-19.5, 14], hat: 'flatcap', speed: 0.8, hello: ['¡Hola, jóvenes!'], calm: true, steps: [
      { at: [-15.7, 12.4], do: 'read', for: 17, chair: ramonChair, tool: 'newspaper' }, { at: [-25.4, 15.4], face: E * 0.4, do: 'reach', for: 5, say: '🐦', tick: n => { if (Math.random() < 0.08) fx.bit(n.pos.x, n.pos.y + 0.8, n.pos.z + 0.4, (Math.random() - 0.5) * 2, 1, 1.5, 0xe6d3a7, 0.03, 0.8); } }] },
    { id: 'manolo', look: 'manolo', voice: [118, 0.94], at: [PIER.x, PIER.z1 - 4], hat: 'bucketHat', hello: ['¡Hola, marineros!'], steps: [
      { at: [PIER.x + 0.2, PIER.z1 - 0.7], face: S, do: 'fish', for: 24, tool: 'rod', say: '🎣' }, { at: [PIER.x + 0.6, PIER.z1 - 3.6], face: E * 0.8, do: 'reach', for: 3, say: '🐟' }, { at: [PIER.x - 0.4, PIER.z1 - 0.7], face: S, do: 'fish', for: 20, tool: 'rod' }, { at: [PIER.x, PIER.z0 + 8], face: W, do: 'call', for: 4 }],
      onOla: (n, _p, d) => { if (n.rig.anim !== 'fish' || d > 3.8 || n.busy || n.pos.z < PIER.z1 - 1.8) return false; n.plunge(n.pos.x, PIER.z1 + 1.8); return true; } },
    { id: 'olga', look: 'olga', voice: [205, 1.07], at: [12, 30], hat: 'sunhat', hello: ['¡Hola!', 'Hello! ¡Hola!'], calm: true, steps: [
      { at: [16.6, 28.9], face: N, do: 'lie', for: 18, lie: 0.05, say: '😎' }, { at: [13, 34], face: S, do: 'cheer', for: 5, say: '🌊' }, { at: [15.4, 24.6], face: N * 0.95, do: 'photo', for: 5, say: '📸' }, { at: [36.6, 26.4], face: E, do: 'idle', for: 5, say: '🍍' }] },
    { id: 'klaus', look: 'klaus', voice: [108, 0.92], at: [30, 6], hello: ['¡Hola! Hallo!'], calm: true, steps: [{ at: [32.2, 4.4], face: N, do: 'think', for: 6, say: '🍦❓' }, { at: [-11.4, 42.6], face: S, do: 'photo', for: 7, say: '📸' }, { at: [-14, 37.6], face: S, do: 'photo', for: 6, say: '👑' }, { at: [66, 4.4], face: N, do: 'idle', for: 6, say: '🎁' }, { at: [66, -52.6], face: N, do: 'photo', for: 8, say: '📸' }] },
    { id: 'lucia', look: 'lucia', voice: [190, 1.05], at: [-24, -44], hat: 'bluecap', speed: 1.25, hello: ['¡Hola! ✉️'], calm: true, steps: ([[-25.4, -45.1, N], [14.5, -45.9, N], [30.6, -45.9, N], [38.2, 4.2, N], [-26.4, 10.6, N]] as const).map(([x, z, f]) => ({ at: [x, z] as [number, number], face: f, do: 'reach' as const, for: 2.6, tool: 'letter' as const, say: '✉️' })) },
    { id: 'nina', look: 'nina', voice: [225, 1.1], at: [CART.x, CART.z - 1.3], hello: ['¡Hola! ¿Un helado? 🍦'], calm: true, steps: [{ at: [CART.x, CART.z - 1.15], face: S, do: 'cook', for: 12 }, { at: [CART.x - 0.4, CART.z - 1.15], face: S, do: 'wave', for: 3, say: '¡Helados! 🍦' }] },
    { id: 'santa', look: 'santa', voice: [92, 0.9], at: [CAMP.x + 2.6, CAMP.z], hat: 'santahat', speed: 0.95, hello: ['¡Jo, jo, hola!', '¡Hola, hola, hola!'], calm: true,
      brain: n => { if (!g.radioNear(n.pos)) return false; if (n.rig.anim !== 'dance') { n.stand(); n.say('¡Jo, jo, jo! 🕺', 'hoho'); } n.rig.anim = 'dance'; n.turn(S, 4); g.tasks.done('dance', n.pos); return true; }, steps: [
        { at: [CAMP.x + 2.6, CAMP.z - 0.85], face: S, do: 'guitar', for: 22, seat: 0.45, tool: 'guitar', say: '🎶' }, { at: [SLEIGH.x - 3, SLEIGH.z + 0.6], face: E, do: 'laugh', for: 7, say: '¡Jo, jo, jo!' }, { at: [61, 32.6], face: S, do: 'cheer', for: 5, say: '🌊' }, { at: [TREE.x + 3.4, TREE.z + 2.4], face: W, do: 'laugh', for: 9, say: '¡Feliz Navidad! 🎄' }] },
    { id: 'refunfuno', look: 'refunfuno', voice: [82, 1.12], at: [LAIR.x, LAIR.z], calm: true, hello: ['Grrr…'], steps: [{ at: [LAIR.x, LAIR.z], for: 5 }], brain: gr.brain, onOla: gr.onOla },
    { id: 'hektor', look: 'hektor', voice: [115, 0.98], at: L(2.6, -5.8), hello: ['¡Hola, campeones!', '¡Hola, hola!'], steps: [shop(2.9, -5.7, 0, { do: 'cook', for: 9, say: '🎁' }), shop(-2.4, -6, N, { do: 'reach', for: 5, say: '🧵' }), shop(0.4, 1.7, 0, { do: 'call', for: 8, say: '¡Pasad, pasad!' }), shop(-3.4, -3.6, W, { do: 'cook', for: 6, say: '👗' })] },
    { id: 'marta', look: 'marta', voice: [212, 1.06], at: L(-0.6, -3), hello: ['¡Hola, amores!', '¡Hola! 💛'], steps: [shop(-0.4, -3, 0, { do: 'baby', for: 12, say: '👶💤' }), shop(1.6, 1.4, 0, { do: 'baby', for: 9 }), shop(1.2, -5.8, 0, { do: 'baby', for: 8, say: '💍' })],
      onOla: (n, p, d, mega) => { if (d < (mega ? 9 : 5)) { g.coo(!mega, n.pos); if (!mega && !n.busy) { n.react([{ anim: 'baby', for: 1.8, say: '¡Mira, Dafne! 💛', voice: 'ola', face: p }]); return true; } } return false; } },
    { id: 'pintora', look: 'pintora', voice: [195, 1.03], at: [-10, 32.8], hat: undefined, hello: ['¡Hola! 🎨'], steps: [{ at: [-9.35, 32.25], face: 2.64, do: 'paint', for: 16, tool: 'brush', say: '🎨' }, { at: [-10.6, 33.6], face: 2.5, do: 'think', for: 5, say: '🤔' }] },
    { id: 'rafa', look: 'rafa', voice: [122, 0.99], at: [-7.6, 21.6], hello: ['¡Hola, artistas! 🎶'], steps: [{ at: [-7.4, 20.6], face: -0.7, do: 'guitar', for: 24, seat: 0.45, tool: 'guitar', say: '🎶' }, { at: [-8.8, 21.8], face: -0.4, do: 'clap', for: 5, say: '👏' }] },
    { id: 'leo', look: 'leo', voice: [290, 1.24], at: [60, -13], hello: ['¡Hola!', '¡Hola! ⚽'], calm: true, brain: striker(g), steps: [{ at: [60, -11], face: E, do: 'cheer', for: 4 }, { at: [57.6, -15], face: E, do: 'idle', for: 4 }] },
    { id: 'vega', look: 'vega', voice: [320, 1.27], at: [61, -24], hello: ['¡Hola, hola!', '¡Hola! 🎀'], calm: true, steps: [{ at: [60.6, -24.4], face: S, do: 'spin', for: 6, say: '💃' }, { at: [66.2, -28.6], face: E, do: 'reach', for: 5, say: '🦆' }, { at: [58.4, -23.6], face: W, do: 'cheer', for: 4 }, { at: [64.4, -21.4], face: E, do: 'idle', for: 5, say: '🧸' }] },
    { id: 'pareja_a', look: 'pareja_a', voice: [208, 1.05], at: [-32.5, 7.4], hello: ['¡Hola! 💕'], calm: true, steps: [{ at: [-29, 16.6], face: N, do: 'photo', for: 6, say: '⛲' }, { at: [-14, 27.6], face: S, do: 'chat', for: 9 }, { at: [-6.8, 37], face: S + 0.6, do: 'hug', for: 9, say: '💕' }, { at: [-46, -13.4], face: 0.7, do: 'think', for: 6, say: '🛍️' }, { at: [-64.4, -11.4], face: W, do: 'cheer', for: 7, say: '🎳' }] },
    { id: 'pareja_b', look: 'pareja_b', voice: [128, 0.99], at: [-33.5, 7.4], hello: ['¡Hola! 💕'], calm: true, brain: beside(g, 'pareja_a', 0.75), steps: [{ at: [-29, 16], for: 5 }] },
    { id: 'vecina', look: 'vecina', voice: [200, 1.03], at: [28, -44.6], hello: ['¡Hola, vecinitos!'], calm: true, steps: [{ at: [29.8, -46], face: S, do: 'sweep', for: 9, tool: 'broom' }, { at: [16.8, -45.4], face: N, do: 'water', for: 6, tool: 'wateringcan', tick: pour(0, -1) }, { at: [-41.2, -44.2], face: N, do: 'cook', for: 8, say: '🫖' }, { at: [-15, -46.2], face: N, do: 'clap', for: 7, say: '👏' }] },
    { id: 'vecino', look: 'vecino', voice: [116, 0.97], at: [20, -44], hello: ['¡Hola, chavales!'], calm: true, steps: [{ at: [20.7, -44.4], face: E, do: 'chat', for: 9, say: '⚽💬' }, { at: [38.4, -45], face: S, do: 'read', for: 9, tool: 'newspaper', seat: 0.45 }, { at: [-44.2, -43.9], face: N, do: 'think', for: 7, say: '🛵❓' }, { at: [-10.4, -45.6], face: E, do: 'chat', for: 9, say: '⚽🥅' }] },
    // The regulars of El Sevillano.
    { id: 'curro', look: 'curro', voice: [128, 0.99], at: [-16.4, -57.6], hello: ['¡Hola, artistas!'], steps: [
      { at: [-16.4, -60.35], face: S, do: 'cook', for: 12, fix: 0, say: '🍺' }, { at: [-14.6, -60.35], face: S, do: 'call', for: 6, fix: 0, say: '¡Marchando! 🫒' }, { at: [-18, -60.35], face: S, do: 'chat', for: 7, fix: 0, say: '💬' }, { at: [-15.6, -53.6], face: S, do: 'tray', for: 5, tool: 'tray', say: '🍽️' }, { at: [-13.8, -51.4], face: E, do: 'tray', for: 4, tool: 'tray', say: '🥤' }] },
    { id: 'carmen', look: 'carmen', voice: [205, 1.05], at: [-7.4, -49.2], hello: ['¡Hola, mi arma!'], steps: [
      { at: [-7.4, -51.3], face: S, do: 'dance', for: 13, fix: 0.36, say: '💃' }, { at: [-7.1, -51], face: S, do: 'clap', for: 6, fix: 0.36, say: '👏' }, { at: [-7.7, -51.2], face: S, do: 'spin', for: 5, fix: 0.36, say: '¡Olé! 🌹' }, { at: [-10.2, -50.3], face: W, do: 'chat', for: 8, say: '💬' }] },
    { id: 'domingo', look: 'domingo', voice: [105, 0.93], at: [-14.4, -48.6], hat: 'flatcap', speed: 0.75, calm: true, hello: ['¡Hola, chiquillos!'], steps: [
      { at: [-13.95, -49.4], face: E, do: 'think', for: 14, seat: 0.73, say: '🎲' }, { at: [-13.95, -49.4], face: E, do: 'reach', for: 3, seat: 0.73, say: '¡Dominó!' }, { at: [-13.95, -49.4], face: E, do: 'laugh', for: 5, seat: 0.73 }] },
    { id: 'eusebio', look: 'eusebio', voice: [112, 0.96], at: [-11.4, -48.6], speed: 0.75, calm: true, hello: ['¡Hola, hola!'], steps: [
      { at: [-12.05, -49.4], face: W, do: 'crossed', for: 9, seat: 0.73, say: '¡Tramposo! 😤' }, { at: [-12.05, -49.4], face: W, do: 'think', for: 11, seat: 0.73, say: '🤔' }, { at: [-12.05, -49.4], face: W, do: 'chat', for: 7, seat: 0.73, say: '💬' }] },
    { id: 'paqui', look: 'paqui', voice: [190, 1.02], at: [-12.2, -57.6], hello: ['¡Hola, hermosos!'], steps: [
      { at: [-12.2, -57.2], face: S, do: 'cook', for: 15, say: '🥘' }, { at: [-12.2, -57.2], face: S, do: 'call', for: 6, say: '¡A comer! 🥘' }, { at: [-11.1, -55.4], face: W, do: 'think', for: 5, say: '🍋' }] },
    { id: 'gwen', look: 'gwen', voice: [214, 1.07], at: [-15.2, -57], hat: 'sunhat', calm: true, hello: ['¡Hola! ¡Hola!'], steps: [
      { at: [-15.7, -58.45], face: N, do: 'chat', for: 12, seat: 0.73, say: '🍹' }, { at: [-9.4, -48.9], face: 2.6, do: 'photo', for: 6, say: '📸' }, { at: [-15.2, -54.66], face: N, do: 'cheer', for: 9, seat: 0.45, say: '😋' }, { at: [2.4, -45.4], face: N, do: 'photo', for: 5, say: '📸' }] },
    { id: 'toni', look: 'toni', voice: [140, 1.02], at: [30, -43.4], hat: 'helmet', speed: 1.5, calm: true, hello: ['¡Hola, máquinas! 📦'], steps: ([[43.4, -45.6, N], [31.4, -45.6, N], [22.4, -45.6, N], [6, -45.8, N], [-15.6, -45.7, N], [-33.2, -45.6, N], [-58, -44, W]] as const).map(([x, z, f]) => ({ at: [x, z] as [number, number], face: f, do: 'reach' as const, for: 3, tool: 'parcel' as const, say: '📦' })) },
    { id: 'ines', look: 'ines', voice: [196, 1.02], at: [-69, -46], speed: 0.85, calm: true, hello: ['¡Hola, bichillos!'], steps: [{ at: [-70.2, -48.4], face: S, do: 'sweep', for: 11, tool: 'broom' }, { at: [-62.2, -46.6], face: N, do: 'idle', for: 8, say: '🙏✨' }, { at: [-74.6, -44.6], face: E, do: 'water', for: 7, tool: 'wateringcan', tick: pour(1, 0) }, { at: [-66.4, -43.2], face: S, do: 'wave', for: 4, say: '🫏💛' }] },
    { id: 'mateo', look: 'mateo', voice: [300, 1.25], at: [8, -43.4], calm: true, hello: ['¡Hola! 🛹', '¡Hola, hola!'], steps: [{ at: [4.4, -42.6], face: S, do: 'cheer', for: 4 }, { at: [56, -41.8], face: E, do: 'cheer', for: 9, say: '🛹' }, { at: [-3.4, -42.4], face: E, do: 'spin', for: 5 }, { at: [-15.4, -46], face: N, do: 'cheer', for: 6, say: '🪅' }] },
    // More neighbours of Calle Huertos.
    { id: 'fina', look: 'fina', voice: [218, 1.08], at: [-29.6, -44.4], speed: 0.8, calm: true, hello: ['¡Hola, hermosos!'], steps: [{ at: [-28.75, -45.98], face: S, do: 'chat', for: 13, seat: 0.45, say: '💬' }, { at: [-28.75, -45.98], face: S, do: 'laugh', for: 5, seat: 0.45 }, { at: [-28.75, -45.98], face: S, do: 'knit', for: 11, seat: 0.45, say: '🧶' }] },
    { id: 'merche', look: 'merche', voice: [196, 1.02], at: [-27, -44.4], speed: 0.8, calm: true, hello: ['¡Hola, tesoros!'], steps: [{ at: [-27.95, -45.98], face: S, do: 'crossed', for: 7, seat: 0.45, say: '🤨' }, { at: [-27.95, -45.98], face: S, do: 'chat', for: 9, seat: 0.45, say: '💬' }, { at: [-27.95, -45.98], face: S, do: 'laugh', for: 6, seat: 0.45, say: '😂' }] },
    { id: 'borja', look: 'borja', voice: [130, 1], at: [-30, -41.8], speed: 1.9, calm: true, hello: ['¡Hola, campeones! 🏃'], steps: [{ at: [44.6, -41.2], face: W, do: 'cheer', for: 4, say: '🏃💨' }, { at: [-2.6, -41.4], face: N, do: 'crossed', for: 3, say: '😮‍💨' }, { at: [-55.4, -43.4], face: E, do: 'spin', for: 4, say: '💪' }, { at: [-20.4, -41.8], face: N, do: 'cheer', for: 3 }] },
    { id: 'lupe', look: 'lupe', voice: [202, 1.05], at: [-37, -43.4], calm: true, hello: ['¡Hola, guapísimos!'], steps: [{ at: [-37.4, -43.6], face: N, do: 'think', for: 6, tool: 'basket', say: '🍅❓' }, { at: [-29.4, -44.5], face: N, do: 'chat', for: 9, tool: 'basket', say: '💬' }, { at: [-53.4, -44.6], face: N, do: 'reach', for: 5, tool: 'basket', say: '🍿' }, { at: [12.4, -45], face: N, do: 'think', for: 6, tool: 'basket', say: '🌿❓' }, { at: [27.4, -45], face: W, do: 'chat', for: 7, tool: 'basket', say: '💬' }] },
    { id: 'kiko', look: 'kiko', voice: [305, 1.25], at: [14, -42.6], calm: true, hello: ['¡Hola! ⚽', '¡Hola, hola!'], steps: [{ at: [14.4, -42.4], face: E, do: 'kick', for: 0.6 }, { at: [22.6, -42.2], face: W, do: 'cheer', for: 5, say: '⚽' }, { at: [-31.6, -43.2], face: E, do: 'cheer', for: 6, say: '📦😈' }, { at: [-49.6, -42.8], face: W, do: 'cheer', for: 7, say: '🎈' }, { at: [18.6, -41.8], face: N, do: 'spin', for: 4 }] },
    // Out at the edges.
    { id: 'rosario', look: 'rosario', voice: [204, 1.04], at: [-70, 15.2], hello: ['¡Hola, corazones! 🎂'], steps: [{ at: [-69.4, 15], face: N, do: 'cook', for: 9, say: '🎂' }, { at: [-72.8, 15.8], face: W, do: 'clap', for: 7, say: '👏' }, { at: [-66.6, 16.6], face: S, do: 'call', for: 6, say: '🪅' }, { at: [-68.6, 12.6], face: S, do: 'cook', for: 7, say: '🧁' }] },
    { id: 'lola', look: 'lola', voice: [315, 1.26], at: [CASTLE.x, 18.8], calm: true, hello: ['¡Hola! 👑'], steps: [{ at: [CASTLE.x - 0.9, 18.6], face: S, do: 'cheer', for: 14, fix: 0.6, tick: hopper(CASTLE.x - 0.9, CASTLE.z + 0.4, 0) }, { at: [-70.4, 15.2], face: N, do: 'cheer', for: 6, say: '🎂😍' }, { at: [-68, 17.2], face: E, do: 'spin', for: 5, say: '💃' }] },
    { id: 'hugo', look: 'hugo', voice: [305, 1.25], at: [CASTLE.x + 1, 18.8], calm: true, hello: ['¡Hola, hola! 🎉'], steps: [{ at: [CASTLE.x + 1, 18.6], face: S, do: 'cheer', for: 18, fix: 0.6, tick: hopper(CASTLE.x + 1, CASTLE.z - 0.4, 1.3) }, { at: [-68.2, 15.2], face: N, do: 'reach', for: 5, say: '🍿' }] },
    { id: 'genaro', look: 'genaro', voice: [104, 0.93], at: [COOP.x + 1.4, COOP.z + 2], hat: 'strawhat', speed: 0.85, hello: ['¡Hola, zagales! 🐔'], steps: [{ at: [COOP.x + 0.6, COOP.z + 2.4], face: S, do: 'reach', for: 9, say: '🐔🌽', tick: n => { if (Math.random() < 0.08) fx.bit(n.pos.x, n.pos.y + 0.8, n.pos.z + 0.4, rand(-1, 1), 1, 1.5, 0xf0c457, 0.03, 0.8); } }, { at: [MILL.x - 3.2, MILL.z + 3.4], face: E, do: 'think', for: 7, say: '🌬️' }, { at: [72.2, -49.2], face: S, do: 'water', for: 8, tool: 'wateringcan', tick: pour(0, 1) }, { at: [70.2, -54.4], face: E, do: 'wave', for: 5, say: '🫏💛' }] },
    { id: 'chema', look: 'chema', voice: [122, 0.99], at: [-68, -10.8], hello: ['¡Hola, campeones! 🎳'], calm: true, steps: [{ at: [-68, -10.8], face: N, do: 'call', for: 8, say: '🎳❗' }, { at: [-77, -10.6], face: N, do: 'clap', for: 7, say: '👏' }, { at: [-65.6, -17.2], face: S, do: 'crossed', for: 7, say: '😎' }] },
    { id: 'abril', look: 'abril', voice: [230, 1.1], at: [58, -41.6], calm: true, hello: ['¡Hola, cracks! 🛹'], steps: [{ at: [60.6, -41.4], face: N, do: 'cheer', for: 6, say: '🛹🔥' }, { at: [55.4, -45.4], face: S, do: 'dance', for: 8, say: '🎶' }, { at: [67.2, -41.2], face: E, do: 'crossed', for: 6, say: '😏' }] }
  ];
}
