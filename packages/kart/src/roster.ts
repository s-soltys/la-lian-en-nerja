import * as THREE from 'three';
import { Rig } from '@kids/core/rig';
import { kartLang, type KartLang } from './i18n';
import { MAT, toon } from '@kids/core/look';
import { kGeo as geo, kMeta as meta, kPart as part, kRepaint as repaint } from './assets';

export type DriverId = 'gaia' | 'elian' | 'marta' | 'hektor';

export interface DriverDef {
  id: DriverId;
  name: string;
  color: string;
  hex: number;
  defaultKart: number;
  seatScale: number;
  voicePitch: [number, number];
}

export const DRIVERS: DriverDef[] = [
  { id: 'gaia', name: 'Gaia', color: '#ec5ea6', hex: 0xec5ea6, defaultKart: 3, seatScale: 1.0, voicePitch: [300, 1.2] },
  { id: 'elian', name: 'Elian', color: '#35b5ab', hex: 0x35b5ab, defaultKart: 1, seatScale: 1.05, voicePitch: [345, 1.28] },
  { id: 'marta', name: 'Marta', color: '#f08f35', hex: 0xf08f35, defaultKart: 2, seatScale: 0.78, voicePitch: [212, 1.06] },
  { id: 'hektor', name: 'Hektor', color: '#5878d6', hex: 0x5878d6, defaultKart: 5, seatScale: 0.74, voicePitch: [115, 0.98] }
];

export interface KartDef {
  id: string;
  icon: string;
  name: Record<KartLang, string>;
  model: string;
  paintFrom?: number;
  paintTo?: number;
  wheel?: string;
  customWheels?: [number, number, number][];
  /** Optional custom procedural chassis builder (returns wheel positions + wheel radius). */
  customChassis?: (chassis: THREE.Group) => { wheels: [number, number, number][]; wheelModel: string; wr: number };
  propeller?: [number, number, number];
  scale: number;
  ry?: number;
  yOff?: number;
  seat: [number, number, number];
  /** Stats on a 1..5 scale, mapped cleanly to arcade driving feel. */
  stats: { speed: number; turn: number; boost: number };
}

export const KARTS: KartDef[] = [
  {
    id: 'pedal_red', icon: '🏎️',
    name: { es: 'Bólido Rojo', pl: 'Czerwony Bolid', en: 'Red Racer' },
    model: 'pedalcar_red', wheel: 'wheel_small', scale: 1.18,
    seat: [0, 0.34, -0.18], stats: { speed: 4, turn: 4, boost: 4 }
  },
  {
    id: 'pedal_blue', icon: '🚙',
    name: { es: 'Rayo Azul', pl: 'Niebieska Strzała', en: 'Blue Bolt' },
    model: 'pedalcar_blue', wheel: 'wheel_small', scale: 1.18,
    seat: [0, 0.34, -0.18], stats: { speed: 4, turn: 5, boost: 3 }
  },
  {
    id: 'pedal_sun', icon: '🌟',
    name: { es: 'Kart Solar', pl: 'Słoneczny Kart', en: 'Sunny Kart' },
    model: 'pedalcar_red', paintFrom: 0xd64a40, paintTo: 0xf4c645, wheel: 'wheel_small', scale: 1.18,
    seat: [0, 0.34, -0.18], stats: { speed: 3, turn: 4, boost: 5 }
  },
  {
    id: 'pedal_pink', icon: '💖',
    name: { es: 'Kart Rosa', pl: 'Różowy Kart', en: 'Pink Comet' },
    model: 'pedalcar_red', paintFrom: 0xd64a40, paintTo: 0xec5ea6, wheel: 'wheel_small', scale: 1.18,
    seat: [0, 0.34, -0.18], stats: { speed: 3, turn: 5, boost: 4 }
  },
  {
    id: 'pedal_mint', icon: '🍀',
    name: { es: 'Kart Menta', pl: 'Miętowy Kart', en: 'Mint Kart' },
    model: 'pedalcar_red', paintFrom: 0xd64a40, paintTo: 0x3cb3a6, wheel: 'wheel_small', scale: 1.18,
    seat: [0, 0.34, -0.18], stats: { speed: 4, turn: 4, boost: 4 }
  },
  {
    id: 'jeep', icon: '🛻',
    name: { es: 'Jeep Safari', pl: 'Jeep Safari', en: 'Safari Jeep' },
    model: 'car_jeep', paintFrom: 0xd64a40, paintTo: 0x5d8a4c, wheel: 'wheel_car', scale: 0.62,
    seat: [0.16, 0.44, -0.14], stats: { speed: 5, turn: 3, boost: 3 }
  },
  {
    id: 'moped', icon: '🛵',
    name: { es: 'Vespa Playa', pl: 'Skuter Plażowy', en: 'Beach Scooter' },
    model: 'moped', scale: 1.0,
    seat: [0, 0.50, -0.22], stats: { speed: 3, turn: 5, boost: 5 }
  },
  {
    id: 'sleigh', icon: '🛷',
    name: { es: 'Trineo Noel', pl: 'Sanie Mikołaja', en: 'Santa Sleigh' },
    model: 'sleigh', scale: 0.64, ry: -Math.PI / 2,
    seat: [0, 0.30, -0.32], stats: { speed: 5, turn: 3, boost: 5 }
  },
  {
    id: 'traktor', icon: '🚜',
    name: { es: 'Tractor Rojo', pl: 'Czerwony Traktor', en: 'Red Tractor' },
    model: 'traktor', scale: 0.72,
    seat: [0, 0.78, -0.42], stats: { speed: 5, turn: 3, boost: 3 }
  },
  {
    id: 'plane', icon: '✈️',
    name: { es: 'Avioneta Turbo', pl: 'Samolot Turbo', en: 'Turbo Biplane' },
    model: 'samolot', propeller: [0, 0, 1.2], scale: 0.7, yOff: 0.56,
    seat: [0, 0.54, -0.14], stats: { speed: 5, turn: 4, boost: 5 }
  },
  {
    id: 'train', icon: '🚂',
    name: { es: 'Tren Madera', pl: 'Drewniana Ciuchcia', en: 'Wooden Loco' },
    model: 'loko_z', wheel: 'kolo_z', scale: 0.68,
    seat: [0, 0.78, -0.48], stats: { speed: 4, turn: 3, boost: 4 }
  },
  {
    id: 'flamingo', icon: '🦩',
    name: { es: 'Flamenco Veloz', pl: 'Szybki Flaming', en: 'Speed Flamingo' },
    model: 'flamingo', scale: 1.04, yOff: 0.54,
    customWheels: [[0.44, 0.17, 0.42], [-0.44, 0.17, 0.42], [0.44, 0.17, -0.42], [-0.44, 0.17, -0.42]],
    seat: [0, 0.44, -0.02], stats: { speed: 3, turn: 5, boost: 5 }
  },
  {
    id: 'eurovan', icon: '🚐',
    name: { es: 'VW Eurovan Azul', pl: 'Niebieski VW Eurovan', en: 'Blue VW Eurovan' },
    model: 'car_van', scale: 0.66,
    customChassis: buildEurovanT4,
    seat: [0, 0.76, 0.18], stats: { speed: 5, turn: 4, boost: 4 }
  }
];

/** Early-2000s Blue Volkswagen Eurovan (T4 facelift): sloped nose, chrome grille badge, panoramic windows, open sunroof cockpit & vertical taillights. */
function buildEurovanT4(chassis: THREE.Group) {
  const blue = toon({ color: 0x2b6cb0 });
  const blueDark = toon({ color: 0x1e4e85 });
  const bumper = toon({ color: 0x2f3138 });
  const glass = toon({ color: 0x8cc7de, transparent: true, opacity: 0.72 });
  const chrome = toon({ color: 0xe6edf2 });
  const light = toon({ color: 0xfff3c4 });
  const amber = toon({ color: 0xf49d37 });
  const tail = toon({ color: 0xd6403a });
  const roof = toon({ color: 0xf2eee4 });

  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, rx = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    m.castShadow = m.receiveShadow = true;
    chassis.add(m);
    return m;
  };

  // Main boxy lower body (VW T4 Eurovan proportions, facing +Z)
  box(1.76, 0.74, 3.22, blue, 0, 0.72, -0.06);
  // Signature early-2000s T4 sloped facelift hood
  box(1.7, 0.44, 0.92, blue, 0, 0.90, 1.38, 0.24);
  // Front & rear black wrap-around T4 bumpers + lower side molding strip
  box(1.84, 0.24, 0.34, bumper, 0, 0.38, 1.72);
  box(1.84, 0.24, 0.3, bumper, 0, 0.38, -1.68);
  for (const s of [-1, 1]) box(0.06, 0.12, 1.48, bumper, s * 0.88, 0.46, 0.02);

  // Rear cabin box (behind the open front sunroof cockpit so driver pokes out clearly!)
  box(1.72, 0.9, 1.74, blue, 0, 1.48, -0.78);
  // Subtle camper pop-top roof cap on rear half + roof rack rails
  box(1.56, 0.12, 1.66, roof, 0, 1.97, -0.78);
  for (const s of [-1, 1]) {
    box(0.06, 0.1, 1.5, bumper, s * 0.62, 2.04, -0.78);
    // Front A-pillars framing the open sunroof windshield
    box(0.11, 0.78, 0.12, blueDark, s * 0.8, 1.42, 0.96, -0.26);
    // T4 black side mirrors
    box(0.16, 0.22, 0.1, bumper, s * 0.96, 1.16, 0.96);
    // Sliding door rail groove on side
    box(0.04, 0.045, 1.35, bumper, s * 0.89, 1.0, -0.68);
    // Panoramic side windows
    box(0.05, 0.56, 1.46, glass, s * 0.86, 1.48, -0.78);
    // Tall vertical T4 rear taillights (red top, amber bottom)
    box(0.24, 0.34, 0.06, tail, s * 0.7, 0.86, -1.68);
    box(0.24, 0.14, 0.06, amber, s * 0.7, 0.62, -1.68);
  }
  // Windshield header bar & glass pane
  box(1.66, 0.1, 0.14, blue, 0, 1.8, 0.84);
  box(1.54, 0.66, 0.06, glass, 0, 1.42, 0.97, -0.26);
  // Rear tailgate window & license plate + chrome trim
  box(1.36, 0.54, 0.05, glass, 0, 1.52, -1.65);
  box(0.54, 0.16, 0.05, chrome, 0, 0.7, -1.68);
  // Dark solid underbody floor pan + raised wheel arch trim + twin roof crossbars (keeps wheels fully visible!)
  box(1.52, 0.12, 2.9, bumper, 0, 0.34, -0.02);
  for (const s of [-1, 1]) {
    box(0.10, 0.12, 0.74, blueDark, s * 0.87, 0.64, 1.08);
    box(0.10, 0.12, 0.74, blueDark, s * 0.87, 0.64, -1.04);
    box(0.05, 0.05, 1.5, chrome, s * 0.87, 1.2, -0.78);
    // Lower front door sills & solid dashboard so seated driver legs never peek through glass or side cutouts
    box(0.18, 0.72, 1.38, blue, s * 0.83, 0.96, 0.36);
    // Front bumper fog lights
    box(0.22, 0.1, 0.06, light, s * 0.56, 0.36, 1.88);
  }
  box(1.58, 0.44, 0.56, bumper, 0, 0.98, 0.86);
  box(1.3, 0.06, 0.1, chrome, 0, 2.08, -0.22);
  box(1.3, 0.06, 0.1, chrome, 0, 2.08, -1.32);

  // Iconic early-2000s T4 front grille, headlights, amber corner blinkers & round chrome VW emblem
  box(0.96, 0.28, 0.06, bumper, 0, 0.74, 1.84);
  for (const s of [-1, 1]) {
    box(0.32, 0.22, 0.06, light, s * 0.6, 0.74, 1.84);
    box(0.12, 0.22, 0.14, amber, s * 0.81, 0.74, 1.78);
  }
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 18), chrome);
  badge.rotation.x = Math.PI / 2;
  badge.position.set(0, 0.76, 1.88);
  chassis.add(badge);
  const badgeIn = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.055, 18), blueDark);
  badgeIn.rotation.x = Math.PI / 2;
  badgeIn.position.set(0, 0.76, 1.885);
  chassis.add(badgeIn);

  return {
    wheels: [
      [0.78, 0.31, 1.08], [-0.78, 0.31, 1.08],
      [0.78, 0.31, -1.04], [-0.78, 0.31, -1.04]
    ] as [number, number, number][],
    wheelModel: 'wheel_car',
    wr: 0.31
  };
}

export const kartName = (k: KartDef) => k.name[kartLang];

const painted = new Map<string, THREE.BufferGeometry>();

function bodyGeo(def: KartDef) {
  if (def.paintFrom === undefined || def.paintTo === undefined) return geo(def.model);
  const key = `${def.model}_${def.paintFrom}_${def.paintTo}`;
  let g = painted.get(key);
  if (!g) {
    g = repaint(geo(def.model), def.paintFrom, def.paintTo);
    painted.set(key, g);
  }
  return g;
}

let sharedShadowTex: THREE.CanvasTexture | null = null;
let sharedShadowGeo: THREE.PlaneGeometry | null = null;

function getShadowOval(): THREE.Mesh {
  if (!sharedShadowTex) {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(32, 32, 4, 32, 32, 30);
    grad.addColorStop(0, 'rgba(18, 22, 34, 0.52)');
    grad.addColorStop(0.58, 'rgba(18, 22, 34, 0.24)');
    grad.addColorStop(1, 'rgba(18, 22, 34, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    sharedShadowTex = new THREE.CanvasTexture(c);
  }
  if (!sharedShadowGeo) {
    sharedShadowGeo = new THREE.PlaneGeometry(1.9, 2.8);
    sharedShadowGeo.rotateX(-Math.PI / 2);
  }
  const mat = new THREE.MeshBasicMaterial({
    map: sharedShadowTex,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1
  });
  const m = new THREE.Mesh(sharedShadowGeo, mat);
  m.renderOrder = 1;
  return m;
}

export interface KartMesh {
  root: THREE.Group;
  tilt: THREE.Group;
  rig: Rig;
  wheels: THREE.Object3D[];
  frontWheels: THREE.Object3D[];
  propeller: THREE.Object3D | null;
  flame: THREE.Mesh;
  shield: THREE.Group;
  shadowBlob: THREE.Mesh;
  headGlow: THREE.Group;
  wr: number;
}

/** Assemble a playable kart + seated character rig out of existing baked models. */
export function buildKartMesh(driver: DriverDef, kart: KartDef): KartMesh {
  const root = new THREE.Group();
  const tilt = new THREE.Group();
  root.add(tilt);

  const chassis = new THREE.Group();
  chassis.scale.setScalar(kart.scale);
  chassis.position.y = (kart.yOff ?? 0) * kart.scale;
  if (kart.ry) chassis.rotation.y = kart.ry;
  tilt.add(chassis);

  // Low slim underbody floor pan strictly beneath wheeled pedal cars (never pokes inside the open cockpit!)
  if (kart.id.startsWith('pedal_')) {
    const pan = new THREE.Mesh(
      new THREE.BoxGeometry(0.60, 0.03, 1.00),
      toon({ color: 0x262933 })
    );
    pan.position.set(0, 0.115, 0.02);
    pan.castShadow = true;
    chassis.add(pan);
  }

  const wheels: THREE.Object3D[] = [];
  const frontWheels: THREE.Object3D[] = [];
  let wr = 0.24;

  if (kart.customChassis) {
    const built = kart.customChassis(chassis);
    wr = built.wr * kart.scale;
    for (const w of built.wheels) {
      const pivot = new THREE.Group();
      pivot.position.set(w[0], w[1], w[2]);
      const spin = part(built.wheelModel);
      pivot.add(spin);
      chassis.add(pivot);
      wheels.push(spin);
      if (w[2] > 0) frontWheels.push(pivot);
    }
  } else {
    const body = new THREE.Mesh(bodyGeo(kart), MAT);
    body.castShadow = body.receiveShadow = true;
    chassis.add(body);

    if (kart.wheel) {
      const m = meta(kart.model);
      wr = (m.wr ?? 0.24) * kart.scale;
      for (const w of m.wheels ?? []) {
        const pivot = new THREE.Group();
        pivot.position.set(w[0], w[1], w[2]);
        const spin = part(kart.wheel);
        pivot.add(spin);
        chassis.add(pivot);
        wheels.push(spin);
        if (w[2] > 0) frontWheels.push(pivot);
      }
    } else if (kart.customWheels) {
      wr = 0.17;
      for (const w of kart.customWheels) {
        const pivot = new THREE.Group();
        pivot.position.set(w[0], w[1], w[2]);
        const spin = part('wheel_small');
        pivot.add(spin);
        tilt.add(pivot);
        wheels.push(spin);
        if (w[2] > 0) frontWheels.push(pivot);
      }
    }
  }

  let propeller: THREE.Object3D | null = null;
  if (kart.propeller) {
    propeller = part('smiglo');
    propeller.position.set(...kart.propeller);
    chassis.add(propeller);
  }

  // Seated driver rig
  const rig = new Rig(driver.id);
  rig.anim = 'drive';
  rig.root.scale.setScalar(driver.seatScale);
  rig.root.position.set(
    kart.seat[0],
    kart.seat[1] - rig.legLen * 0.52 * driver.seatScale,
    kart.seat[2]
  );
  rig.snap();
  tilt.add(rig.root);

  // Boost exhaust glow cone
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.85, 10),
    new THREE.MeshBasicMaterial({ color: 0xffa834, transparent: true, opacity: 0.9 })
  );
  flame.rotation.x = -Math.PI / 2;
  flame.position.set(0, 0.34, -1.15);
  flame.visible = false;
  tilt.add(flame);

  // Glowing rainbow star bubble + 5 orbiting faceted star gems (joyful Mario Kart feel, zero techy wireframe!)
  const shield = new THREE.Group();
  const aura = new THREE.Mesh(
    new THREE.SphereGeometry(1.16, 18, 14),
    new THREE.MeshBasicMaterial({
      color: 0xffe44d,
      transparent: true,
      opacity: 0.20,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  aura.name = 'aura';
  shield.add(aura);

  const gemGeo = new THREE.OctahedronGeometry(0.18, 0);
  const gemCols = [0xff595e, 0xffca3a, 0x8ac926, 0x3bc9db, 0xec5ea6];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const gem = new THREE.Mesh(gemGeo, new THREE.MeshBasicMaterial({ color: gemCols[i] }));
    gem.position.set(Math.cos(a) * 1.18, 0.05 + Math.sin(a * 2) * 0.2, Math.sin(a) * 1.18);
    gem.name = 'gem';
    shield.add(gem);
  }
  shield.position.set(0, 0.72, 0);
  shield.visible = false;
  tilt.add(shield);

  // Night-stage warm headlight glow cones + red taillight markers (enabled on night stages)
  const headGlow = new THREE.Group();
  const beamGeo = new THREE.ConeGeometry(0.65, 3.6, 10, 1, true);
  beamGeo.translate(0, -1.8, 0);
  beamGeo.rotateX(-Math.PI / 2);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfff3b0,
    transparent: true,
    opacity: 0.09,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const tailGeo = new THREE.SphereGeometry(0.11, 6, 6);
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff4242 });
  for (const s of [-0.4, 0.4]) {
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(s, 0.42, 1.18);
    beam.rotation.x = 0.08;
    headGlow.add(beam);
    const tl = new THREE.Mesh(tailGeo, tailMat);
    tl.position.set(s, 0.42, -0.95);
    headGlow.add(tl);
  }
  headGlow.visible = false;
  tilt.add(headGlow);

  // Soft ground-projected contact shadow oval (added separately to world root so it stays glued during jumps!)
  const shadowBlob = getShadowOval();

  return { root, tilt, rig, wheels, frontWheels, propeller, flame, shield, shadowBlob, headGlow, wr };
}
