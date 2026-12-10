/**
 * Perfil de evolvente de un engranaje recto (dentado normal, α = 20°).
 * Se calcula al compilar la web; la deducción está en el blog:
 * src/content/blog/engranaje-evolvente.md
 */

export interface GearSpec {
  m: number; // módulo [mm]
  z: number; // número de dientes
  alphaDeg?: number; // ángulo de presión [°]
  ha?: number; // coef. altura de cabeza (×m)
  hf?: number; // coef. altura de pie (×m)
  steps?: number; // puntos por flanco
}

export interface GearGeometry {
  path: string;
  r: number; // primitivo
  rb: number; // base
  ra: number; // cabeza
  rf: number; // pie
}

const inv = (a: number) => Math.tan(a) - a;
const f = (n: number) => +n.toFixed(3);

export function involuteGear({
  m,
  z,
  alphaDeg = 20,
  ha = 1,
  hf = 1.25,
  steps = 14,
}: GearSpec): GearGeometry {
  const alpha = (alphaDeg * Math.PI) / 180;
  const r = (m * z) / 2;
  const rb = r * Math.cos(alpha);
  const ra = r + ha * m;
  const rf = r - hf * m;
  const halfPitchAngle = Math.PI / (2 * z); // semiespesor angular en el primitivo
  const base = halfPitchAngle + inv(alpha); // semiancho angular en la base
  const pitch = (2 * Math.PI) / z;

  const pt = (rho: number, ang: number) => `${f(rho * Math.cos(ang))} ${f(rho * Math.sin(ang))}`;

  let d = '';
  for (let k = 0; k < z; k++) {
    const c = k * pitch; // eje del diente k
    // Flanco izquierdo (ángulo creciente desde el eje = +), recorrido de pie a cabeza
    const flankA: string[] = [];
    const flankB: string[] = [];
    const rStart = Math.max(rb, rf);
    for (let i = 0; i <= steps; i++) {
      const rho = rStart + ((ra - rStart) * i) / steps;
      const aRho = Math.acos(Math.min(1, rb / rho));
      const phi = base - inv(aRho);
      flankA.push(pt(rho, c - phi));
      flankB.push(pt(rho, c + phi));
    }
    const phiRoot = base; // en la base
    const startAng = c - phiRoot;
    // Pie: tramo radial desde rf hasta rb (si rf < rb)
    if (k === 0) d += `M ${pt(rf, startAng)} `;
    else d += `L ${pt(rf, startAng)} `;
    if (rf < rb) d += `L ${pt(rb, startAng)} `;
    d += 'L ' + flankA.join(' L ') + ' ';
    // Cabeza: arco en ra
    const phiTip = base - inv(Math.acos(rb / ra));
    d += `A ${f(ra)} ${f(ra)} 0 0 1 ${pt(ra, c + phiTip)} `;
    d += 'L ' + flankB.reverse().join(' L ') + ' ';
    if (rf < rb) d += `L ${pt(rf, c + phiRoot)} `;
    // Fondo del hueco: arco en rf hasta el pie del diente siguiente
    const nextStart = c + pitch - phiRoot;
    d += `A ${f(rf)} ${f(rf)} 0 0 1 ${pt(rf, nextStart)} `;
  }
  d += 'Z';
  return { path: d, r, rb, ra, rf };
}
