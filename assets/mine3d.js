// Interactive point-cloud viewer for mine LiDAR scans (three.js).
// Data: little-endian Float32 x,y,z triples (m; x east, y north, z up).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

async function mount(el) {
  const res = await fetch(el.dataset.src);
  const raw = new Float32Array(await res.arrayBuffer());
  const n = raw.length / 3;
  const pos = new Float32Array(raw.length), col = new Float32Array(raw.length);
  let zmin = Infinity, zmax = -Infinity, cx = 0, cy = 0, cz = 0;
  for (let i = 0; i < n; i++) { const z = raw[3*i+2]; zmin = Math.min(zmin, z); zmax = Math.max(zmax, z);
    cx += raw[3*i]; cy += raw[3*i+1]; cz += z; }
  cx /= n; cy /= n; cz /= n;
  const lo = new THREE.Color('#23384a'), hi = new THREE.Color('#e8c27a'), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const x = raw[3*i] - cx, y = raw[3*i+1] - cy, z = raw[3*i+2] - cz;
    pos[3*i] = x; pos[3*i+1] = z; pos[3*i+2] = -y;           // three.js: y up
    c.copy(lo).lerp(hi, (raw[3*i+2] - zmin) / (zmax - zmin));
    col[3*i] = c.r; col[3*i+1] = c.g; col[3*i+2] = c.b;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.06, vertexColors: true }));
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0f1a22'); scene.add(pts);
  // portal marker (scan origin 0,0 is the portal)
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 16), new THREE.MeshBasicMaterial({ color: '#f1c400' }));
  m.position.set(0 - cx, (zmin + zmax) / 2 - cz, -(0 - cy)); scene.add(m);
  const cam = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
  cam.position.set(8, 16, 26);
  const r = new THREE.WebGLRenderer({ antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2));
  el.innerHTML = ''; el.appendChild(r.domElement);
  const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.autoRotate = true; ctl.autoRotateSpeed = 0.6;
  r.domElement.addEventListener('pointerdown', () => { ctl.autoRotate = false; });
  const size = () => { const w = el.clientWidth, h = el.clientHeight; r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(el); size();
  (function loop() { ctl.update(); r.render(scene, cam); requestAnimationFrame(loop); })();
}
document.querySelectorAll('.mine3d').forEach(el => mount(el).catch(() => { el.textContent = '3D view could not be loaded.'; }));
