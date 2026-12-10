/**
 * Estudio de render: usa el mismo modelo que la escena de la web (src/scripts/assembly.ts)
 * para sacar fotos fijas y los fotogramas del vídeo de la galería.
 * Lo maneja tools/render/render.py con Playwright: window.R.frame({...}) devuelve la imagen en base64.
 */
import {
  ACESFilmicToneMapping,
  AmbientLight,
  CanvasTexture,
  DirectionalLight,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildReducer, type Highlight } from '../../src/scripts/assembly';

interface Frame {
  e?: number; // despiece 0–1
  th?: number; // ángulo del eje de entrada
  bp?: number; // modo plano 0–1
  rx?: number;
  ry?: number;
  rz?: number;
  dist?: number; // distancia de la cámara al objetivo
  tx?: number;
  ty?: number;
  tz?: number;
  fov?: number;
  hl?: Highlight;
  local?: boolean; // el objetivo (tx, ty, tz) está en coordenadas del modelo
  type?: string; // image/jpeg · image/webp · image/png
  q?: number;
}

const canvas = document.getElementById('c') as HTMLCanvasElement;
const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.outputColorSpace = SRGBColorSpace;
renderer.toneMapping = ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new Scene();
scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new PerspectiveCamera(30, 16 / 9, 1, 5000);

const reducer = buildReducer();
scene.add(reducer.object);
scene.add(new AmbientLight(0xffffff, 0.3));
const key = new DirectionalLight(0xffffff, 1.25);
key.position.set(200, 400, 600);
scene.add(key);
const red = new PointLight(0xef5a4c, 4, 0, 0);
red.position.set(-500, 260, 300);
scene.add(red);
const blue = new PointLight(0x5c86f2, 4, 0, 0);
blue.position.set(520, -240, 360);
scene.add(blue);

/** Fondo con los colores de la marca: manchas rojo/azul/violeta, retícula de plano y viñeta. */
function backdrop(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = '#0c0b0b';
  g.fillRect(0, 0, w, h);
  const blob = (x: number, y: number, r: number, col: string, a: number) => {
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, `rgba(${col},${a})`);
    rg.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = rg;
    g.fillRect(0, 0, w, h);
  };
  const m = Math.max(w, h);
  blob(w * 0.08, h * 0.05, m * 0.55, '214,58,47', 0.42);
  blob(w * 0.95, h * 0.75, m * 0.6, '30,79,214', 0.45);
  blob(w * 0.55, h * 0.55, m * 0.4, '140,80,230', 0.22);
  g.strokeStyle = 'rgba(238,233,223,0.045)';
  g.lineWidth = 1;
  const step = Math.round(m / 26);
  for (let x = 0.5; x < w; x += step) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, h);
    g.stroke();
  }
  for (let y = 0.5; y < h; y += step) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(w, y);
    g.stroke();
  }
  const v = g.createRadialGradient(w / 2, h / 2, m * 0.3, w / 2, h / 2, m * 0.75);
  v.addColorStop(0, 'rgba(12,11,11,0)');
  v.addColorStop(1, 'rgba(12,11,11,0.7)');
  g.fillStyle = v;
  g.fillRect(0, 0, w, h);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

let size = [0, 0];
const R = {
  setup(w: number, h: number) {
    if (size[0] === w && size[1] === h) return;
    size = [w, h];
    renderer.setSize(w, h, false);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    scene.background?.dispose?.();
    scene.background = backdrop(w, h);
  },
  frame(f: Frame) {
    const { e = 0, th = 0.6, bp = 0, rx = -0.45, ry = -0.7, rz = 0, dist = 900, tx = 0, ty = 0, tz = 0, fov = 30, hl = 'none', local = false, type = 'image/jpeg', q = 0.92 } = f;
    reducer.object.rotation.set(rx, ry, rz);
    reducer.object.updateMatrixWorld(true);
    const target = new Vector3(tx, ty, tz);
    if (local) target.applyMatrix4(reducer.object.children[0].matrixWorld);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    camera.position.set(target.x, target.y, target.z + dist);
    camera.lookAt(target);
    reducer.update(e, th, bp, hl, 1);
    renderer.render(scene, camera);
    return canvas.toDataURL(type, q);
  },
};
(window as unknown as { R: typeof R }).R = R;
document.title = 'ready';
