---
title: 'Esta web: diseño, 3D y despliegue automático'
summary: 'Sitio estático hecho a medida con Astro, animaciones ligadas al scroll, escena 3D en tiempo real y publicación automática con GitHub Actions.'
titleEn: 'This website: design, 3D and automated deployment'
summaryEn: 'A custom static site built with Astro, scroll-driven animations, a real-time 3D scene and automatic publishing with GitHub Actions.'
code: P-04
year: '2026'
status: Terminado
role: Diseño y desarrollo
tools: [Astro, Three.js, GSAP, GitHub Actions]
tags: [web, 3D]
metrics:
  - { k: 'Servidor', v: 'Ninguno' }
  - { k: 'Despliegue', v: 'Automático' }
featured: true
order: 4
---

## Objetivo

Un portfolio que se comporte como un plano técnico: tipografía editorial, piezas dibujadas con sus ecuaciones reales y nada de plantillas.

## Cómo está hecho

- **Astro** genera páginas estáticas: sin servidor, rápidas y fáciles de mantener. Las entradas del blog son archivos Markdown con ecuaciones LaTeX.
- **Three.js** dibuja en tiempo real los engranajes del fondo, que giran y se separan en vista explosionada al hacer scroll.
- **GSAP** y **Lenis** controlan las animaciones y el desplazamiento suave, y se desactivan si el sistema pide reducir el movimiento.
- **GitHub Actions** compila y publica cada cambio en GitHub Pages.
