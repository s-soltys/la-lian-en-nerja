// Development only: draws baked models in the game's own light. gallery.html?pak=props&only=orange,cup&cols=8&yaw=0.5
import * as THREE from 'three';
import { addLights } from '../src/core/look';
import { loadPak, solidMesh } from '../src/core/pak';
const q = new URLSearchParams(location.search), W = +(q.get('w') ?? 1500), H = +(q.get('h') ?? 1000);
const pak = await loadPak(q.get('pak') ?? 'props'), only = q.get('only')?.split(','), names = Object.keys(pak.models).filter(n => !only || only.some(o => o.endsWith('*') ? n.startsWith(o.slice(0, -1)) : n === o)), page = +(q.get('page') ?? 0), per = +(q.get('per') ?? 60), list = names.slice(page * per, page * per + per);
const cols = +(q.get('cols') ?? Math.ceil(Math.sqrt(list.length * W / H))), rows = Math.ceil(list.length / cols), canvas = document.getElementById('c') as HTMLCanvasElement, r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
r.setSize(W, H); r.setPixelRatio(1); r.shadowMap.enabled = true; r.autoClear = false; r.setClearColor(0xdfe3cf); r.clear();
const cw = W / cols, ch = H / rows, label = document.createElement('canvas'); label.width = W; label.height = H; const g = label.getContext('2d')!; g.font = '12px sans-serif'; g.fillStyle = '#333';
list.forEach((n, i) => {
  const s = new THREE.Scene(), sun = addLights(s), geo = pak.models[n], m = solidMesh(geo), b = geo.boundingBox!, c = b.getCenter(new THREE.Vector3()), R = Math.max(0.02, geo.boundingSphere!.radius) * +(q.get('zoom') ?? 1);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const o = sun.shadow.camera; o.left = o.bottom = -R * 1.6; o.right = o.top = R * 1.6; o.near = 0.01; o.far = R * 12; sun.position.multiplyScalar(R * 5).add(c); sun.target.position.copy(c); sun.shadow.normalBias = R * 0.01; sun.shadow.bias = -0.0006;
  s.add(m); const fl = new THREE.Mesh(new THREE.CircleGeometry(R * 6, 40).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: 0xdfe3cf })); fl.position.y = b.min.y; fl.receiveShadow = true; s.add(fl);
  const yaw = +(q.get('yaw') ?? 0.5), pitch = +(q.get('pitch') ?? 0.5), cam = new THREE.PerspectiveCamera(26, cw / ch, 0.01, R * 60), d = R * 4.6 * Math.max(1, ch / cw); cam.position.set(c.x + Math.sin(yaw) * Math.cos(pitch) * d, c.y + Math.sin(pitch) * d, c.z + Math.cos(yaw) * Math.cos(pitch) * d); cam.lookAt(c);
  const x = (i % cols) * cw, y = H - (Math.floor(i / cols) + 1) * ch; r.setViewport(x, y, cw, ch); r.setScissor(x, y, cw, ch); r.setScissorTest(true); r.clearDepth(); r.render(s, cam);
  g.fillText(`${n} ${(b.max.x - b.min.x).toFixed(2)}×${(b.max.y - b.min.y).toFixed(2)}×${(b.max.z - b.min.z).toFixed(2)} ${geo.index!.count / 3 | 0}t`, x + 5, Math.floor(i / cols) * ch + 14);
});
label.style.cssText = 'position:absolute;left:0;top:0'; document.body.append(label); document.title = 'ready ' + names.length;
