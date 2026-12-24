import RAPIER from '@dimforge/rapier3d-compat';
export { RAPIER };

export let world: RAPIER.World;
export const STEP = 1 / 60;
export const GRAVITY = 13;

const group = (member: number, filter: number) => ((member << 16) | filter) >>> 0;
const WORLD = 1, PROP = 2, ACTOR = 4, HELD = 8;
export const G = {
  world: group(WORLD, 0xffff),
  prop: group(PROP, WORLD | PROP | ACTOR | HELD),
  actor: group(ACTOR, WORLD | PROP | ACTOR),
  /** Carried things still bump loose objects, but never the person carrying them. */
  held: group(HELD, PROP),
  rayWorld: group(0xffff, WORLD),
  raySolid: group(0xffff, WORLD | PROP)
};

export async function initPhysics() {
  await RAPIER.init();
  world = new RAPIER.World({ x: 0, y: -GRAVITY, z: 0 });
  world.timestep = STEP;
}

/** Static box collider. Position is the centre. */
export function solid(x: number, y: number, z: number, w: number, h: number, d: number, ry = 0) {
  return world.createCollider(
    RAPIER.ColliderDesc.cuboid(w / 2, h / 2, d / 2).setTranslation(x, y, z)
      .setRotation({ x: 0, y: Math.sin(ry / 2), z: 0, w: Math.cos(ry / 2) }).setFriction(0.8).setCollisionGroups(G.world));
}
/** Something low with sloping sides, so that small feet can walk straight onto it. `round` makes it a disc. */
export function mound(x: number, y: number, z: number, hx: number, hz: number, h: number, skirt = 0.5, round = false) {
  const p: number[] = [], n = round ? 18 : 4; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, sx = round ? Math.sin(a) : i < 2 ? 1 : -1, sz = round ? Math.cos(a) : i % 3 ? 1 : -1; p.push(sx * hx, h, sz * hz, sx * (hx + skirt), -0.02, sz * (hz + skirt)); }
  return world.createCollider(RAPIER.ColliderDesc.convexHull(new Float32Array(p))!.setTranslation(x, y, z).setFriction(0.8).setCollisionGroups(G.world));
}
export function solidCyl(x: number, y: number, z: number, r: number, h: number) {
  return world.createCollider(RAPIER.ColliderDesc.cylinder(h / 2, r).setTranslation(x, y, z).setFriction(0.8).setCollisionGroups(G.world));
}

/** Distance along a ray to the first collider in the group, or null. */
export function ray(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number, groups = G.rayWorld): number | null {
  const hit = world.castRay(new RAPIER.Ray({ x: ox, y: oy, z: oz }, { x: dx, y: dy, z: dz }), max, true, RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, groups);
  return hit ? hit.timeOfImpact : null;
}

/** Top of whatever solid thing is at this spot, so the pier counts as ground. */
export function floorAt(x: number, z: number, ground: number): number {
  const top = ground + 2.4, d = ray(x + 0.013, top, z + 0.017, 0, -1, 0, 7);
  return d === null || d < 0.02 ? ground : top - d;
}
