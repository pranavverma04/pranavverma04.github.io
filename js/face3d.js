// The caricature as a real 3D bust: it turns all the way round.
// The head follows the cursor, a drag spins the whole figure, and it comes back to the front by itself.
// Until the model is in, without WebGL, or with reduced motion, the plain picture stays.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const box = document.querySelector('.toon');
if (box && !matchMedia('(prefers-reduced-motion: reduce)').matches) start().catch(() => {});

async function start() {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  const { scene: model } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(box.dataset.model);

  const W = 1, H = 4 / 3;               // the box is 3:4, one unit wide
  const PAD = { x: 0.16, top: 0.14 };   // canvas margin, same numbers as in the CSS
  const vw = W * (1 + PAD.x * 2), vh = H * (1 + PAD.top);
  const dist = 5;
  const cam = new THREE.PerspectiveCamera(2 * Math.atan(vh / 2 / dist) * 180 / Math.PI, vw / vh, 0.1, 12);
  cam.position.set(0, H * PAD.top / 2, dist);

  const head = { value: new THREE.Vector2() }, spin = { value: 0 };
  model.updateMatrixWorld(true);
  model.traverse((o) => {
    if (!o.isMesh) return;
    const map = o.material.emissiveMap || o.material.map;
    map.anisotropy = 8;
    // "place" undoes the packed coordinates, so the numbers below are the model's own units
    o.material = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { map: { value: map }, head, spin, place: { value: o.matrixWorld.clone() } },
      vertexShader: `
        uniform mat4 place; uniform vec2 head; uniform float spin;
        varying vec2 vUv; varying vec3 vN, vP, vR;
        vec3 ry(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
        vec3 rx(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
        void main() {
          vUv = uv;
          vec3 p = (place * vec4(position, 1.0)).xyz, n = normalize(mat3(place) * normal);
          vP = p; vR = n;
          // how much a point belongs to the head: up from the neck, but not the tall collar tip
          float w = smoothstep(-0.16, 0.1, p.y) * (1.0 - smoothstep(0.2, 0.27, p.x) * (1.0 - smoothstep(0.17, 0.24, p.y)));
          vec3 o = vec3(0.0, -0.05, -0.12);
          p = ry(rx(p - o, head.y * w), head.x * w) + o;
          n = ry(rx(n, head.y * w), head.x * w);
          p = ry(p, spin); vN = ry(n, spin);
          gl_Position = projectionMatrix * viewMatrix * vec4(p * 0.7 + vec3(0.0, -0.135, 0.0), 1.0);
        }`,
      fragmentShader: `
        uniform sampler2D map; uniform vec2 head; uniform float spin;
        varying vec2 vUv; varying vec3 vN, vP, vR;
        void main() {
          vec3 c = texture2D(map, vUv).rgb;
          // the back of the model was guessed: make the coat as dark as in front, and hide a seam in the hair
          float back = (1.0 - smoothstep(-0.34, -0.26, vP.z)) * (1.0 - smoothstep(-0.35, -0.1, vR.z));
          float coat = back * smoothstep(0.0, 0.025, -0.33 - abs(vP.x) * 0.44 - vP.y);
          c *= mix(1.0, 0.09, coat);
          float seam = (1.0 - smoothstep(-0.26, -0.2, vP.z)) * (1.0 - smoothstep(0.05, 0.12, abs(vP.x))) * smoothstep(0.02, 0.08, vP.y);
          c = mix(c, min(c, vec3(0.012)), seam);
          // a soft light fixed to the page: nothing at rest, it shows as the figure turns
          float l = dot(normalize(vN) - normalize(vR), normalize(vec3(-0.5, 0.6, 0.6)));
          gl_FragColor = vec4(c * (1.0 + clamp(l * 0.22, -0.25, 0.2)), 1.0);
          #include <colorspace_fragment>
        }`,
    });
    o.frustumCulled = false;
  });
  const scene = new THREE.Scene();
  scene.add(model);

  const cv = renderer.domElement;
  cv.setAttribute('aria-hidden', 'true');
  const size = () => {
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(box.clientWidth * (1 + PAD.x * 2), box.clientHeight * (1 + PAD.top), false);
    renderer.render(scene, cam);
  };
  size(); new ResizeObserver(size).observe(box);

  /* ---------- input ---------- */
  const TURN = Math.PI * 2;
  const to = { x: 0, y: 0, s: 0 }, now = { x: 0, y: 0, s: 0 }, vel = { x: 0, y: 0, s: 0 };
  let drag = null, lastMove = -1e9, lastDrag = -1e9;
  addEventListener('pointermove', (e) => {
    if (drag) {
      const d = (e.clientX - drag.x) * 0.011;
      drag.v = d - drag.d; drag.d = d;
      to.s = drag.s + d;
      lastDrag = performance.now();
    } else if (e.pointerType === 'mouse') {
      const r = box.getBoundingClientRect();
      to.x = Math.tanh((e.clientX - (r.left + r.width * 0.5)) / 480) * 0.55;
      to.y = Math.tanh((e.clientY - (r.top + r.height * 0.3)) / 480) * 0.22;
    } else return;
    lastMove = performance.now();
  }, { passive: true });
  cv.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, s: now.s, d: 0, v: 0 };
    to.x = to.y = 0;
    cv.setPointerCapture(e.pointerId);
  });
  const up = () => {
    if (!drag) return;
    to.s += Math.max(-2.5, Math.min(2.5, drag.v * 12));    // a throw keeps turning
    drag = null; lastDrag = performance.now();
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

  /* ---------- draw ---------- */
  let visible = true, t0 = performance.now();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(box);
  const frame = (t) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.033, (t - t0) / 1000); t0 = t;
    if (!visible) return;
    if (!drag && t - lastDrag > 2200) to.s = Math.round(to.s / TURN) * TURN;   // back to the front
    if (!drag && t - lastMove > 3500) {                                        // nobody there: look around slowly
      to.x = Math.sin(t / 1700) * 0.32; to.y = Math.sin(t / 2300) * 0.07;
    }
    const pull = { x: 60, y: 60, s: drag ? 160 : 14 }, brake = { x: 12, y: 12, s: drag ? 24 : 7 };
    for (const k of ['x', 'y', 's']) {        // soft springs, so it has weight
      vel[k] += ((to[k] - now[k]) * pull[k] - vel[k] * brake[k]) * dt;
      now[k] += vel[k] * dt;
    }
    head.value.set(now.x, now.y);
    spin.value = now.s + now.x * 0.25;        // the shoulders follow the head a little
    renderer.render(scene, cam);
  };
  box.append(cv);
  box.classList.add('live');
  requestAnimationFrame(frame);
  setTimeout(() => { if (!drag && !now.s) to.s = TURN; }, 1300);    // one full turn, so people see it is 3D
}
