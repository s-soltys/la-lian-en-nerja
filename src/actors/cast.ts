import * as THREE from 'three';
import { audio } from '../core/audio';
import type { Game } from '../game/game';
import { fx } from '../game/fx';
import { CART, LAIR, SLEIGH, TREE } from '../world/map';
import type { Prop } from '../world/props';
import { LOOKS } from './person';
import type { Cast, Npc } from './npc';

const N = Math.PI, S = 0, E = Math.PI / 2, W = -Math.PI / 2;

/** The purple grump: creeps to the tree, takes a present, carries it off to his boat. */
function grump(g: Game) {
  let mode: 'wait' | 'go' | 'back' | 'flee' = 'wait', timer = 9, want: Prop | null = null;
  const lairSpot = () => [LAIR.x + (g.time * 7 % 2) - 0.4, LAIR.z + 0.7] as const;
  const loot = (p: Prop) => p.def.gift && Math.hypot(p.pos.x - TREE.x, p.pos.z - TREE.z) < 4.6 && !p.holder;
  return {
    brain(n: Npc) {
      if (mode === 'wait') {
        const there = n.goTo(LAIR.x, LAIR.z + 0.6, 2); n.rig.anim = there ? 'laugh' : 'idle'; if (there) { n.turn(S, 5); timer -= 1 / 60; }
        if (timer <= 0) { want = g.village.props.filter(loot).sort((a, b) => n.dist(a.pos.x, a.pos.z) - n.dist(b.pos.x, b.pos.z))[0] ?? null; if (want) { mode = 'go'; n.say('🤫🎁'); } else timer = 12; }
      } else if (mode === 'go') {
        if (!want || want.dead || !loot(want)) { mode = 'wait'; timer = 2; want = null; return true; }
        n.rig.anim = 'sneak';
        if (n.goTo(want.pos.x, want.pos.z, 2.3, 1) || n.dist(want.pos.x, want.pos.z) < 1) { want.take(n); n.held = want; want.touchedBy = -1; mode = 'back'; n.react([{ anim: 'reach', for: 0.5 }, { anim: 'laugh', for: 1, say: '¡Je, je, je!', voice: 'hoho', face: 'keep' }]); }
      } else if (mode === 'back') {
        if (!n.held) { mode = 'flee'; return true; }
        n.rig.anim = 'carry'; if (n.goTo(...lairSpot(), 2.5, 0.8)) { n.letGo(new THREE.Vector3(0, 1, 0.6)); mode = 'wait'; timer = 14; want = null; }
      } else { n.rig.anim = 'grabby'; if (n.goTo(LAIR.x, LAIR.z + 0.6, 4.3, 0.7)) { mode = 'wait'; timer = 16; } }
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

export function villagers(g: Game): Cast[] {
  const v = g.village, chairs = v.props.filter(p => p.id === 'chair'), at = (x: number, z: number) => chairs.find(c => Math.hypot(c.home.p.x - x, c.home.p.z - z) < 0.3)!;
  const ramonChair = at(-20.8, -9.6); const gr = grump(g);
  return [
    { id: 'abuela', look: LOOKS.abuela, voice: [215, 1.08], at: [-56, -18.6], speed: 0.85, hello: ['¡Ola, cariño!', '¡Ola, mi vida!'], steps: [
      { at: [-56.9, -18.2], face: S, do: 'water', for: 9, tool: 'wateringcan', tick: n => { if (Math.random() < 0.3) fx.bit(n.pos.x + 0.1, n.pos.y + 0.8, n.pos.z + 0.65, 0, 0.3, 0.9, 0x9fd2cb, 0.03, 0.45); } },
      { at: [-52.2, -15], face: W, do: 'water', for: 8, tool: 'wateringcan', tick: n => { if (Math.random() < 0.3) fx.bit(n.pos.x - 0.65, n.pos.y + 0.8, n.pos.z, -0.9, 0.3, 0, 0x9fd2cb, 0.03, 0.45); } },
      { at: [-43, -16.4], face: N, do: 'cook', for: 7, say: '🧦' }, { at: [-50, -21], face: S, do: 'sweep', for: 9, tool: 'broom' }, { at: [-41.1, -10.5], face: W, do: 'knit', for: 15, seat: 0.45, say: '🧶' }, { at: [-51, -11.4], face: N, do: 'idle', for: 5 }] },
    { id: 'paco', look: LOOKS.paco, voice: [125, 0.97], at: [19, -15.4], hat: 'strawhat', hello: ['¡Ola, peques!', '¡Ola, ola!'], steps: [
      { at: [19, -15.3], face: S, do: 'call', for: 9, say: '¡Naranjas! 🍊' }, { at: [25.2, -15.3], face: S, do: 'cook', for: 8, say: '¡Pescado! 🐟' }, { at: [31.4, -15.3], face: S, do: 'call', for: 8, say: '¡Turrón! 🍬' }, { at: [24.6, -9.6], face: W, do: 'sweep', for: 8, tool: 'broom' }, { at: [37.6, -15.3], face: S, do: 'idle', for: 7, say: '🎄' }] },
    { id: 'luis', look: LOOKS.luis, voice: [150, 1], at: [-21.5, -15], hello: ['¡Ola!', '¡Ola, chicos!'], steps: [
      { at: [-21.5, -15.2], face: N, do: 'idle', for: 4 }, { at: [-24.8, -10], face: W, do: 'tray', for: 4, tool: 'tray', say: '☕' }, { at: [-21.5, -15.2], face: N, do: 'idle', for: 4 }, { at: [-18.4, -10], face: E, do: 'tray', for: 4, tool: 'tray', say: '🥤' }, { at: [-21.7, -11.2], face: S, do: 'tray', for: 4, tool: 'tray', say: '☕' }, { at: [-16.4, -13.6], face: N, do: 'cook', for: 8 }, { at: [-14.8, -8], face: E, do: 'idle', for: 6, say: '🥱' }],
      onOla: (n, _p, d) => {
        if (n.rig.anim !== 'tray' || d > 4.2 || n.busy) return false;
        const f = [Math.sin(n.yaw), Math.cos(n.yaw)], y = n.pos.y + 1.15;
        for (const [id, up] of [['tray', 0], ['juice', 0.1], ['cup', 0.1]] as const) { const p = v.add(id, n.pos.x + f[0] * 0.75 + (id === 'cup' ? 0.15 : id === 'juice' ? -0.12 : 0), n.pos.z + f[1] * 0.75, { y: y + up, temp: true }); p.body.setLinvel({ x: f[0] * 1.6, y: 3.6, z: f[1] * 1.6 }, true); p.body.setAngvel({ x: 5, y: 1, z: 4 }, true); }
        n.react([{ anim: 'startle', for: 1, say: '¡AAAY! ❗', voice: 'ay' }, { anim: 'shrug', for: 1.4, say: '😩', voice: 'jo' }]); n.at = 0; g.tasks.done('tray', n.pos); return true;
      } },
    { id: 'ramon', look: LOOKS.ramon, voice: [110, 0.95], at: [-19.5, -8], hat: 'flatcap', speed: 0.8, hello: ['¡Ola, jóvenes!'], calm: true, steps: [
      { at: [-20.8, -8.7], do: 'read', for: 17, chair: ramonChair, tool: 'book' }, { at: [-3.6, -5.6], face: N * 0.85, do: 'reach', for: 5, say: '🐦', tick: n => { if (Math.random() < 0.08) fx.bit(n.pos.x, n.pos.y + 0.8, n.pos.z - 0.4, (Math.random() - 0.5) * 2, 1, -1.5, 0xe6d3a7, 0.03, 0.8); } }] },
    { id: 'manolo', look: LOOKS.manolo, voice: [118, 0.94], at: [46, 40], hat: 'bucketHat', hello: ['¡Ola, marineros!'], steps: [
      { at: [46.2, 42.1], face: S, do: 'fish', for: 24, tool: 'rod', say: '🎣' }, { at: [46.6, 39.4], face: E * 0.8, do: 'reach', for: 3, say: '🐟' }, { at: [45.6, 42.1], face: S, do: 'fish', for: 20, tool: 'rod' }, { at: [46, 33], face: W, do: 'call', for: 4 }],
      onOla: (n, _p, d) => { if (n.rig.anim !== 'fish' || d > 3.6 || n.busy || n.pos.z < 41) return false; n.plunge(n.pos.x, 44.6); return true; } },
    { id: 'olga', look: LOOKS.olga, voice: [205, 1.07], at: [-14, 24], hat: 'sunhat', hello: ['¡Ola!', 'Hello! ¡Ola!'], calm: true, steps: [
      { at: [-8.3, 22.8], face: N, do: 'lie', for: 18, lie: 0.1, say: '😎' }, { at: [-6, 27.5], face: S, do: 'cheer', for: 5, say: '🌊' }, { at: [2.4, 25.7], face: N * 0.95, do: 'call', for: 5, say: '📸' }, { at: [CART.x - 1, CART.z + 1.6], face: N, do: 'idle', for: 5, say: '🍦' }] },
    { id: 'lucia', look: LOOKS.lucia, voice: [190, 1.05], at: [-30, -2], hat: 'bluecap', speed: 1.25, hello: ['¡Ola! ✉️'], calm: true, steps: ([[-41.4, -3.7, N], [-12.4, 0, N], [-14, 11.6, S], [31, 11.6, S], [41, -9, N]] as const).map(([x, z, f]) => ({ at: [x, z] as [number, number], face: f, do: 'reach' as const, for: 2.6, tool: 'letter' as const, say: '✉️' })) },
    { id: 'nina', look: LOOKS.nina, voice: [225, 1.1], at: [CART.x, CART.z - 1.2], hello: ['¡Ola! ¿Un helado? 🍦'], calm: true, steps: [{ at: [CART.x, CART.z - 1.15], face: S, do: 'cook', for: 12 }, { at: [CART.x - 0.4, CART.z - 1.15], face: S, do: 'wave', for: 3, say: '¡Helados! 🍦' }] },
    { id: 'santa', look: LOOKS.santa, voice: [92, 0.9], at: [-51.5, 1.6], hat: 'santahat', speed: 0.95, hello: ['¡Jo, jo, ola!', '¡Ola, ola, ola!'], calm: true,
      brain: n => { if (!g.radioNear(n.pos)) return false; if (n.rig.anim !== 'dance') { n.stand(); n.say('¡Jo, jo, jo! 🕺', 'hoho'); } n.rig.anim = 'dance'; n.turn(S, 4); g.tasks.done('dance', n.pos); return true; }, steps: [
      { at: [-51.5, 0.75], face: S, do: 'guitar', for: 22, seat: 0.45, tool: 'guitar', say: '🎶' }, { at: [SLEIGH.x - 3, SLEIGH.z + 0.6], face: E, do: 'laugh', for: 7, say: '¡Jo, jo, jo!', start: () => audio.mumble(92, 0.9, 'hoho') }, { at: [31, 27.6], face: S, do: 'cheer', for: 5, say: '🌊' }, { at: [TREE.x - 3.4, TREE.z + 2], face: E, do: 'laugh', for: 9, say: '¡Feliz Navidad! 🎄' }] },
    { id: 'refunfuno', look: LOOKS.refunfuno, voice: [82, 1.12], at: [LAIR.x, LAIR.z + 0.6], calm: true, hello: ['Grrr…'], steps: [{ at: [LAIR.x, LAIR.z + 0.6], for: 5 }], brain: gr.brain, onOla: gr.onOla }
  ];
}
