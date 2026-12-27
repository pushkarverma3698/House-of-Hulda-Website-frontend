"""Build the scroll film's assets from the two master clips.

    python3 -m venv /tmp/v && /tmp/v/bin/pip install opencv-python-headless numpy
    /tmp/v/bin/python scripts/film/build_film.py

Writes public/film-v3/{portrait,landscape}/:
  NNN.webp   120 key frames (every 2nd frame of the 240-frame master)
  flow.webp  one lossless atlas holding the motion between each pair of key
             frames, so the shader can synthesise every in-between position
  mask.webp  for the last frame only: R = sky, G = lamp-lit surfaces, B = panes

The directory is served immutable for a year. If any output changes, bump the
directory name here, in lib/film/film.ts, next.config.mjs and amplify.yml.
"""
import os
import subprocess
import sys
import tempfile

import cv2
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'film-v3')
FLOW_RANGE = 128.0  # px at source scale; mirrored in lib/film/film.ts
COLS = 10

VARIANTS = {
    'portrait': dict(
        src='master_mobile_test.mp4', tile=(45, 80), quality=74,
        lit=[[(0, 63.5), (10, 64), (28, 65), (48, 66.5), (69, 67.5), (69.5, 88),
              (49, 85), (28, 82.5), (11, 80), (0, 78.5)],
             [(36, 88), (49, 90), (49, 100), (35, 100)]],
        panes=[[(50.5, 68.3), (57, 68.8), (57, 73), (50.5, 72.6)],
               [(14.5, 66), (24.5, 66.5), (24.5, 76.5), (14.5, 74.5)]],
        horizon=(0.20, 0.36)),
    'landscape': dict(
        src='master_scroll_test.mp4', tile=(80, 45), quality=80,
        lit=[[(31, 60), (39, 62), (56, 66), (56.3, 88), (49, 85), (38.5, 79), (31, 75.5)],
             [(45.5, 87), (49.5, 88), (49.5, 100), (45.5, 100)]],
        panes=[[(50.6, 66.3), (52.8, 66.6), (52.8, 70.5), (50.6, 70)],
               [(40, 64.5), (43.5, 65), (43.5, 75), (40, 73.5)],
               [(34, 78.6), (36.1, 79), (36.1, 83.6), (34, 83.2)]],
        horizon=(0.12, 0.38)),
}


def warp(img, mx, my):
    return cv2.remap(img, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def mid_flow(a, b):
    """Motion a->b in source px, indexed by where each point is HALFWAY."""
    ga, gb = (cv2.cvtColor(cv2.resize(x, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA),
                           cv2.COLOR_BGR2GRAY) for x in (a, b))
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    dis.setFinestScale(0)
    fwd, bwd = dis.calc(ga, gb, None), dis.calc(gb, ga, None)
    h, w = fwd.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    m = (fwd - bwd) / 2
    for _ in range(5):
        m = .5 * (warp(fwd, xx - m[..., 0] / 2, yy - m[..., 1] / 2)
                  - warp(bwd, xx + m[..., 0] / 2, yy + m[..., 1] / 2))
    return m * 2


def webp(png, dst, *args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', png, '-c:v', 'libwebp',
                    '-compression_level', '6', *args, dst], check=True)


def polys(shapes, w, h, blur):
    m = np.zeros((h, w), np.float32)
    for s in shapes:
        cv2.fillPoly(m, [np.array([(x * w / 100, y * h / 100) for x, y in s], np.int32)], 1.0)
    return cv2.GaussianBlur(m, (0, 0), blur)


def build(name, v):
    out = os.path.join(OUT, name)
    os.makedirs(out, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(ROOT, 'public/videos', v['src']),
                        f'{tmp}/%03d.png'], check=True)
        keys = [f'{tmp}/{i:03d}.png' for i in range(1, 241, 2)]
        for i, k in enumerate(keys):
            webp(k, f'{out}/{i:03d}.webp', '-quality', str(v['quality']), '-preset', 'photo')

        tw, th = v['tile']
        rows = -(-len(keys) // COLS)
        atlas = np.full((rows * th, COLS * tw, 3), 128, np.uint8)
        imgs = [cv2.imread(k) for k in keys]
        for i in range(len(keys) - 1):
            m = cv2.resize(mid_flow(imgs[i], imgs[i + 1]), (tw, th), interpolation=cv2.INTER_AREA)
            q = np.clip(np.round(m / FLOW_RANGE * 127) + 128, 1, 255).astype(np.uint8)
            y, x = (i // COLS) * th, (i % COLS) * tw
            atlas[y:y + th, x:x + tw, 2] = q[..., 0]  # R = dx
            atlas[y:y + th, x:x + tw, 1] = q[..., 1]  # G = dy
        cv2.imwrite(f'{tmp}/flow.png', atlas)
        webp(f'{tmp}/flow.png', f'{out}/flow.webp', '-lossless', '1')

        last = imgs[-1]
        h, w = last.shape[:2]
        lum = cv2.cvtColor(last, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
        y = np.linspace(0, 1, h, dtype=np.float32)[:, None]
        top, bot = v['horizon']
        step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
        sky = step(.52, .70, lum) * (1 - step(top, bot, y))
        lit = polys(v['lit'], w, h, w * .008) * .85 + polys(v['lit'], w, h, w * .07) * .30
        panes = polys(v['panes'], w, h, w * .004)
        mask = np.clip(np.dstack([panes, lit, sky]) * 255, 0, 255).astype(np.uint8)
        cv2.imwrite(f'{tmp}/mask.png', cv2.resize(mask, (w // 2, h // 2), interpolation=cv2.INTER_AREA))
        webp(f'{tmp}/mask.png', f'{out}/mask.webp', '-quality', '86')
    size = sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out))
    print(name, len(keys), 'key frames', f'{size / 1e6:.2f} MB',
          'flow', os.path.getsize(f'{out}/flow.webp') // 1024, 'KB')


if __name__ == '__main__':
    for n in sys.argv[1:] or VARIANTS:
        build(n, VARIANTS[n])
