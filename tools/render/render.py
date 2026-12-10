"""
Renders de la galería y vídeo del reductor (mismo modelo que la web).

  python3 tools/render/render.py stills   → public/media/*.webp
  python3 tools/render/render.py video    → public/media/reductor.mp4 + póster

Necesita el estudio compilado y servido:
  npx vite build tools/render --outDir /tmp/render-dist --base ./
  python3 -m http.server 4330 --directory /tmp/render-dist
"""
import asyncio, base64, math, os, subprocess, sys, shutil, time
from playwright.async_api import async_playwright
from PIL import Image

URL = os.environ.get('RENDER_URL', 'http://127.0.0.1:4330/')
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MEDIA = os.path.join(ROOT, 'public', 'media')
FRAMES = '/tmp/rg-frames'

STILLS = [
    # nombre, ancho, alto, parámetros
    ('reductor-montado', 1600, 1000, dict(e=0, th=0.9, rx=-0.42, ry=-0.62, dist=770, ty=-6)),
    ('reductor-despiece', 1200, 1200, dict(e=1, th=0.9, rx=-0.36, ry=-0.78, dist=1420, ty=55)),
    ('reductor-plano', 1200, 1200, dict(e=0.47, th=0.9, bp=1, rx=-0.5, ry=0.62, dist=1180, ty=10)),
    ('engrane-helicoidal', 1600, 1000, dict(e=0.57, th=0.9, rx=-0.55, ry=2.7, dist=470, tx=121.5, ty=0, tz=-28, local=True, fov=30)),
]


def ease(t):
    return t * t * (3 - 2 * t)


def video_params(t, T):
    """Coreografía de un bucle de T segundos que empieza y acaba igual."""
    u = t / T
    # Despiece: 0–2,5 s montado · 2,5–6 s se abre · 6–8 s abierto (plano azul) · 8–11,5 s se cierra · resto montado
    if t < 2.5:
        e = 0
    elif t < 6:
        e = ease((t - 2.5) / 3.5)
    elif t < 8:
        e = 1
    elif t < 11.5:
        e = 1 - ease((t - 8) / 3.5)
    else:
        e = 0
    bp = 0.0
    if 6 <= t < 8:
        bp = math.sin((t - 6) / 2 * math.pi) * 0.85
    # Cámara: órbita suave cerrada (vuelve al mismo sitio)
    ry = -0.7 + 0.55 * math.sin(2 * math.pi * u)
    rx = -0.42 + 0.08 * math.sin(4 * math.pi * u)
    dist = 900 + 600 * e  # la cámara se aleja a medida que el conjunto se abre
    # Eje de entrada: 30π rad en el bucle → todos los ejes y jaulas vuelven a una posición idéntica
    th = 30 * math.pi * u
    hl = 'none'
    return dict(e=e, th=th, bp=bp, rx=rx, ry=ry, dist=dist, ty=85 * e, type='image/jpeg', q=0.93, hl=hl)


async def main(mode):
    os.makedirs(MEDIA, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome',
                                    args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': 1700, 'height': 1300})
        await pg.goto(URL, wait_until='networkidle')
        await pg.wait_for_function("document.title === 'ready'")

        async def shot(w, h, params):
            await pg.evaluate(f'R.setup({w},{h})')
            url = await pg.evaluate('(f) => R.frame(f)', params)
            return base64.b64decode(url.split(',', 1)[1])

        if mode == 'stills':
            for name, w, h, prm in STILLS:
                png = await shot(w, h, {**prm, 'type': 'image/png'})
                tmp = f'/tmp/{name}.png'
                open(tmp, 'wb').write(png)
                out = os.path.join(MEDIA, f'{name}.webp')
                Image.open(tmp).convert('RGB').save(out, 'WEBP', quality=84, method=6)
                print(name, os.path.getsize(out) // 1024, 'KB')

        if mode == 'video':
            T, FPS, W, H = 14.0, 30, 1280, 720
            n = int(T * FPS)
            shutil.rmtree(FRAMES, ignore_errors=True)
            os.makedirs(FRAMES)
            t0 = time.time()
            for i in range(n):
                jpg = await shot(W, H, video_params(i / FPS, T))
                open(f'{FRAMES}/f{i:04d}.jpg', 'wb').write(jpg)
                if i % 60 == 0:
                    print(f'{i}/{n}  {time.time() - t0:.0f}s', flush=True)
            mp4 = os.path.join(MEDIA, 'reductor.mp4')
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{FRAMES}/f%04d.jpg',
                            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', '-pix_fmt', 'yuv420p',
                            '-movflags', '+faststart', '-an', mp4], check=True)
            Image.open(f'{FRAMES}/f0000.jpg').save(os.path.join(MEDIA, 'reductor-poster.webp'), 'WEBP', quality=80, method=6)
            print('mp4', os.path.getsize(mp4) // 1024, 'KB')
        await b.close()

asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else 'stills'))
