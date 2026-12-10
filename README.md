# RG · Raúl González — portfolio de ingeniería mecánica

Web personal: portfolio, blog, competencias y CV en español e inglés.

- **Framework:** Astro 7 (estático, sin servidor) · marca RG en versión nocturna (tinta `#141312`, papel `#EEE9DF`, rojo `#D63A2F`, azul `#1E4FD6`; Fraunces, Inter Tight y JetBrains Mono).
- **Efectos (v3):**
  - **Escena 3D en tiempo real (Three.js):** un reductor de dos etapas con engranajes helicoidales de evolvente real (72 piezas: carcasa partida, tapas, 34 tornillos, ejes, 6 rodamientos con sus bolas y 4 engranajes) que gira con su relación de transmisión (i = 7,5). Piezas sueltas (tuercas, tornillos, muelles, rodamientos, piñones) flotan por toda la web.
  - **Capítulo de despiece:** la sección queda fijada y el reductor se desmonta paso a paso al bajar, resaltando la pieza de cada paso.
  - **Cada sección cambia la escena** (posición, giro, despiece y modo «plano azul») y la paleta del fondo.
  - **Tipografía:** titular de portada letra a letra en 3D, títulos cuya fuente variable gana grosor y se aprieta al bajar, etiquetas que se «descifran», manifiesto que se ilumina palabra a palabra y un texto gigante que se rellena de color.
  - **Galería:** vídeo en bucle y renders generados con el mismo modelo, con cortinilla y parallax.
  - Todo se desactiva si el sistema pide reducir el movimiento.
- **Hosting:** GitHub Pages con despliegue automático (GitHub Actions). Gratis.

```
src/data/site.ts            ← TODOS los datos (nombre, foto, enlaces, tarjeta, competencias, trayectoria) en ES y EN. Empieza aquí.
src/i18n/home.ts            ← textos de la portada en español e inglés
src/scripts/assembly.ts     ← modelo 3D del reductor y de las piezas sueltas
src/scripts/scene3d.ts      ← escena 3D: plano de cámara por sección (Three.js)
src/scripts/motion.ts       ← animaciones y scroll suave (GSAP + Lenis)
src/content/blog/*.md       ← una entrada de blog por archivo (draft: true = no se publica)
src/content/proyectos/*.md  ← un proyecto por archivo
tools/render/               ← estudio de render: fotos y vídeo de la galería a partir del mismo modelo
public/media/               ← imágenes y vídeo de la galería
src/pages/                  ← páginas (inicio, proyectos, blog, competencias, sobre-mi, contacto, cv, ahora)
.github/workflows/deploy.yml← compila y publica dist/ (push a main y botón manual)
```

---

## 1 · Publicarlo en GitHub

Necesitas tu **nombre de usuario** de GitHub; en los pasos lo llamo `USUARIO`.

1. **Crea el repositorio** `USUARIO.github.io` (exactamente así) en <https://github.com/new>. Con GitHub Pages gratuito, el repositorio es **público**: no subas nada privado.
2. **Sube el código** (desde esta carpeta):
   ```bash
   git init && git add . && git commit -m "Primera versión"
   git branch -M main
   git remote add origin https://github.com/USUARIO/USUARIO.github.io.git
   git push -u origin main
   ```
3. En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. **Settings → Secrets and variables → Actions → Variables → New variable**: `SITE_URL` = `https://USUARIO.github.io` (luego la cambiarás por el `.dev`).
5. Pestaña **Actions** → «Desplegar web» → *Run workflow*. En 1–2 minutos la web está en `https://USUARIO.github.io`.

## 2 · Pasar de `.github.io` a tu dominio `.dev`

1. Compra el dominio (p. ej. `raulgonzalez.dev`) en un registrador sin sobreprecio: **Cloudflare Registrar**, Porkbun o Namecheap. Un `.dev` cuesta del orden de 10–15 € al año.
2. En el DNS del dominio crea:
   | Tipo | Nombre | Valor |
   |---|---|---|
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | AAAA | `@` | `2606:50c0:8000::153` (y `8001`, `8002`, `8003`) |
   | CNAME | `www` | `USUARIO.github.io` |
   Si usas Cloudflare, deja estos registros en **«DNS only»** (nube gris) al principio para que GitHub emita el certificado.
3. **Settings → Pages → Custom domain** → escribe `raulgonzalez.dev` → *Save* → marca **Enforce HTTPS** cuando aparezca (los `.dev` solo funcionan con HTTPS; GitHub lo gestiona solo).
4. **Verifica el dominio** en tu cuenta (*Settings de tu perfil → Pages → Add a domain*) para que nadie pueda secuestrarlo.
5. Cambia la variable `SITE_URL` a `https://raulgonzalez.dev` y relanza el workflow. `USUARIO.github.io` redirige solo al dominio nuevo.

## 3 · Editar contenido

- **Foto de perfil:** copia tu foto a `public/foto.jpg` (cuadrada, mínimo 600 × 600 px) y en `src/data/site.ts` pon `photo: '/foto.jpg'`. Se muestra en blanco y negro con un anillo de color y pasa a color al pasar el ratón.
- Datos personales, enlaces (LinkedIn, GitHub), filas de la tarjeta, competencias y trayectoria: **`src/data/site.ts`** (busca `⟶ REVISAR`). Cada texto tiene su versión `es` y `en`.
- Portada en inglés: `/en/`; CV en inglés: `/en/cv/`. Las banderas de la cabecera cambian de idioma.
- Nueva entrada: copia un `.md` de `src/content/blog/`, cambia el *frontmatter* y escribe. Admite ecuaciones LaTeX (`$…$` y `$$…$$`).
- Nuevo proyecto: igual en `src/content/proyectos/`. `featured: true` lo lleva a la portada.
- **Renders y fotos de diseño 3D:** copia la imagen a `public/media/` (WebP o JPG, unos 1600 px de ancho) y añade una entrada en `gallery` dentro de `src/data/site.ts` (`wide: true` la hace ocupar dos columnas). El vídeo de la galería es `reel`.
- **Servicios, herramientas, puesto de trabajo y «lo que busco»:** también en `src/data/site.ts` (`services`, `stack`, `workstation`, `lookingFor`).
- **Volver a generar los renders y el vídeo del reductor** (si cambias el modelo):
  ```bash
  npx vite build tools/render --outDir /tmp/render-dist --base ./
  python3 -m http.server 4330 --directory /tmp/render-dist &
  python3 tools/render/render.py stills   # 4 imágenes
  python3 tools/render/render.py video    # MP4 de 14 s en bucle (necesita ffmpeg)
  ```

## 4 · Trabajar en local

Instala **Node.js 24 LTS** y:
```bash
npm install
npm run dev          # http://localhost:4321  (los borradores también se ven)
npm run build        # genera dist/
```
