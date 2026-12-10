/**
 * Contorno de un engranaje recto de evolvente como lista de puntos [x, y]
 * (mismas ecuaciones que src/lib/gear.ts, pero en polilínea para extruir en 3D).
 */
const inv = (a: number) => Math.tan(a) - a;

export interface GearOutline {
  pts: [number, number][];
  r: number;
  rb: number;
  ra: number;
  rf: number;
}

export function gearOutline(m: number, z: number, alphaDeg = 20, flankSteps = 8, arcSteps = 4): GearOutline {
  const alpha = (alphaDeg * Math.PI) / 180;
  const r = (m * z) / 2;
  const rb = r * Math.cos(alpha);
  const ra = r + m;
  const rf = r - 1.25 * m;
  const base = Math.PI / (2 * z) + inv(alpha);
  const pitch = (2 * Math.PI) / z;
  const phiTip = base - inv(Math.acos(rb / ra));
  const rStart = Math.max(rb, rf);
  const P = (rho: number, a: number): [number, number] => [rho * Math.cos(a), rho * Math.sin(a)];
  const pts: [number, number][] = [];

  for (let k = 0; k < z; k++) {
    const c = k * pitch;
    // pie del flanco A
    pts.push(P(rf, c - base));
    if (rf < rb) pts.push(P(rb, c - base));
    // flanco A (pie → cabeza)
    for (let i = 1; i <= flankSteps; i++) {
      const rho = rStart + ((ra - rStart) * i) / flankSteps;
      pts.push(P(rho, c - (base - inv(Math.acos(Math.min(1, rb / rho))))));
    }
    // arco de cabeza
    for (let i = 1; i < arcSteps; i++) {
      const a = c - phiTip + (2 * phiTip * i) / arcSteps;
      pts.push(P(ra, a));
    }
    // flanco B (cabeza → pie)
    for (let i = flankSteps; i >= 1; i--) {
      const rho = rStart + ((ra - rStart) * i) / flankSteps;
      pts.push(P(rho, c + (base - inv(Math.acos(Math.min(1, rb / rho))))));
    }
    if (rf < rb) pts.push(P(rb, c + base));
    pts.push(P(rf, c + base));
    // fondo del hueco (arco de pie)
    const a0 = c + base;
    const a1 = c + pitch - base;
    for (let i = 1; i < arcSteps; i++) {
      pts.push(P(rf, a0 + ((a1 - a0) * i) / arcSteps));
    }
  }
  return { pts, r, rb, ra, rf };
}
