import * as THREE from 'three';

/**
 * The look: flat, clean colour. A surface is either in the light or in one soft shadow tone, with a short
 * blend between, so shapes read as cut paper instead of shaded plastic.
 */
function ramp(): THREE.DataTexture {
  const n = 64, d = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const dot = (i + 0.5) / n * 2 - 1, t = Math.min(1, Math.max(0, (dot + 0.02) / 0.3)), v = Math.round(255 * t * t * (3 - 2 * t));
    d.set([v, v, v, 255], i * 4);
  }
  const t = new THREE.DataTexture(d, n, 1); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}
export const RAMP = ramp();
export const toon = (o: THREE.MeshToonMaterialParameters = {}) => new THREE.MeshToonMaterial({ gradientMap: RAMP, ...o });
/** How dark it is, for everything that shines by itself. */
export const NIGHT = { value: 0 };
/** Panes and lamps say how much they shine in the fourth number of their colour. */
const glow = (s: { uniforms: Record<string, unknown>; fragmentShader: string }) => { s.uniforms.uNight = NIGHT; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  #ifdef USE_COLOR_ALPHA
  { float k = 1.0 - vColor.a; if (k > 0.25) totalEmissiveRadiance += (k > 0.75 ? diffuse * vColor.rgb * 1.05 : vec3(1.0, 0.66, 0.28)) * uNight; }
  #endif`); };
/** One material for every vertex-coloured model that moves or is small. */
export const MAT = toon({ vertexColors: true }); MAT.onBeforeCompile = glow; MAT.customProgramCacheKey = () => 'glow';

/** Where the children are (chest height) and how wide a window to cut in whatever stands in front of them. */
export const KIDS = { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] };
/**
 * Scenery material: walls, trees and roofs open a neat round window when they hide a child.
 * `gone` melts the whole thing away, for roofs over rooms you can walk into.
 */
export function seeThrough(o: THREE.MeshToonMaterialParameters = {}) {
  const m = toon({ vertexColors: true, ...o }), gone = { value: 0 };
  m.onBeforeCompile = s => {
    glow(s); s.uniforms.uKid = KIDS; s.uniforms.uGone = gone;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWP; uniform vec4 uKid[2]; uniform float uGone;
      float bayer(vec2 p) { vec2 a = floor(mod(p, 4.0)); float x = a.x, y = a.y; float q = mod(x + y * 2.0, 2.0); return fract((mod(x, 2.0) * 2.0 + mod(y, 2.0) * 3.0 - 4.0 * mod(x, 2.0) * mod(y, 2.0) + (floor(x / 2.0) * 2.0 + floor(y / 2.0) * 3.0 - 4.0 * floor(x / 2.0) * floor(y / 2.0)) / 4.0) / 4.0 + 0.03125); }`)
      .replace('void main() {', `void main() {
      float hole = uGone;
      for (int i = 0; i < 2; i++) { vec4 k = uKid[i]; if (k.w <= 0.0) continue; vec3 a = k.xyz - cameraPosition; float L = length(a); a /= L; vec3 b = vWP - cameraPosition; float t = dot(b, a);
        if (t > 0.0 && t < L - 0.55 && vWP.y > k.y + 0.32) hole = max(hole, smoothstep(k.w, k.w * 0.8, length(b - a * t) * L / t)); }
      if (hole > bayer(gl_FragCoord.xy)) discard;`);
  };
  m.customProgramCacheKey = () => 'see';
  return Object.assign(m, { gone });
}
export const SEE = seeThrough();

export const SUN = new THREE.Vector3(-0.46, 0.74, 0.52).normalize();
/** The colour of the far distance, shared with the sea. */
export const HAZE = new THREE.Color(0xcfe9ee);
const PI = Math.PI, hemi = new THREE.HemisphereLight(0xe4e1f6, 0xf0dfd2, 0.73 * PI), sun = new THREE.DirectionalLight(0xfff3da, 0.37 * PI);
interface Sky { up: number; down: number; soft: number; sun: number; hard: number; haze: number }
export const SKIES = {
  day: { up: 0xe4e1f6, down: 0xf0dfd2, soft: 0.73, sun: 0xfff3da, hard: 0.37, haze: 0xcfe9ee }, dusk: { up: 0xefb7c0, down: 0xe0a184, soft: 0.6, sun: 0xffb46a, hard: 0.4, haze: 0xf6c2a0 }, night: { up: 0x6f7fd6, down: 0x453f86, soft: 0.42, sun: 0x9fb4ff, hard: 0.15, haze: 0x1b2150 },
  /** Indoors: evening by lamplight, and the big light off. */ lamp: { up: 0xffe3bd, down: 0xe9b48c, soft: 0.56, sun: 0xffd59a, hard: 0.3, haze: 0x7a5a5e }, dark: { up: 0x5f6fcb, down: 0x3c3780, soft: 0.4, sun: 0x9fb4ff, hard: 0.16, haze: 0x171b42 }
} satisfies Record<string, Sky>;
const C = new THREE.Color();
/** Light the world as a mixture of two skies. */
export function paintSky(a: Sky, b: Sky, k: number, scene: THREE.Scene) {
  hemi.color.set(a.up).lerp(C.set(b.up), k); hemi.groundColor.set(a.down).lerp(C.set(b.down), k); hemi.intensity = (a.soft + (b.soft - a.soft) * k) * PI; sun.color.set(a.sun).lerp(C.set(b.sun), k); sun.intensity = (a.hard + (b.hard - a.hard) * k) * PI; HAZE.set(a.haze).lerp(C.set(b.haze), k); (scene.background as THREE.Color).copy(HAZE); scene.fog!.color.copy(HAZE);
}
export function addLights(scene: THREE.Scene) {
  scene.add(hemi);
  sun.position.copy(SUN); scene.add(sun, sun.target);
  return sun;
}
