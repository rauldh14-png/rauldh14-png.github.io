/**
 * Reductor de dos etapas con engranajes helicoidales (el modelo que se ve de fondo en la web).
 *
 *  Etapa 1: piñón z 18 / rueda z 54 · m_t 2,5 · i = 3      (a = 90 mm)
 *  Etapa 2: piñón z 18 / rueda z 45 · m_t 3,5 · i = 2,5    (a = 110,25 mm)
 *  Relación total i = 3 · 2,5 = 7,5 · hélice β = 15° · α_t = 20°
 *
 *  Con z ≥ 18 no hay socavado con α = 20° (z_min = 2/sin²α ≈ 17).
 *  En el eje intermedio, rueda y piñón llevan la MISMA mano de hélice para que sus empujes axiales se opongan.
 *
 * 72 piezas con criterio de lista de materiales (cada rodamiento, tornillo y arandela = 1; las 58 bolas no se
 * cuentan aparte). Es la cifra que muestra la portada (src/i18n/home.ts). Desglose: carcasa partida (base con patas y tapón + tapa con cáncamo y respiradero), dos tapas laterales,
 * seis tapas de rodamiento con 24 tornillos, diez tornillos de unión con arandela, tres ejes escalonados,
 * dos chavetas, seis rodamientos rígidos de bolas y cuatro engranajes.
 * Cada pieza lleva su vector de despiece y su tramo dentro de la animación (e de 0 a 1).
 */
import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DoubleSide,
  EdgesGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Path,
  Plane,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';
import { gearOutline } from '../lib/gearPoints';

const BETA = (15 * Math.PI) / 180;
export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export type Highlight = 'bolts' | 'cover' | 'plates' | 'bearings' | 'stage1' | 'stage2' | 'none';
type LookKey = Exclude<Highlight, 'none'> | 'housing' | 'shafts' | 'misc';

interface Part {
  obj: Object3D;
  base: Vector3;
  dir: Vector3;
  span: [number, number];
}

/* ── Geometrías ───────────────────────────────────────────────────────────── */

function roundedRect<T extends Path>(x0: number, y0: number, x1: number, y1: number, r: number, p: T): T {
  p.moveTo(x0 + r, y0);
  p.lineTo(x1 - r, y0);
  p.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  p.lineTo(x1, y1 - r);
  p.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  p.lineTo(x0 + r, y1);
  p.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  p.lineTo(x0, y0 + r);
  p.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  return p;
}

const circle = (x: number, y: number, r: number, cw = true) => {
  const h = new Path();
  h.absarc(x, y, r, 0, Math.PI * 2, cw);
  return h;
};

/**
 * Engranaje helicoidal: perfil de evolvente en el plano transversal, extruido y retorcido.
 * Cada sección a la altura z gira z·tanβ / r (la hélice sobre el cilindro primitivo).
 */
function helicalGear(m: number, z: number, b: number, hand: 1 | -1, bore: number, holes: number) {
  const o = gearOutline(m, z, 20, 6, 3);
  const shape = new Shape(o.pts.map(([x, y]) => new Vector2(x, y)));
  shape.holes.push(circle(0, 0, bore));
  if (holes > 0) {
    const R = (o.rf + bore) / 2;
    const rr = Math.min((o.rf - bore) * 0.26, ((Math.PI * R) / holes) * 0.55);
    for (let i = 0; i < holes; i++) {
      const a = (i * 2 * Math.PI) / holes;
      shape.holes.push(circle(R * Math.cos(a), R * Math.sin(a), rr));
    }
  }
  const geo = new ExtrudeGeometry(shape, { depth: b, steps: 6, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.35, bevelSegments: 1, curveSegments: 18 });
  geo.translate(0, 0, -b / 2);
  const pos = geo.attributes.position;
  const k = (hand * Math.tan(BETA)) / o.r;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = k * pos.getZ(i);
    const c = Math.cos(t);
    const s = Math.sin(t);
    pos.setXY(i, x * c - y * s, x * s + y * c);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Sólido de revolución alrededor del eje z a partir de un perfil [radio, z]. */
function revolve(profile: [number, number][], seg = 40) {
  const g = new LatheGeometry(
    profile.map(([r, z]) => new Vector2(r, z)),
    seg,
  );
  g.rotateX(Math.PI / 2);
  return g;
}

const ring = (ri: number, ro: number, w: number) =>
  revolve(
    [
      [ri, -w / 2],
      [ro, -w / 2],
      [ro, w / 2],
      [ri, w / 2],
      [ri, -w / 2],
    ],
    48,
  );

/* ── Conjunto ─────────────────────────────────────────────────────────────── */

export function buildReducer() {
  const root = new Group();
  const parts: Part[] = [];
  const looks = {} as Record<LookKey, { solid: MeshStandardMaterial; edge: LineBasicMaterial; op: number }>;

  const look = (key: LookKey, color: number, metal: number, rough: number, op = 1) => {
    const solid = new MeshStandardMaterial({ color, metalness: metal, roughness: rough, transparent: op < 1, opacity: op, envMapIntensity: 1.1, emissiveIntensity: 0 });
    const edge = new LineBasicMaterial({ color: 0xeee9df, transparent: true, opacity: 0.22 });
    looks[key] = { solid, edge, op };
    return looks[key];
  };
  // Plano de corte (sección): se aplica solo a carcasa, tapa y tapas laterales.
  // Se define en coordenadas locales y se lleva a coordenadas de mundo en cada fotograma.
  const cutLocal = new Plane(new Vector3(0, 0, -1), 400);
  const cutWorld = new Plane();
  const steel1 = look('stage1', 0x3d3b38, 0.92, 0.26);
  const steel2 = look('stage2', 0x3d3b38, 0.92, 0.26);
  const shaftL = look('shafts', 0xa7a196, 1, 0.18);
  const bearL = look('bearings', 0xd2cdc4, 1, 0.12);
  const boltL = look('bolts', 0x1d1c1b, 0.85, 0.36);
  const housL = look('housing', 0x2a4c8f, 0.5, 0.42, 0.3);
  const coverL = look('cover', 0x2a4c8f, 0.5, 0.42, 0.3);
  const plateL = look('plates', 0x2a4c8f, 0.5, 0.42, 0.34);
  const miscL = look('misc', 0x8d877d, 0.9, 0.3);
  for (const l of [housL, coverL, plateL]) {
    l.solid.clippingPlanes = [cutWorld];
    l.solid.side = DoubleSide;
    l.edge.clippingPlanes = [cutWorld];
  }

  const add = (parent: Object3D, geo: BufferGeometry, l: { solid: MeshStandardMaterial; edge: LineBasicMaterial }, edges = true, thr = 30) => {
    const g = new Group();
    g.add(new Mesh(geo, l.solid));
    if (edges) g.add(new LineSegments(new EdgesGeometry(geo, thr), l.edge));
    parent.add(g);
    return g;
  };
  const part = (obj: Object3D, dir: [number, number, number], span: [number, number]) => {
    parts.push({ obj, base: obj.position.clone(), dir: new Vector3(...dir), span });
    return obj;
  };

  // Ejes paralelos a z, en el plano y = 0
  const X1 = 0;
  const X2 = 90; // a12 = 2,5·(18+54)/2
  const X3 = 90 + 110.25; // a23 = 3,5·(18+45)/2
  const ZS1 = 30; // plano medio de la etapa 1
  const ZS2 = -28; // plano medio de la etapa 2
  const ZB = 81; // rodamientos (±), alojados en las tapas laterales

  /* Ejes con sus rodamientos (cada eje es un subconjunto que gira) */
  const shafts: { g: Group; spin: Group; balls: Group[] }[] = [];
  const mkShaft = (x: number, profile: [number, number][], bear: { ri: number; ro: number; w: number; br: number; n: number }) => {
    const g = new Group();
    g.position.set(x, 0, 0);
    const spin = new Group();
    g.add(spin);
    add(spin, revolve(profile), shaftL, true, 40);
    const balls: Group[] = [];
    for (const zb of [ZB, -ZB]) {
      const bg = new Group();
      bg.position.z = zb;
      const t = (bear.ro - bear.ri) * 0.3;
      add(bg, ring(bear.ri, bear.ri + t, bear.w), bearL, true, 50);
      add(bg, ring(bear.ro - t, bear.ro, bear.w), bearL, true, 50);
      const inst = new InstancedMesh(new SphereGeometry(bear.br, 14, 10), bearL.solid, bear.n);
      const rp = (bear.ri + bear.ro) / 2;
      const m = new Matrix4();
      for (let i = 0; i < bear.n; i++) {
        const a = (i / bear.n) * Math.PI * 2;
        inst.setMatrixAt(i, m.makeTranslation(rp * Math.cos(a), rp * Math.sin(a), 0));
      }
      const cage = new Group();
      cage.add(inst);
      bg.add(cage);
      balls.push(cage);
      g.add(bg);
      part(bg, [0, 0, Math.sign(zb) * 52], [0.5, 0.64]);
    }
    shafts.push({ g, spin, balls });
    root.add(g);
    return { g, spin };
  };

  // Perfiles [radio, z]: asientos de rodamiento, de engranaje y salientes de entrada y salida
  const s1 = mkShaft(
    X1,
    [[0, -90], [12, -90], [12, -72], [13.5, -72], [13.5, 16], [15, 16], [15, 44], [13.5, 44], [13.5, 72], [12, 72], [12, 90], [10.5, 90], [10.5, 150], [0, 150]],
    { ri: 12, ro: 24, w: 15, br: 3, n: 9 },
  );
  const s2 = mkShaft(X2, [[0, -90], [15, -90], [15, -72], [17, -72], [17, 72], [15, 72], [15, 90], [0, 90]], { ri: 15, ro: 29, w: 16, br: 3.5, n: 10 });
  const s3 = mkShaft(
    X3,
    [[0, -168], [16, -168], [16, -90], [18, -90], [18, -72], [20.5, -72], [20.5, 72], [18, 72], [18, 90], [0, 90]],
    { ri: 18, ro: 34, w: 18, br: 4, n: 10 },
  );

  // Engranajes: P1 derecha / R1 izquierda / P2 izquierda / R2 derecha
  const gP1 = add(s1.spin, helicalGear(2.5, 18, 26, 1, 14.9, 0), steel1, true, 32);
  const gW1 = add(s2.spin, helicalGear(2.5, 54, 22, -1, 17, 6), steel1, true, 32);
  const gP2 = add(s2.spin, helicalGear(3.5, 18, 32, -1, 17, 0), steel2, true, 32);
  const gW2 = add(s3.spin, helicalGear(3.5, 45, 28, 1, 20.5, 6), steel2, true, 32);
  gP1.position.z = ZS1;
  gW1.position.z = ZS1;
  gP2.position.z = ZS2;
  gW2.position.z = ZS2;
  part(gP1, [0, 0, 40], [0.7, 0.86]);
  part(gW1, [0, 0, 36], [0.7, 0.86]);
  part(gP2, [0, 0, -40], [0.84, 0.98]);
  part(gW2, [0, 0, -36], [0.84, 0.98]);

  // Chavetas de entrada y salida
  const keyIn = add(s1.spin, new BoxGeometry(6, 4, 36), miscL);
  keyIn.position.set(0, 10.5, 126);
  part(keyIn, [0, 24, 0], [0.86, 0.97]);
  const keyOut = add(s3.spin, new BoxGeometry(8, 5, 44), miscL);
  keyOut.position.set(0, 16, -136);
  part(keyOut, [0, 28, 0], [0.86, 0.97]);

  // Los ejes salen hacia arriba (la tapa ya no está) y se separan
  part(s1.g, [-30, 95, 80], [0.64, 0.84]);
  part(s2.g, [0, 50, 0], [0.64, 0.84]);
  part(s3.g, [40, 150, -80], [0.64, 0.84]);

  /* Carcasa partida por el plano de los ejes */
  const IX0 = -44;
  const IX1 = 292;
  const IY = 92;
  const W = 10; // pared
  const ZH = 78; // semiprofundidad interior
  const halfWall = (up: boolean) => {
    const sg = up ? 1 : -1;
    const r = 26;
    const ox0 = IX0 - W;
    const ox1 = IX1 + W;
    const oy = (IY + W) * sg;
    const s = new Shape();
    s.moveTo(ox0, 0);
    s.lineTo(ox0, oy - r * sg);
    s.quadraticCurveTo(ox0, oy, ox0 + r, oy);
    s.lineTo(ox1 - r, oy);
    s.quadraticCurveTo(ox1, oy, ox1, oy - r * sg);
    s.lineTo(ox1, 0);
    s.lineTo(IX1, 0);
    s.lineTo(IX1, (IY - r + W) * sg);
    s.quadraticCurveTo(IX1, IY * sg, IX1 - r + W, IY * sg);
    s.lineTo(IX0 + r - W, IY * sg);
    s.quadraticCurveTo(IX0, IY * sg, IX0, (IY - r + W) * sg);
    s.lineTo(IX0, 0);
    s.closePath();
    const g = new ExtrudeGeometry(s, { depth: ZH * 2, bevelEnabled: false, curveSegments: 10 });
    g.translate(0, 0, -ZH);
    return g;
  };
  const flange = (up: boolean) => {
    const s = roundedRect(IX0 - W - 16, -ZH - 18, IX1 + W + 16, ZH + 18, 14, new Shape());
    s.holes.push(roundedRect(IX0, -ZH, IX1, ZH, 6, new Path()));
    const g = new ExtrudeGeometry(s, { depth: 9, bevelEnabled: false, curveSegments: 8 });
    g.rotateX(Math.PI / 2); // forma xy → plano xz; el espesor queda en y ∈ [−9, 0]
    g.translate(0, up ? 9 : 0, 0);
    return g;
  };

  const base = new Group();
  add(base, halfWall(false), housL);
  add(base, flange(false), housL);
  for (const x of [IX0 + 34, IX1 - 34]) {
    const foot = add(base, new BoxGeometry(68, 14, ZH * 2 + 40), housL);
    foot.position.set(x, -IY - W - 7, 0);
  }
  const drain = add(base, new CylinderGeometry(6, 6, 10, 6), miscL);
  drain.position.set(IX1 + W + 4, -IY + 18, ZH - 30);
  drain.rotation.z = Math.PI / 2;
  root.add(base);
  part(base, [0, -120, 0], [0.82, 0.96]);

  const cover = new Group();
  add(cover, halfWall(true), coverL);
  add(cover, flange(true), coverL);
  const eye = add(cover, new TorusGeometry(11, 3, 12, 28), miscL, true, 40);
  eye.position.set((IX0 + IX1) / 2, IY + W + 15, 0);
  const stem = add(cover, new CylinderGeometry(4, 4, 8, 16), miscL, false);
  stem.position.set((IX0 + IX1) / 2, IY + W + 3, 0);
  const breather = add(cover, new CylinderGeometry(7, 7, 12, 6), miscL);
  breather.position.set(IX0 + 52, IY + W + 6, -30);
  root.add(cover);
  part(cover, [0, 280, 0], [0.16, 0.36]);

  // Tapas laterales con los alojamientos de rodamiento
  const BEAR = [
    [X1, 24],
    [X2, 29],
    [X3, 34],
  ] as const;
  const plate = (front: boolean) => {
    const s = roundedRect(IX0 - W, -IY - W, IX1 + W, IY + W, 26, new Shape());
    for (const [x, ro] of BEAR) s.holes.push(circle(x, 0, ro + 1));
    const g = new ExtrudeGeometry(s, { depth: 10, bevelEnabled: true, bevelThickness: 1, bevelSize: 1, bevelSegments: 1, curveSegments: 18 });
    g.translate(0, 0, front ? ZH : -ZH - 10);
    const grp = new Group();
    add(grp, g, plateL);
    return grp;
  };
  const front = plate(true);
  const back = plate(false);
  root.add(front, back);
  part(front, [0, 0, 140], [0.36, 0.55]);
  part(back, [0, 0, -140], [0.36, 0.55]);

  // Tapas de rodamiento (pasantes en la entrada y la salida) y sus 24 tornillos
  const capScrews = new InstancedMesh(new CylinderGeometry(3.4, 3.4, 4, 6).rotateX(Math.PI / 2), boltL.solid, 24);
  const capBase: Matrix4[] = [];
  const caps = new Group();
  root.add(caps);
  BEAR.forEach(([x, ro], k) => {
    for (const side of [1, -1]) {
      const R = ro + 9;
      const shape = new Shape();
      shape.absarc(0, 0, R, 0, Math.PI * 2, false);
      if (side === 1 && k === 0) shape.holes.push(circle(0, 0, 11.5)); // entrada
      if (side === -1 && k === 2) shape.holes.push(circle(0, 0, 17)); // salida
      const geo = new ExtrudeGeometry(shape, { depth: 6, bevelEnabled: true, bevelThickness: 1, bevelSize: 1, bevelSegments: 1, curveSegments: 32 });
      const g = new Group();
      add(g, geo, plateL);
      const zc = side === 1 ? ZH + 11 : -ZH - 17;
      g.position.set(x, 0, zc);
      caps.add(g);
      part(g, [0, 0, side * 200], [0.3, 0.45]);
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + (i * Math.PI) / 2;
        capBase.push(new Matrix4().makeTranslation(x + (ro + 4.5) * Math.cos(a), (ro + 4.5) * Math.sin(a), zc + (side === 1 ? 8 : -2)));
      }
    }
  });
  caps.add(capScrews);

  // Tornillos de unión de la carcasa (10) con arandela
  const boltXZ: [number, number][] = [
    [IX0 - W - 9, -48],
    [IX0 - W - 9, 48],
    [IX1 + W + 9, -48],
    [IX1 + W + 9, 48],
    [24, ZH + 9],
    [134, ZH + 9],
    [244, ZH + 9],
    [24, -ZH - 9],
    [134, -ZH - 9],
    [244, -ZH - 9],
  ];
  const heads = new InstancedMesh(new CylinderGeometry(7.5, 7.5, 7, 6), boltL.solid, boltXZ.length);
  const shanks = new InstancedMesh(new CylinderGeometry(4, 4, 34, 12), boltL.solid, boltXZ.length);
  const washers = new InstancedMesh(new CylinderGeometry(9.5, 9.5, 1.6, 24), bearL.solid, boltXZ.length);
  root.add(heads, shanks, washers);

  const m4 = new Matrix4();
  const m4b = new Matrix4();
  const placeBolts = (e: number) => {
    boltXZ.forEach(([x, z], i) => {
      const t = smooth(i * 0.009, 0.1 + i * 0.009, e); // se aflojan en cascada
      const lift = t * 150;
      const turn = t * Math.PI * 6;
      heads.setMatrixAt(i, m4.makeRotationY(turn).setPosition(x, 12.6 + lift, z));
      shanks.setMatrixAt(i, m4.makeRotationY(turn).setPosition(x, -7.9 + lift, z));
      washers.setMatrixAt(i, m4.makeTranslation(x, 9.8 + lift * 0.55, z));
    });
    const tOut = smooth(0.22, 0.32, e) * 60;
    const tCap = smooth(0.3, 0.45, e) * 200;
    capBase.forEach((b, i) => {
      const sgn = b.elements[14] > 0 ? 1 : -1;
      capScrews.setMatrixAt(i, m4b.makeTranslation(0, 0, sgn * (tOut + tCap)).multiply(b));
    });
    heads.instanceMatrix.needsUpdate = true;
    shanks.instanceMatrix.needsUpdate = true;
    washers.instanceMatrix.needsUpdate = true;
    capScrews.instanceMatrix.needsUpdate = true;
  };

  // Centrar el conjunto en el origen
  root.position.set(-(X1 + X3) / 2 - 10, -20, 0);
  const pivot = new Group();
  pivot.add(root);

  /* ── Estado por fotograma ───────────────────────────────────────────────── */
  const blue = new Color(0x5c86f2);
  const red = new Color(0xef5a4c);
  const paper = new Color(0xeee9df);
  const bpEdge = new Color(0x86a8ff);
  let lastE = -1;

  /**
   * @param e   despiece 0–1
   * @param th  ángulo del eje de entrada (rad)
   * @param bp  modo «plano azul» 0–1
   * @param hl  pieza resaltada
   * @param ease  suavizado del resaltado (1 = inmediato)
   * @param cut   corte de sección 0–1 (0 = sin corte; 1 = media carcasa delantera retirada)
   */
  const update = (e: number, th: number, bp: number, hl: Highlight, ease = 0.12, cut = 0) => {
    // z local del plano: de +400 (fuera de la pieza) a 0 (plano medio de los engranajes)
    cutLocal.constant = 400 * (1 - cut);
    pivot.updateMatrixWorld();
    cutWorld.copy(cutLocal).applyMatrix4(root.matrixWorld);
    if (Math.abs(e - lastE) > 1e-4) {
      for (const p of parts) {
        const t = smooth(p.span[0], p.span[1], e);
        p.obj.position.set(p.base.x + p.dir.x * t, p.base.y + p.dir.y * t, p.base.z + p.dir.z * t);
      }
      placeBolts(e);
      lastE = e;
    }

    // Cinemática del tren (con el desfase que hace engranar diente con hueco)
    const th1 = th;
    const th2 = Math.PI - Math.PI / 54 - (18 / 54) * th1;
    const th3 = Math.PI - Math.PI / 45 - (18 / 45) * th2;
    const ths = [th1, th2, th3];
    shafts.forEach((s, i) => {
      s.spin.rotation.z = ths[i];
      s.balls.forEach((b) => (b.rotation.z = ths[i] * 0.4)); // la jaula gira a ~0,4 veces el eje
    });

    for (const [key, l] of Object.entries(looks) as [LookKey, (typeof looks)[LookKey]][]) {
      const on = key === hl;
      const op = l.op * (1 - bp) + 0.06 * bp;
      l.solid.opacity = op;
      l.solid.transparent = op < 0.999;
      l.solid.depthWrite = op > 0.6;
      const hot = key === 'stage2' || key === 'bolts' ? red : blue;
      l.solid.emissive.copy(hot);
      l.solid.emissiveIntensity += ((on ? 0.6 : 0) - l.solid.emissiveIntensity) * ease;
      const glow = Math.max(bp, on ? 1 : 0);
      l.edge.color.copy(paper).lerp(on ? hot : bpEdge, glow);
      l.edge.opacity = 0.2 + 0.7 * glow;
    }
  };

  return { object: pivot, update };
}

/* ── Piezas sueltas que flotan por toda la web ───────────────────────────── */

export function buildDebris(count: number) {
  const group = new Group();
  const solid = new MeshStandardMaterial({ color: 0x5a5651, metalness: 0.95, roughness: 0.24, transparent: true, opacity: 1 });
  const edge = new LineBasicMaterial({ color: 0xeee9df, transparent: true, opacity: 0.25 });
  const mk = (...geos: [BufferGeometry, number?][]) => {
    const g = new Group();
    for (const [geo, y = 0] of geos) {
      const m = new Mesh(geo, solid);
      m.position.y = y;
      const l = new LineSegments(new EdgesGeometry(geo, 30), edge);
      l.position.y = y;
      g.add(m, l);
    }
    return g;
  };
  const makers: (() => Group)[] = [
    // tuerca hexagonal
    () => {
      const s = new Shape();
      for (let i = 0; i <= 6; i++) {
        const a = (i * Math.PI) / 3;
        if (i === 0) s.moveTo(10 * Math.cos(a), 10 * Math.sin(a));
        else s.lineTo(10 * Math.cos(a), 10 * Math.sin(a));
      }
      s.holes.push(circle(0, 0, 5));
      return mk([new ExtrudeGeometry(s, { depth: 7, bevelEnabled: true, bevelSize: 0.6, bevelThickness: 0.6, bevelSegments: 1, curveSegments: 16 }).center()]);
    },
    // tornillo de cabeza hexagonal
    () => mk([new CylinderGeometry(7.5, 7.5, 6, 6), 16], [new CylinderGeometry(4, 4, 30, 16), 0]),
    // muelle de compresión (hélice real)
    () => {
      const pts: Vector3[] = [];
      const turns = 7;
      for (let i = 0; i <= turns * 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        pts.push(new Vector3(9 * Math.cos(a), (i / (turns * 24)) * 42 - 21, 9 * Math.sin(a)));
      }
      return mk([new TubeGeometry(new CatmullRomCurve3(pts), turns * 24, 1.4, 8, false)]);
    },
    // rodamiento pequeño
    () => mk([ring(5, 8, 6)], [ring(10, 13, 6)]),
    // arandela
    () => mk([ring(5.5, 11, 2)]),
    // piñón recto pequeño
    () => {
      const o = gearOutline(2, 14, 20, 4, 2);
      const s = new Shape(o.pts.map(([x, y]) => new Vector2(x, y)));
      s.holes.push(circle(0, 0, 4));
      return mk([new ExtrudeGeometry(s, { depth: 8, bevelEnabled: false, curveSegments: 12 }).center()]);
    },
  ];

  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const items: { o: Group; fx: number; fy: number; z: number; spin: Vector3; speed: number }[] = [];
  for (let i = 0; i < count; i++) {
    const o = makers[i % makers.length]();
    const side = i % 2 === 0 ? -1 : 1;
    const z = -80 - rnd() * 320;
    o.scale.setScalar(1 + rnd() * 0.9);
    group.add(o);
    items.push({ o, fx: side * (0.8 + rnd() * 0.24), fy: rnd() - 0.5, z, spin: new Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5), speed: 0.4 + rnd() * 0.8 });
  }

  /**
   * @param scroll  píxeles de scroll
   * @param halfW   semiancho visible en z = 0 (unidades de escena)
   * @param halfH   semialto visible en z = 0
   * @param camZ    distancia de la cámara al origen
   */
  const update = (scroll: number, time: number, halfW: number, halfH: number, camZ: number, bp: number) => {
    for (const it of items) {
      const k = (camZ - it.z) / camZ; // más lejos, más campo visible
      const span = halfH * 2 * k * 1.3;
      let y = it.fy * span + scroll * it.speed * 0.25 * k;
      y = ((((y + span / 2) % span) + span) % span) - span / 2;
      it.o.position.set(it.fx * halfW * k, y, it.z);
      it.o.rotation.set(it.spin.x * time * 0.5 + scroll * 0.0012 * it.spin.y + it.fy * 6, it.spin.y * time * 0.6 + it.fx * 4, it.spin.z * time * 0.3 + scroll * 0.001);
    }
    solid.opacity = 1 - 0.88 * bp;
    edge.color.setRGB(0.93 - 0.4 * bp, 0.91 - 0.25 * bp, 0.87 + 0.13 * bp);
    edge.opacity = 0.25 + 0.55 * bp;
  };
  return { object: group, update };
}
