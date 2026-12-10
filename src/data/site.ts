/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  FICHA ÚNICA DE DATOS DEL SITIO
 *  Todo lo que aparece en la web sale de aquí (salvo blog y proyectos, que
 *  viven en src/content/). Cada texto tiene versión en español (es) e inglés (en).
 *  Los campos marcados con  ⟶ REVISAR  necesitan que confirmes el dato.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type Lang = 'es' | 'en';
type L = { es: string; en: string };

export const site = {
  brand: 'RG',
  name: 'Raúl González',
  firstName: 'Raúl',
  lastName: 'González',
  shortName: 'R. González',
  email: 'rauldh14@gmail.com',
  /**
   * Foto de perfil: copia tu foto a /public/foto.jpg (cuadrada, mín. 600×600 px)
   * y escribe aquí '/foto.jpg'. Vacío = monograma RG.
   */
  photo: '',
  /** Enlaces públicos. Deja la cadena vacía para ocultar el icono. */
  links: {
    github: '', // ⟶ REVISAR: p. ej. 'https://github.com/USUARIO'
    linkedin: '', // ⟶ REVISAR: p. ej. 'https://www.linkedin.com/in/…'
  },
  role: { es: 'Ingeniero mecánico', en: 'Mechanical engineer' } as L,
  tagline: { es: 'Diseño 3D · Simulación FEA/CFD · Ingeniería mecánica', en: '3D design · FEA/CFD simulation · Mechanical engineering' } as L,
  description: {
    es: 'Raúl González, ingeniero mecánico en formación (Universidad de Almería). Diseño 3D con SolidWorks (CSWP), simulación por elementos finitos y CFD, y automatización con Python.',
    en: 'Raúl González, mechanical engineering student at the University of Almería. 3D design with SolidWorks (CSWP), finite element and CFD simulation, and Python automation.',
  } as L,
  card: [
    { k: { es: 'Residencia', en: 'Based in' }, v: { es: 'España', en: 'Spain' } },
    { k: { es: 'Ciudad', en: 'City' }, v: { es: 'Motril, Granada', en: 'Motril, Granada' } },
    { k: { es: 'Titulación', en: 'Degree' }, v: { es: 'Grado en Ingeniería Mecánica · UAL', en: 'BEng Mechanical Engineering · UAL' } },
    { k: { es: 'Certificaciones', en: 'Certifications' }, v: { es: 'CSWP · CSWA', en: 'CSWP · CSWA' } },
    { k: { es: 'Idiomas', en: 'Languages' }, v: { es: 'Español · Inglés B1', en: 'Spanish · English B1' } }, // ⟶ REVISAR nivel
  ],
};

/** Datos rápidos (fichas con brillo). */
export const quickFacts = [
  { k: 'CSWP', v: { es: 'Certified SolidWorks Professional', en: 'Certified SolidWorks Professional' } },
  { k: 'CSWA', v: { es: 'Certified SolidWorks Associate', en: 'Certified SolidWorks Associate' } },
  { k: 'UAL', v: { es: 'Grado en Ingeniería Mecánica', en: 'BEng Mechanical Engineering' } },
  { k: 'B1', v: { es: 'Inglés · Cambridge English', en: 'English · Cambridge English' } },
];

/** Cinta de palabras que se desplaza sola. */
export const marquee = ['SolidWorks', 'CSWP', 'FEA', 'CFD', 'Python', 'Diseño de máquinas', 'Engranajes', 'Resistencia de materiales', 'Fluidomecánica', 'Automatización', 'LaTeX', 'Simulación'];

export type Level = 'Certificado' | 'Avanzado' | 'Intermedio' | 'En formación';
export const levelEn: Record<Level, string> = {
  Certificado: 'Certified',
  Avanzado: 'Advanced',
  Intermedio: 'Intermediate',
  'En formación': 'Learning',
};

export interface SkillGroup {
  code: string;
  title: L;
  summary: L;
  items: { name: L; level: Level; note?: L }[];
}

/**
 * Competencias. Niveles honestos: sin barras de porcentaje inventadas.
 * ⟶ REVISAR: los niveles son una propuesta inicial; ajústalos a tu criterio.
 */
export const skills: SkillGroup[] = [
  {
    code: 'C-01',
    title: { es: 'Diseño 3D y CAD', en: '3D design & CAD' },
    summary: {
      es: 'Modelado paramétrico de piezas y ensamblajes, planos normalizados y criterio de fabricación.',
      en: 'Parametric part and assembly modelling, standard drawings and design for manufacturing.',
    },
    items: [
      { name: { es: 'SolidWorks · piezas y ensamblajes', en: 'SolidWorks · parts & assemblies' }, level: 'Certificado', note: { es: 'CSWA + CSWP', en: 'CSWA + CSWP' } },
      { name: { es: 'Planos 2D, acotación y tolerancias', en: '2D drawings, dimensioning & tolerances' }, level: 'Avanzado' },
      { name: { es: 'Chapa, soldaduras y configuraciones', en: 'Sheet metal, weldments & configurations' }, level: 'Avanzado' },
      { name: { es: 'Diseño para fabricación (DFM)', en: 'Design for manufacturing (DFM)' }, level: 'Intermedio' },
    ],
  },
  {
    code: 'C-02',
    title: { es: 'Simulación FEA / CFD', en: 'FEA / CFD simulation' },
    summary: {
      es: 'Análisis estructural y de fluidos para validar diseños: malla, condiciones de contorno y lectura crítica de resultados.',
      en: 'Structural and fluid analysis to validate designs: meshing, boundary conditions and critical review of results.',
    },
    items: [
      { name: { es: 'Análisis estático lineal (FEA)', en: 'Linear static analysis (FEA)' }, level: 'Intermedio' },
      { name: { es: 'Convergencia de malla y verificación', en: 'Mesh convergence & verification' }, level: 'Intermedio' },
      { name: { es: 'Dinámica de fluidos computacional (CFD)', en: 'Computational fluid dynamics (CFD)' }, level: 'En formación' },
      { name: { es: 'ANSYS · Abaqus · NASTRAN', en: 'ANSYS · Abaqus · NASTRAN' }, level: 'En formación', note: { es: 'objetivo del máster', en: "master's goal" } },
    ],
  },
  {
    code: 'C-03',
    title: { es: 'Ingeniería mecánica', en: 'Mechanical engineering' },
    summary: {
      es: 'Base sólida de cálculo: resistencia de materiales, diseño de máquinas, fluidos, térmica y electrotecnia.',
      en: 'Solid analytical base: strength of materials, machine design, fluids, thermal engineering and circuits.',
    },
    items: [
      { name: { es: 'Cálculo y diseño de máquinas', en: 'Machine design' }, level: 'Avanzado', note: { es: 'engranajes, uniones, resortes, frenos', en: 'gears, joints, springs, brakes' } },
      { name: { es: 'Resistencia de materiales e hiperestáticos', en: 'Strength of materials & statically indeterminate structures' }, level: 'Avanzado' },
      { name: { es: 'Ingeniería fluidomecánica', en: 'Fluid mechanics' }, level: 'Avanzado' },
      { name: { es: 'Materiales industriales', en: 'Engineering materials' }, level: 'Intermedio' },
    ],
  },
  {
    code: 'C-04',
    title: { es: 'Programación y automatización', en: 'Programming & automation' },
    summary: {
      es: 'Herramientas propias para quitar trabajo repetitivo: hojas de cálculo que se generan solas, scripts y pequeñas aplicaciones.',
      en: 'Own tools to remove repetitive work: self-generating spreadsheets, scripts and small applications.',
    },
    items: [
      { name: { es: 'Python (openpyxl, scripts)', en: 'Python (openpyxl, scripting)' }, level: 'Intermedio' },
      { name: { es: 'Excel avanzado compatible con LibreOffice', en: 'Advanced Excel, LibreOffice-compatible' }, level: 'Avanzado' },
      { name: { es: 'HTML · CSS · JavaScript', en: 'HTML · CSS · JavaScript' }, level: 'Intermedio' },
      { name: { es: 'Automatización industrial', en: 'Industrial automation' }, level: 'Certificado', note: { es: 'Cosentino', en: 'Cosentino' } },
    ],
  },
  {
    code: 'C-05',
    title: { es: 'Comunicación técnica', en: 'Technical communication' },
    summary: {
      es: 'Informes y documentación con calidad de publicación: estructura clara, figuras vectoriales y rigor en cada fórmula.',
      en: 'Publication-quality reports: clear structure, vector figures and rigour in every equation.',
    },
    items: [
      { name: { es: 'LaTeX / XeLaTeX (tcolorbox, TikZ)', en: 'LaTeX / XeLaTeX (tcolorbox, TikZ)' }, level: 'Avanzado' },
      { name: { es: 'Maquetación HTML + CSS para impresión', en: 'HTML + CSS print layout' }, level: 'Avanzado' },
      { name: { es: 'Figuras vectoriales (SVG)', en: 'Vector figures (SVG)' }, level: 'Intermedio' },
      { name: { es: 'Redacción técnica en español e inglés', en: 'Technical writing in Spanish and English' }, level: 'Intermedio' },
    ],
  },
];

export interface Milestone {
  when: L;
  title: L;
  org: L;
  detail?: L;
  kind: 'estudios' | 'certificación' | 'idioma' | 'objetivo';
}

export const kindEn: Record<Milestone['kind'], string> = {
  estudios: 'education',
  certificación: 'certification',
  idioma: 'language',
  objetivo: 'next',
};

/** Trayectoria. ⟶ REVISAR las fechas (las que no sé están como «—»). */
export const timeline: Milestone[] = [
  {
    when: { es: 'Próximo', en: 'Next' },
    title: { es: 'Máster en simulación (CFD / FEA) y diseño mecánico', en: 'MSc in simulation (CFD / FEA) and mechanical design' },
    org: { es: 'En estudio', en: 'Under evaluation' },
    detail: { es: 'Especialización en análisis estructural y de fluidos.', en: 'Specialisation in structural and fluid analysis.' },
    kind: 'objetivo',
  },
  {
    when: { es: 'En curso', en: 'Ongoing' },
    title: { es: 'Grado en Ingeniería Mecánica', en: 'BEng Mechanical Engineering' },
    org: { es: 'Universidad de Almería · Escuela Superior de Ingeniería', en: 'University of Almería · School of Engineering' },
    detail: { es: 'Último curso. TFG en el área de Ciencia de Materiales.', en: 'Final year. Thesis in Materials Science.' },
    kind: 'estudios',
  },
  {
    when: { es: '—', en: '—' },
    title: { es: 'CSWP · Certified SolidWorks Professional', en: 'CSWP · Certified SolidWorks Professional' },
    org: { es: 'Dassault Systèmes', en: 'Dassault Systèmes' },
    detail: { es: 'Modelado avanzado, configuraciones y ensamblajes en examen cronometrado.', en: 'Advanced modelling, configurations and assemblies under a timed exam.' },
    kind: 'certificación',
  },
  {
    when: { es: '—', en: '—' },
    title: { es: 'CSWA · Certified SolidWorks Associate', en: 'CSWA · Certified SolidWorks Associate' },
    org: { es: 'Dassault Systèmes', en: 'Dassault Systèmes' },
    detail: { es: 'Fundamentos de modelado 3D, planos y ensamblajes.', en: '3D modelling, drawings and assembly fundamentals.' },
    kind: 'certificación',
  },
  {
    when: { es: '—', en: '—' },
    title: { es: 'Automatización industrial', en: 'Industrial automation' },
    org: { es: 'Cosentino', en: 'Cosentino' },
    kind: 'certificación',
  },
  {
    when: { es: '—', en: '—' },
    title: { es: 'Inglés B1', en: 'English B1' },
    org: { es: 'Cambridge English', en: 'Cambridge English' },
    kind: 'idioma',
  },
];

/** Servicios: lo que puedes encargarme. Solo lo que sé hacer hoy. */
export const services: { code: string; title: L; text: L; out: string | L }[] = [
  {
    code: 'S-01',
    title: { es: 'Modelado CAD y planos', en: 'CAD modelling & drawings' },
    text: {
      es: 'Piezas y ensamblajes en SolidWorks, configuraciones y planos normalizados con acotación y tolerancias, listos para taller.',
      en: 'SolidWorks parts and assemblies, configurations and standard drawings with dimensions and tolerances, ready for the workshop.',
    },
    out: 'SLDPRT · SLDASM · STEP · PDF',
  },
  {
    code: 'S-02',
    title: { es: 'Cálculo de elementos de máquinas', en: 'Machine element design' },
    text: {
      es: 'Engranajes, ejes, uniones atornilladas y resortes calculados a mano, con las hipótesis y la norma de referencia por escrito.',
      en: 'Gears, shafts, bolted joints and springs sized by hand, with the assumptions and the reference standard written down.',
    },
    out: { es: 'Memoria de cálculo', en: 'Calculation report' },
  },
  {
    code: 'S-03',
    title: { es: 'Simulación estructural', en: 'Structural simulation' },
    text: {
      es: 'Análisis estático lineal con estudio de convergencia de malla y contraste con el cálculo analítico antes de dar un resultado por bueno.',
      en: 'Linear static analysis with a mesh convergence study and a hand calculation to compare against before trusting a result.',
    },
    out: { es: 'Informe FEA', en: 'FEA report' },
  },
  {
    code: 'S-04',
    title: { es: 'Documentación técnica', en: 'Technical documentation' },
    text: {
      es: 'Informes, manuales e instrucciones con calidad de publicación, en LaTeX o en HTML preparado para imprimir.',
      en: 'Publication-quality reports, manuals and instructions, in LaTeX or print-ready HTML.',
    },
    out: 'PDF · LaTeX',
  },
  {
    code: 'S-05',
    title: { es: 'Automatización con Python y Excel', en: 'Python & Excel automation' },
    text: {
      es: 'Hojas de cálculo que se generan solas, presupuestos y pequeñas herramientas que quitan trabajo repetitivo a un taller o a una oficina técnica.',
      en: 'Self-generating spreadsheets, quotes and small tools that take repetitive work off a workshop or an engineering office.',
    },
    out: 'XLSX · Python',
  },
];

/** Herramientas por área (sin logotipos de marcas, solo texto). */
export const stack: { area: L; items: (string | L)[] }[] = [
  {
    area: { es: 'Diseño', en: 'Design' },
    items: [
      'SolidWorks · CSWP',
      { es: 'Planos 2D', en: '2D drawings' },
      { es: 'Chapa', en: 'Sheet metal' },
      { es: 'Soldaduras', en: 'Weldments' },
      { es: 'Configuraciones', en: 'Configurations' },
    ],
  },
  {
    area: { es: 'Simulación', en: 'Simulation' },
    items: [
      { es: 'FEA estático lineal', en: 'Linear static FEA' },
      { es: 'Convergencia de malla', en: 'Mesh convergence' },
      { es: 'CFD · en formación', en: 'CFD · learning' },
      { es: 'ANSYS · Abaqus · en formación', en: 'ANSYS · Abaqus · learning' },
    ],
  },
  { area: { es: 'Código', en: 'Code' }, items: ['Python', 'openpyxl', 'HTML · CSS · JavaScript', 'Git · GitHub'] },
  { area: { es: 'Documentación', en: 'Documentation' }, items: ['LaTeX · XeLaTeX', 'TikZ', 'SVG', 'Markdown'] },
  { area: { es: 'Oficina y sistemas', en: 'Office & systems' }, items: ['Excel', 'LibreOffice', 'Windows', 'Linux'] },
];

/** Puesto de trabajo para CAD, simulación y render. */
export const workstation = {
  name: 'Gigabyte AORUS Master 16',
  rows: [
    { k: 'CPU', v: 'Intel Core Ultra 9 275HX · 24 núcleos' },
    { k: 'GPU', v: 'NVIDIA GeForce RTX 5080 Laptop · 16 GB' },
    { k: 'RAM', v: '32 GB DDR5' },
    { k: { es: 'Respaldo', en: 'Backup' }, v: 'i5-10400F · RTX 3060 12 GB' },
  ] as { k: string | L; v: string }[],
};

/** Qué busco. ⟶ REVISAR disponibilidad y movilidad. */
export const lookingFor: { k: L; v: L }[] = [
  {
    k: { es: 'Puesto', en: 'Role' },
    v: { es: 'Prácticas o primer empleo en ingeniería de simulación (FEA / CFD) o diseño mecánico', en: 'Internship or first job in simulation engineering (FEA / CFD) or mechanical design' },
  },
  { k: { es: 'Modalidad', en: 'Setup' }, v: { es: 'Híbrido o en remoto', en: 'Hybrid or remote' } },
  { k: { es: 'Dónde', en: 'Where' }, v: { es: 'España y Europa', en: 'Spain and Europe' } },
  { k: { es: 'Disponibilidad', en: 'Available' }, v: { es: 'Al terminar el grado', en: 'When I finish my degree' } },
  { k: { es: 'Siguiente paso', en: 'Next step' }, v: { es: 'Máster en simulación (FEA / CFD)', en: 'MSc in simulation (FEA / CFD)' } },
];

/**
 * Galería. Para añadir tus renders o fotos: copia la imagen a /public/media/ (WebP o JPG, unos 1600 px de ancho)
 * y añade una entrada. «wide: true» la hace ocupar dos columnas.
 */
export const gallery: { src: string; w: number; h: number; title: L; note: L; wide?: boolean }[] = [
  {
    src: '/media/reductor-montado.webp',
    w: 1600,
    h: 1000,
    title: { es: 'Reductor montado', en: 'Assembled reducer' },
    note: { es: 'Carcasa translúcida para ver el tren', en: 'Translucent housing to show the gear train' },
    wide: true,
  },
  {
    src: '/media/reductor-despiece.webp',
    w: 1200,
    h: 1200,
    title: { es: 'Vista explosionada', en: 'Exploded view' },
    note: { es: '72 piezas separadas por orden de montaje', en: '72 parts, separated in assembly order' },
  },
  {
    src: '/media/reductor-plano.webp',
    w: 1200,
    h: 1200,
    title: { es: 'Modo plano', en: 'Blueprint mode' },
    note: { es: 'Solo aristas, como un plano de conjunto', en: 'Edges only, like a general arrangement drawing' },
  },
  {
    src: '/media/engrane-helicoidal.webp',
    w: 1600,
    h: 1000,
    title: { es: 'Engrane helicoidal', en: 'Helical mesh' },
    note: { es: 'Etapa 2 · z 18 / 45 · β 15°', en: 'Stage 2 · z 18 / 45 · β 15°' },
    wide: true,
  },
];

/** Vídeo de la galería (bucle sin sonido). */
export const reel = { src: '/media/reductor.mp4', poster: '/media/reductor-poster.webp' };

/** Página /ahora: qué estás haciendo este mes. */
export const now = {
  updated: '2026-12-09',
  items: [
    'Preparando los exámenes de enero.',
    'Definiendo el Trabajo Fin de Grado en el área de materiales, con la dirección académica del TFG.',
    'Construyendo este sitio y documentando mis proyectos.',
    'Valorando másteres de simulación (CFD / FEA) para el curso que viene.',
  ],
  itemsEn: [
    'Preparing for my January exams.',
    'Scoping my final-year thesis in materials science with my academic supervisor.',
    'Building this site and documenting my projects.',
    'Weighing up simulation master’s programmes (CFD / FEA) for next year.',
  ],
};

export const nav = {
  es: [
    { href: '/#perfil', label: 'Perfil' },
    { href: '/#competencias', label: 'Competencias' },
    { href: '/proyectos/', label: 'Proyectos' },
    { href: '/blog/', label: 'Blog' },
    { href: '/#contacto', label: 'Contacto' },
  ],
  en: [
    { href: '/en/#profile', label: 'Profile' },
    { href: '/en/#skills', label: 'Skills' },
    { href: '/proyectos/', label: 'Projects' },
    { href: '/blog/', label: 'Blog' },
    { href: '/en/#contact', label: 'Contact' },
  ],
};
