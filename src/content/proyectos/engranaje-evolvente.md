---
title: 'Generador paramétrico de engranajes de evolvente'
summary: 'Código que genera el perfil real de un engranaje recto a partir de módulo, número de dientes y ángulo de presión, y lo convierte en plano vectorial y en modelo 3D que engrana.'
titleEn: 'Parametric involute spur gear generator'
summaryEn: 'Code that builds the true profile of a spur gear from module, tooth count and pressure angle, and turns it into a vector drawing and a meshing 3D model.'
code: P-01
year: '2026'
status: Terminado
role: Diseño y desarrollo
tools: [TypeScript, SVG, Three.js]
tags: [diseño de máquinas, engranajes, 3D]
metrics:
  - { k: 'Entradas', v: 'm · z · α' }
  - { k: 'Salidas', v: 'Plano + 3D' }
  - { k: 'Norma', v: 'ISO 53' }
featured: true
order: 1
---

## El problema

Dibujar un engranaje «a ojo» produce dientes que no engranan. El perfil correcto es una evolvente de círculo, y su posición depende del módulo, del número de dientes y del ángulo de presión.

## Qué he hecho

- Una función que calcula los radios primitivo, base, de cabeza y de pie y recorre cada flanco con la función evolvente, $\operatorname{inv}\alpha = \tan\alpha - \alpha$.
- La misma geometría alimenta dos salidas: el **plano vectorial** animado de la portada (con ejes, cotas y la convención de primer diedro) y el **modelo 3D** del fondo, donde tres ruedas de 24, 16 y 12 dientes engranan con la relación de transmisión correcta.
- El desfase angular entre ruedas se calcula para que los dientes encajen en la línea de centros, no se ajusta a mano.

La deducción completa, paso a paso, está en el blog: [El engranaje de la portada](/blog/engranaje-evolvente/).

## Siguiente paso

Llevar la rueda a SolidWorks y comparar la tensión en la base del diente calculada por Lewis y AGMA con la de un análisis por elementos finitos.
