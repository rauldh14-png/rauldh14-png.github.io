---
title: 'El engranaje de la portada: una evolvente dibujada con sus ecuaciones'
description: 'El engranaje de la cabecera no es un dibujo a mano alzada. Es un perfil de evolvente real calculado al compilar la web. Así se deduce, paso a paso.'
date: 2026-12-09
tags: [diseño de máquinas, engranajes, geometría]
---

El engranaje que aparece en la portada se genera con las ecuaciones reales de un dentado recto de perfil de evolvente. Estos son los datos y la deducción completa.

## Datos de partida

| Magnitud | Símbolo | Valor |
|---|---|---|
| Módulo | $m$ | 4 mm |
| Número de dientes | $z$ | 24 |
| Ángulo de presión | $\alpha$ | 20° |
| Altura de cabeza | $h_a$ | $1{,}00\,m$ |
| Altura de pie | $h_f$ | $1{,}25\,m$ |

## 1. Circunferencias características

El **radio primitivo** sale de la definición de módulo, $m = d/z$:

$$
r = \frac{m\,z}{2} = \frac{4 \cdot 24}{2} = 48\ \text{mm}
$$

El **radio base** es la proyección del primitivo según el ángulo de presión:

$$
r_b = r\cos\alpha = 48\cos 20^\circ = 48 \cdot 0{,}93969 = 45{,}105\ \text{mm}
$$

Los radios de **cabeza** y de **pie**:

$$
r_a = r + h_a = 48 + 4 = 52\ \text{mm}
$$

$$
r_f = r - h_f = 48 - 1{,}25 \cdot 4 = 48 - 5 = 43\ \text{mm}
$$

Como $r_f = 43 < r_b = 45{,}105$, el flanco tiene un tramo radial entre el pie y la circunferencia base; la evolvente solo existe a partir de $r_b$.

## 2. La evolvente de círculo

Es la curva que describe el extremo de un hilo tenso que se desenrolla de la circunferencia base. Con el parámetro $t$ (ángulo de desenrollado, en radianes):

$$
x(t) = r_b\left(\cos t + t\,\sin t\right), \qquad y(t) = r_b\left(\sin t - t\,\cos t\right)
$$

En coordenadas polares resulta más cómoda. Un punto de la evolvente a radio $\rho \ge r_b$ tiene un ángulo de presión local

$$
\alpha_\rho = \arccos\frac{r_b}{\rho}
$$

y un ángulo polar igual a la **función evolvente**:

$$
\theta(\rho) = \operatorname{inv}\alpha_\rho = \tan\alpha_\rho - \alpha_\rho
$$

## 3. Espesor del diente

En la circunferencia primitiva el espesor es la mitad del paso:

$$
s = \frac{p}{2} = \frac{\pi m}{2} = \frac{\pi \cdot 4}{2} = 6{,}283\ \text{mm}
$$

que, en ángulo, equivale a una semiamplitud

$$
\frac{s}{2r} = \frac{\pi}{2z} = \frac{\pi}{48} = 0{,}06545\ \text{rad}
$$

## 4. Posición de cada flanco

Tomando el eje del diente como origen angular, cada flanco se coloca de modo que a radio $r$ quede a $\pm\pi/(2z)$. Para cualquier radio $\rho$ entre $r_b$ y $r_a$:

$$
\varphi(\rho) = \pm\left[\frac{\pi}{2z} + \operatorname{inv}\alpha - \operatorname{inv}\alpha_\rho\right]
$$

Comprobación en el primitivo ($\rho = r$, luego $\alpha_\rho = \alpha$): los dos términos de evolvente se anulan y queda $\varphi = \pm\pi/(2z)$, como debe.

Con $\alpha = 20^\circ = 0{,}349066$ rad:

$$
\operatorname{inv}20^\circ = \tan 0{,}349066 - 0{,}349066 = 0{,}363970 - 0{,}349066 = 0{,}014904
$$

En la cabeza ($\rho = r_a = 52$ mm):

$$
\alpha_a = \arccos\frac{45{,}105}{52} = \arccos 0{,}86741 = 0{,}52083\ \text{rad} \;(29{,}84^\circ)
$$

$$
\operatorname{inv}\alpha_a = \tan 0{,}52083 - 0{,}52083 = 0{,}57366 - 0{,}52083 = 0{,}05283
$$

$$
\varphi_a = \frac{\pi}{48} + 0{,}014904 - 0{,}05283 = 0{,}06545 + 0{,}014904 - 0{,}05283 = 0{,}02752\ \text{rad}
$$

El espesor en la cabeza es entonces $s_a = 2\,r_a\,\varphi_a = 2 \cdot 52 \cdot 0{,}02752 = 2{,}86$ mm, mayor que el mínimo habitual de $0{,}25\,m = 1$ mm: el diente no queda en punta.

## 5. Cómo se dibuja

El componente que genera la portada recorre, para cada uno de los 24 dientes, los radios de $r_b$ a $r_a$ en pequeños incrementos, calcula $\varphi(\rho)$ en los dos flancos, une las cabezas con un arco de $r_a$ y los pies con arcos de $r_f$. El resultado es un único trazado vectorial que el navegador anima línea a línea.

Las cotas azules y los ejes rojos en trazo y punto siguen la convención de un plano: no decoran, informan.
