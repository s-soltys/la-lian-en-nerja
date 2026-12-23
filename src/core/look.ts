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
/** One material for every vertex-coloured model that moves or is small. */
export const MAT = toon({ vertexColors: true });

/** Where the children are (chest height) and how wide a window to cut in whatever stands in front of them. */
export const KIDS = { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] };
/**
 * Scenery material: walls, trees and roofs open a neat round window when they hide a child.
 * `gone` melts the whole thing away, for roofs over rooms you can walk into.
 */
export function seeThrough(o: THREE.MeshToonMaterialParameters = {}) {
  const m = toon({ vertexColors: true, ...o }), gone = { value: 0 };
  m.onBeforeCompile = s => {
    s.uniforms.uKid = KIDS; s.uniforms.uGone = gone;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWP; uniform vec4 uKid[2]; uniform float uGone;
      float bayer(vec2 p) { vec2 a = floor(mod(p, 4.0)); float x = a.x, y = a.y; float q = mod(x + y * 2.0, 2.0); return fract((mod(x, 2.0) * 2.0 + mod(y, 2.0) * 3.0 - 4.0 * mod(x, 2.0) * mod(y, 2.0) + (floor(x / 2.0) * 2.0 + floor(y / 2.0) * 3.0 - 4.0 * floor(x / 2.0) * floor(y / 2.0)) / 4.0) / 4.0 + 0.03125); }`)
      .replace('void main() {', `void main() {
      float hole = uGone;
      for (int i = 0; i < 2; i++) { vec4 k = uKid[i]; if (k.w <= 0.0) continue; vec3 a = k.xyz - cameraPosition; float L = length(a); a /= L; vec3 b = vWP - cameraPosition; float t = dot(b, a);
        if (t < L - 0.55 && vWP.y > k.y + 0.32) hole = max(hole, smoothstep(k.w, k.w * 0.8, length(b - a * t) * L / t)); }
      if (hole > bayer(gl_FragCoord.xy)) discard;`);
  };
  m.customProgramCacheKey = () => 'see';
  return Object.assign(m, { gone });
}
export const SEE = seeThrough();

export const SUN = new THREE.Vector3(-0.46, 0.74, 0.52).normalize();
export function addLights(scene: THREE.Scene) {
  const PI = Math.PI;
  scene.add(new THREE.HemisphereLight(0xe4e1f6, 0xf0dfd2, 0.73 * PI));
  const sun = new THREE.DirectionalLight(0xfff3da, 0.37 * PI);
  sun.position.copy(SUN); scene.add(sun, sun.target);
  return sun;
}
