/**
 * Escena 3D de fondo: reductor de dos etapas + piezas sueltas flotando.
 * Cada sección de la página (atributo data-scene) define un «plano» de cámara:
 * posición del conjunto, escala, despiece, modo plano azul y opacidad.
 * motion.ts publica en window.__scene la sección activa y el avance del capítulo de despiece.
 */
import { ACESFilmicToneMapping, AmbientLight, DirectionalLight, PerspectiveCamera, PMREMGenerator, PointLight, Scene, SRGBColorSpace, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildDebris, buildReducer, type Highlight } from './assembly';

declare global {
  interface Window {
    __scene?: { name: string; explode: number; step: Highlight; cut?: number };
  }
}

interface Shot {
  x: number; // fracción del ancho visible (−0.5 … 0.5)
  y: number; // fracción del alto visible
  s: number; // escala
  rx: number;
  ry: number;
  e: number; // despiece fijo (−1 = lo marca el capítulo)
  bp: number; // plano azul
  op: number; // opacidad del lienzo
}

const SHOTS: Record<string, { d: Shot; m: Shot }> = {
  hero: {
    d: { x: 0.27, y: -0.02, s: 0.46, rx: -0.5, ry: -0.75, e: 0, bp: 0, op: 1 },
    m: { x: 0.24, y: 0.36, s: 0.3, rx: -0.5, ry: -0.75, e: 0, bp: 0, op: 0.42 },
  },
  manifesto: {
    d: { x: 0.3, y: 0.04, s: 0.42, rx: -0.25, ry: 0.4, e: 0.08, bp: 0.15, op: 0.45 },
    m: { x: 0, y: 0.2, s: 0.3, rx: -0.25, ry: 0.4, e: 0.08, bp: 0.15, op: 0.25 },
  },
  explode: {
    d: { x: 0.21, y: 0.03, s: 0.43, rx: -0.42, ry: -0.55, e: -1, bp: 0, op: 1 },
    m: { x: 0, y: 0.17, s: 0.26, rx: -0.42, ry: -0.5, e: -1, bp: 0, op: 1 },
  },
  profile: {
    d: { x: 0.36, y: 0.05, s: 0.42, rx: -0.3, ry: 0.9, e: 0.35, bp: 1, op: 0.2 },
    m: { x: 0, y: 0, s: 0.3, rx: -0.3, ry: 0.9, e: 0.35, bp: 1, op: 0.2 },
  },
  skills: {
    d: { x: -0.3, y: 0, s: 0.42, rx: -0.6, ry: 1.6, e: 0.2, bp: 1, op: 0.2 },
    m: { x: 0, y: 0, s: 0.3, rx: -0.6, ry: 1.6, e: 0.2, bp: 1, op: 0.18 },
  },
  services: {
    d: { x: 0.3, y: 0, s: 0.44, rx: -0.2, ry: 2.4, e: 0.5, bp: 0.6, op: 0.22 },
    m: { x: 0, y: 0, s: 0.3, rx: -0.2, ry: 2.4, e: 0.5, bp: 0.6, op: 0.18 },
  },
  projects: {
    d: { x: 0.34, y: -0.3, s: 0.32, rx: -0.9, ry: 3.2, e: 0.1, bp: 0.6, op: 0.14 },
    m: { x: 0, y: 0.3, s: 0.3, rx: -0.9, ry: 3.2, e: 0.1, bp: 0.3, op: 0.18 },
  },
  gallery: {
    d: { x: -0.28, y: 0, s: 0.38, rx: -0.4, ry: 4, e: 0.7, bp: 1, op: 0.14 },
    m: { x: 0, y: 0, s: 0.28, rx: -0.4, ry: 4, e: 0.7, bp: 1, op: 0.14 },
  },
  tools: {
    d: { x: -0.3, y: -0.05, s: 0.4, rx: -0.7, ry: 4.4, e: 0.9, bp: 1, op: 0.2 },
    m: { x: 0, y: 0, s: 0.28, rx: -0.7, ry: 4.4, e: 0.9, bp: 1, op: 0.15 },
  },
  goal: {
    d: { x: 0.3, y: 0.02, s: 0.44, rx: -0.35, ry: 5.2, e: 0.15, bp: 0.2, op: 0.28 },
    m: { x: 0, y: 0, s: 0.3, rx: -0.35, ry: 5.2, e: 0.15, bp: 0.2, op: 0.18 },
  },
  timeline: {
    d: { x: 0.3, y: 0, s: 0.42, rx: -0.5, ry: 4.8, e: 0.25, bp: 0.4, op: 0.22 },
    m: { x: 0, y: 0, s: 0.3, rx: -0.5, ry: 4.8, e: 0.25, bp: 0.4, op: 0.18 },
  },
  contact: {
    d: { x: 0.2, y: 0.05, s: 0.5, rx: -0.45, ry: 5.6, e: 0, bp: 0, op: 0.55 },
    m: { x: 0, y: 0.2, s: 0.32, rx: -0.45, ry: 5.6, e: 0, bp: 0, op: 0.3 },
  },
};

export function initScene(canvas: HTMLCanvasElement) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 900 ? 1.5 : 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.localClippingEnabled = true; // corte de sección del capítulo de despiece

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new PerspectiveCamera(30, 1, 1, 4000);
  camera.position.set(0, 0, 900);

  const reducer = buildReducer();
  const rig = reducer.object;
  scene.add(rig);

  const narrowStart = window.innerWidth < 900;
  const debris = buildDebris(narrowStart ? 7 : 14);
  scene.add(debris.object);

  scene.add(new AmbientLight(0xffffff, 0.3));
  const key = new DirectionalLight(0xffffff, 1.2);
  key.position.set(200, 400, 600);
  scene.add(key);
  const red = new PointLight(0xef5a4c, 4, 0, 0);
  red.position.set(-500, 260, 300);
  scene.add(red);
  const blue = new PointLight(0x5c86f2, 4, 0, 0);
  blue.position.set(520, -240, 360);
  scene.add(blue);
  const violet = new PointLight(0x9b6cf0, 0, 0, 0);
  violet.position.set(0, 0, 520);
  scene.add(violet);

  let W = 0;
  let H = 0;
  let narrow = false;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const resize = () => {
    W = window.innerWidth;
    H = window.innerHeight;
    narrow = W < 900;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.tx = (e.clientX / W) * 2 - 1;
      pointer.ty = (e.clientY / H) * 2 - 1;
    },
    { passive: true },
  );

  // Estado suavizado
  const cur: Shot = { ...SHOTS.hero.d, bp: 1 };
  let curE = 0;
  let curCut = 0;
  let skip = 0;
  const t0 = performance.now();
  setTimeout(() => (canvas.style.transition = 'none'), 1400);

  const frame = () => {
    // Con el lienzo casi transparente (secciones de lectura) basta con 30 fps: menos GPU y batería (P9)
    if (!reduce && cur.op < 0.3 && (skip = (skip + 1) % 2) === 1) return;
    const time = reduce ? 0 : (performance.now() - t0) / 1000;
    const st = window.__scene ?? { name: 'hero', explode: 0, step: 'none' as Highlight };
    const shot = (SHOTS[st.name] ?? SHOTS.hero)[narrow ? 'm' : 'd'];
    const k = reduce ? 1 : 0.06;
    for (const key of Object.keys(cur) as (keyof Shot)[]) {
      if (key === 'e' || (key === 'bp' && st.name === 'hero')) continue;
      cur[key] += (shot[key] - cur[key]) * k;
    }
    // Portada: el reductor nace como plano (alámbrico) y se vuelve sólido en los primeros 600 px de scroll
    if (st.name === 'hero') cur.bp += (Math.max(0, 1 - window.scrollY / 600) - cur.bp) * (reduce ? 1 : 0.08);
    const targetE = shot.e < 0 ? st.explode : shot.e;
    curCut += ((st.name === 'explode' ? (st.cut ?? 0) : 0) - curCut) * (reduce ? 1 : 0.15);
    curE += (targetE - curE) * (reduce ? 1 : shot.e < 0 ? 0.2 : 0.05);

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    const y = window.scrollY;
    const vh = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const vw = vh * camera.aspect;

    rig.position.set(cur.x * vw, cur.y * vh, 0);
    rig.scale.setScalar(cur.s * (narrow ? 1 : Math.min(1.25, Math.max(0.8, W / 1440))));
    rig.rotation.set(cur.rx + pointer.y * 0.06 + 0.03 * Math.sin(time * 0.31), cur.ry + 0.14 * Math.sin(time * 0.23) + pointer.x * 0.1, 0);

    // Giro del tren: lento por sí mismo y además con el scroll
    reducer.update(curE, time * 0.5 + y * 0.004, cur.bp, st.name === 'explode' ? st.step : 'none', reduce ? 1 : 0.12, curCut);
    debris.update(y, time, vw / 2, vh / 2, camera.position.z, cur.bp);

    red.intensity = 4 * (1 - cur.bp * 0.7);
    blue.intensity = 3 + 2 * cur.bp;
    violet.intensity = 3 * Math.sin(Math.min(1, y / Math.max(1, document.documentElement.scrollHeight - H)) * Math.PI);

    canvas.style.opacity = cur.op.toFixed(3);
    renderer.render(scene, camera);
  };

  if (reduce) {
    frame();
    window.addEventListener('resize', frame);
    window.addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true });
    return;
  }
  renderer.setAnimationLoop(() => {
    if (!document.hidden) frame();
  });
}
