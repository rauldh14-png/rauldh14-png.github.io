/**
 * Movimiento de toda la web (GSAP + ScrollTrigger + Lenis).
 *
 *  Página
 *   · --p en :root (progreso 0–1) · cabecera que se oculta · scroll suave
 *   · [data-scene]  sección que mueve la escena 3D (window.__scene)
 *   · [data-mood]   sección que cambia los colores del degradado de fondo
 *   · [data-explode] capítulo fijado que despieza el reductor paso a paso
 *
 *  Tipografía
 *   · [data-split="load|scroll"]  palabras que suben
 *   · [data-chars]                letras que giran en 3D (titular de portada)
 *   · [data-morph]                fuente variable: grosor, suavidad y espaciado cambian con el scroll
 *   · [data-scramble]             texto que se «descifra» al aparecer
 *   · [data-words]                párrafo cuyas palabras se iluminan al bajar
 *   · [data-fill]                 texto gigante en contorno que se rellena y se desplaza
 *
 *  Interacción
 *   · [data-reveal] [data-tilt] [data-spot] [data-magnetic] [data-count] [data-draw]
 *   · [data-hscroll] [data-parallax] [data-clip] [data-copy]
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const root = document.documentElement;
const $$ = <T extends HTMLElement = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll<T>(s)];

window.__scene = { name: 'hero', explode: 0, step: 'none' };

// ── Progreso de scroll → --p ────────────────────────────────────────────────
let ticking = false;
const setProgress = () => {
  const max = Math.max(1, root.scrollHeight - window.innerHeight);
  root.style.setProperty('--p', Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4));
  ticking = false;
};
window.addEventListener(
  'scroll',
  () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(setProgress);
    }
  },
  { passive: true },
);
window.addEventListener('resize', setProgress);
setProgress();

// ── Cabecera ────────────────────────────────────────────────────────────────
const hdr = document.querySelector<HTMLElement>('.hdr');
let lastY = window.scrollY;
window.addEventListener(
  'scroll',
  () => {
    const y = window.scrollY;
    if (hdr) {
      hdr.classList.toggle('scrolled', y > 24);
      if (Math.abs(y - lastY) > 6) hdr.classList.toggle('hide', y > lastY && y > 400 && !document.body.classList.contains('menu-open'));
    }
    lastY = y;
  },
  { passive: true },
);

// ── Utilidades de texto ─────────────────────────────────────────────────────
function splitWords(el: HTMLElement, cls = 'w') {
  const words: HTMLElement[] = [];
  const wrap = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const parts = (node.textContent || '').split(/(\s+)/);
      const frag = document.createDocumentFragment();
      for (const part of parts) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          frag.append(document.createTextNode(' '));
          continue;
        }
        const w = document.createElement('span');
        w.className = cls;
        const i = document.createElement('span');
        i.textContent = part;
        w.append(i);
        frag.append(w);
        words.push(i);
      }
      node.parentNode?.replaceChild(frag, node);
    } else if (node instanceof HTMLElement) {
      if (node.tagName === 'BR') return;
      if (node.matches('em, .remate, .hl')) {
        const w = document.createElement('span');
        w.className = cls;
        const i = document.createElement('span');
        node.replaceWith(w);
        i.append(node);
        w.append(i);
        words.push(i);
      } else {
        [...node.childNodes].forEach(wrap);
      }
    }
  };
  [...el.childNodes].forEach(wrap);
  return words;
}

function splitChars(el: HTMLElement) {
  const chars: HTMLElement[] = [];
  const wrap = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      for (const word of (node.textContent || '').split(/(\s+)/)) {
        if (!word) continue;
        if (/^\s+$/.test(word)) {
          frag.append(document.createTextNode(' '));
          continue;
        }
        const w = document.createElement('span');
        w.className = 'cw';
        for (const ch of word) {
          const c = document.createElement('span');
          c.className = 'ch';
          c.textContent = ch;
          w.append(c);
          chars.push(c);
        }
        frag.append(w);
      }
      node.parentNode?.replaceChild(frag, node);
    } else if (node instanceof HTMLElement) {
      if (node.tagName === 'BR') return;
      if (node.matches('em, .remate')) {
        node.classList.add('ch-block');
        chars.push(node);
        return;
      }
      [...node.childNodes].forEach(wrap);
    }
  };
  [...el.childNodes].forEach(wrap);
  return chars;
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/\\|';
function scramble(el: HTMLElement, duration = 900) {
  const final = el.dataset.text || el.textContent || '';
  el.dataset.text = final;
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const shown = Math.floor(final.length * t);
    let out = '';
    for (let i = 0; i < final.length; i++) {
      const c = final[i];
      out += i < shown || c === ' ' || c === '·' ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = out;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ── Colores del fondo por sección ───────────────────────────────────────────
const MOODS: Record<string, Record<string, string>> = {
  ember: { '--c1': '#d63a2f', '--c2': '#1e4fd6', '--c3': '#8c50e6', '--c4': '#e8923a', '--c5': '#2bb3c0', '--grid': '0.045' },
  violet: { '--c1': '#8c50e6', '--c2': '#d63a2f', '--c3': '#c045b8', '--c4': '#5c86f2', '--c5': '#e8923a', '--grid': '0.04' },
  blueprint: { '--c1': '#1e4fd6', '--c2': '#0e7490', '--c3': '#3b5bdb', '--c4': '#2bb3c0', '--c5': '#5c86f2', '--grid': '0.1' },
  ocean: { '--c1': '#2bb3c0', '--c2': '#1e4fd6', '--c3': '#6b4fd8', '--c4': '#0e7490', '--c5': '#d63a2f', '--grid': '0.05' },
  sunset: { '--c1': '#e8923a', '--c2': '#d63a2f', '--c3': '#c045b8', '--c4': '#8c50e6', '--c5': '#1e4fd6', '--grid': '0.04' },
};
const setMood = (m: string, instant = false) => {
  const v = MOODS[m];
  if (!v) return;
  if (instant || reduce) Object.entries(v).forEach(([k, val]) => root.style.setProperty(k, val));
  else gsap.to(root, { ...v, duration: 1.4, ease: 'power2.out', overwrite: 'auto' });
};
setMood('ember', true);

// Los tramos fijados se crean antes que el resto para que los demás disparadores cuenten con su espacio.
// ── Capítulo de despiece (fijado) ───────────────────────────────────────────
const chapter = document.querySelector<HTMLElement>('[data-explode]');
if (chapter) {
  const steps = $$('[data-step]', chapter);
  const bar = chapter.querySelector<HTMLElement>('[data-bar]');
  const setStep = (e: number) => {
    const n = steps.length;
    const idx = Math.min(n - 1, Math.floor(e * n * 0.999));
    steps.forEach((s, i) => s.classList.toggle('on', i === idx));
    steps.forEach((s, i) => s.classList.toggle('done', i < idx));
    window.__scene!.step = (steps[idx]?.dataset.step as never) ?? 'none';
    if (bar) bar.style.transform = `scaleY(${e})`;
  };
  ScrollTrigger.create({
    trigger: chapter,
    start: 'top top',
    end: () => `+=${window.innerHeight * (reduce ? 1.5 : 3.2)}`,
    pin: true,
    scrub: true,
    refreshPriority: 2,
    onUpdate: (self) => {
      window.__scene!.explode = self.progress;
      setStep(self.progress);
    },
    onToggle: (self) => {
      if (self.isActive) window.__scene!.name = 'explode';
    },
  });
  setStep(0);
}

// ── Carril horizontal de proyectos (escritorio) ─────────────────────────────
if (!reduce) {
  gsap.matchMedia().add('(min-width: 1100px)', () => {
    $$('[data-hscroll]').forEach((sec) => {
      const track = sec.querySelector<HTMLElement>('[data-track]');
      if (!track) return;
      const dist = () => Math.max(0, track.scrollWidth - sec.clientWidth);
      gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top 10%', end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1, refreshPriority: 1 },
      });
    });
  });
}

// ── Escena 3D por sección ───────────────────────────────────────────────────
$$('[data-scene]').forEach((sec) => {
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 55%',
    end: 'bottom 45%',
    onToggle: (self) => {
      if (self.isActive) window.__scene!.name = sec.dataset.scene!;
    },
  });
});
$$('[data-mood]').forEach((sec) => {
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 60%',
    end: 'bottom 40%',
    onToggle: (self) => self.isActive && setMood(sec.dataset.mood!),
  });
});

if (reduce) {
  $$('[data-reveal]').forEach((el) => el.classList.add('in'));
  $$('[data-words] .wd').forEach((el) => (el.style.opacity = '1'));
  $$('[data-count]').forEach((el) => (el.textContent = Number(el.dataset.count).toFixed(Number(el.dataset.dec || 0)).replace('.', el.dataset.sep || ',')));
} else {
  // ── Scroll suave ──────────────────────────────────────────────────────────
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$<HTMLAnchorElement>('a[href*="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const url = new URL(a.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      const target = document.querySelector(url.hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -90, duration: 1.6 });
      history.replaceState(null, '', url.hash);
    }),
  );

  // ── Titular de portada: letras que giran en 3D ────────────────────────────
  $$('[data-chars]').forEach((el) => {
    const chars = splitChars(el);
    gsap.set(el, { perspective: 800 });
    gsap.from(chars, {
      yPercent: 90,
      rotateX: -95,
      opacity: 0,
      transformOrigin: '50% 100%',
      duration: 1.2,
      ease: 'expo.out',
      stagger: 0.022,
      delay: Number(el.dataset.delay || 0.1),
    });
    // Al bajar, la portada se inclina y se aleja
    gsap.to(el, {
      yPercent: -18,
      rotateX: 18,
      opacity: 0.15,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 20%', end: 'bottom -40%', scrub: true },
    });
  });

  // ── Palabras que suben ────────────────────────────────────────────────────
  $$('[data-split]').forEach((el) => {
    const words = splitWords(el);
    gsap.set(words, { yPercent: 115, rotate: 4 });
    const play = () => gsap.to(words, { yPercent: 0, rotate: 0, duration: 1.15, ease: 'expo.out', stagger: 0.055, delay: Number(el.dataset.delay || 0) });
    if (el.dataset.split === 'load') play();
    else ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: play });
  });

  // ── Fuente variable que cambia con el scroll ──────────────────────────────
  $$('[data-morph]').forEach((el) => {
    gsap.fromTo(
      el,
      { '--wg': 140, '--sf': 0, '--ls': '0.05em', '--sk': '-8deg' },
      { '--wg': 460, '--sf': 100, '--ls': '-0.03em', '--sk': '0deg', ease: 'none', scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 38%', scrub: 0.5 } },
    );
  });

  // ── Texto que se descifra ─────────────────────────────────────────────────
  $$('[data-scramble]').forEach((el) => {
    el.dataset.text = el.textContent || '';
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => scramble(el) });
  });

  // ── Palabras que se iluminan (manifiesto) ─────────────────────────────────
  $$('[data-words]').forEach((el) => {
    const words = splitWords(el, 'wd');
    gsap.set(words, { opacity: 0.12 });
    gsap.to(words, {
      opacity: 1,
      stagger: 0.1,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 75%', end: 'bottom 45%', scrub: 0.6 },
    });
  });

  // ── Texto gigante: se desplaza y se rellena ───────────────────────────────
  $$('[data-fill]').forEach((el) => {
    gsap.fromTo(
      el,
      { '--fill': '0%', xPercent: 8 },
      { '--fill': '100%', xPercent: -38, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.4 } },
    );
  });

  // ── Bloques ───────────────────────────────────────────────────────────────
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 92%',
    once: true,
    onEnter: (els) => els.forEach((el, i) => setTimeout(() => el.classList.add('in'), i * 70)),
  });

  // ── Imágenes: se descubren con una cortinilla y hacen parallax ────────────
  $$('[data-clip]').forEach((el) => {
    gsap.fromTo(
      el,
      { clipPath: 'inset(18% 12% 18% 12% round 28px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 22px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 35%', scrub: 0.5 } },
    );
    const media = el.querySelector('img, video');
    if (media) gsap.fromTo(media, { scale: 1.25, yPercent: -6 }, { scale: 1.02, yPercent: 6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // ── Números que cuentan ───────────────────────────────────────────────────
  $$('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count);
    const dec = Number(el.dataset.dec || 0);
    const obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter: () =>
        gsap.to(obj, { v: end, duration: 1.8, ease: 'power3.out', onUpdate: () => (el.textContent = obj.v.toFixed(dec).replace('.', el.dataset.sep || ',')) }),
    });
  });

  // ── Línea que se dibuja ───────────────────────────────────────────────────
  $$('[data-draw]').forEach((el) => {
    gsap.fromTo(el, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top 70%', end: 'bottom 60%', scrub: 0.6 } });
  });

  // ── Parallax ──────────────────────────────────────────────────────────────
  $$('[data-parallax]').forEach((el) => {
    const s = Number(el.dataset.parallax);
    gsap.fromTo(el, { yPercent: s * 20 }, { yPercent: s * -20, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // ── Filas que se deslizan en horizontal con el scroll ──────────────────
  $$('[data-slide]').forEach((el) => {
    const d = Number(el.dataset.slide) * Math.min(40, window.innerWidth * 0.03);
    gsap.fromTo(el, { x: d }, { x: -d, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  });

  // ── Cinta inclinada por la velocidad ──────────────────────────────────────
  const tapes = $$('.marquee');
  if (tapes.length) {
    lenis.on('scroll', ({ velocity }: { velocity: number }) => {
      const skew = Math.max(-8, Math.min(8, velocity * 0.4));
      tapes.forEach((t) => t.style.setProperty('--skew', `${skew}deg`));
    });
  }

  if (fine) {
    $$('[data-tilt]').forEach((el) => {
      const max = Number(el.dataset.tilt || 8);
      el.style.transformStyle = 'preserve-3d';
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(el, { rotateY: x * max, rotateX: -y * max, transformPerspective: 900, duration: 0.6, ease: 'power3.out' });
        el.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
        el.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
      });
      el.addEventListener('pointerleave', () => gsap.to(el, { rotateY: 0, rotateX: 0, duration: 0.9, ease: 'elastic.out(1, 0.5)' }));
    });
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.4, ease: 'power3.out' });
      });
      el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' }));
    });
  }

  window.addEventListener('load', () => ScrollTrigger.refresh());
}

// ── Foco de luz en tarjetas ───────────────────────────────────────────────────
$$('[data-spot]').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});

// ── Vídeos: solo se reproducen cuando se ven ─────────────────────────────────
$$<HTMLVideoElement>('video[data-autoplay]').forEach((v) => {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => (en.isIntersecting && !reduce ? v.play().catch(() => {}) : v.pause())),
    { threshold: 0.25 },
  );
  io.observe(v);
});

// ── Copiar al portapapeles ────────────────────────────────────────────────────
$$<HTMLButtonElement>('[data-copy]').forEach((b) =>
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy || '');
      const label = b.querySelector('[data-copy-label]');
      if (label) {
        const prev = label.textContent;
        label.textContent = b.dataset.done || 'OK';
        setTimeout(() => (label.textContent = prev), 1800);
      }
    } catch {
      /* sin permiso: el correo sigue visible */
    }
  }),
);
