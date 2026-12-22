import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HD = os.path.join(ROOT, 'assets', 'portraits_hd')

FACES = {
    'aren': {'el': (94, 102), 'er': (130, 100), 'm': (117, 133), 'mw': 22},
    'brann': {'el': (130, 92), 'er': (165, 93), 'm': (150, 133), 'mw': 24, 'beard': True},
    'sef': {'el': (93, 107), 'er': (130, 104), 'm': (112, 139), 'mw': 20},
    'mira': {'el': (123, 92), 'er': (157, 92), 'm': (138, 118), 'mw': 14},
    'kael': {'el': (139, 105), 'er': (172, 108), 'm': (155, 137), 'mw': 26, 'open': (142, 131, 168, 143)},
    'tova': {'el': (99, 91), 'er': (129, 89), 'm': (119, 124), 'mw': 30, 'open': (104, 116, 135, 132)},
    'lyra': {'el': (97, 99), 'er': (133, 97), 'm': (114, 128), 'mw': 16},
    'caelum': {'el': (93, 98), 'er': (127, 97), 'm': (109, 131), 'mw': 22, 'beard': True},
    'edda': {'el': (97, 93), 'er': (130, 93), 'm': (114, 126), 'mw': 24},
    'oswin': {'el': (97, 86), 'er': (127, 85), 'm': (112, 120), 'mw': 26, 'beard': True},
    'caelum_herald': None,
    'pino': None,
    'varrick': None,
}

EXPRS = ['joy', 'anger', 'fear', 'pain', 'sad', 'surprised']


def warp(img, pts):
    a = np.asarray(img).astype(np.float32)
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dx = np.zeros((h, w), np.float32)
    dy = np.zeros((h, w), np.float32)
    for (cx, cy, mx, my, sig) in pts:
        g = np.exp(-((xx - cx - mx) ** 2 + (yy - cy - my) ** 2) / (2.0 * sig * sig))
        dx += mx * g
        dy += my * g
    sx = np.clip(xx - dx, 0, w - 1.001)
    sy = np.clip(yy - dy, 0, h - 1.001)
    x0 = np.floor(sx).astype(np.int32)
    y0 = np.floor(sy).astype(np.int32)
    fx = (sx - x0)[..., None]
    fy = (sy - y0)[..., None]
    c00 = a[y0, x0]
    c10 = a[y0, x0 + 1]
    c01 = a[y0 + 1, x0]
    c11 = a[y0 + 1, x0 + 1]
    out = c00 * (1 - fx) * (1 - fy) + c10 * fx * (1 - fy) + c01 * (1 - fx) * fy + c11 * fx * fy
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def geo(f):
    el = np.array(f['el'], np.float32)
    er = np.array(f['er'], np.float32)
    m = np.array(f['m'], np.float32)
    k = float(np.linalg.norm(er - el)) / 36.0
    return el, er, m, k


def points(f, kind):
    el, er, m, k = geo(f)
    mid = (el + er) / 2.0
    mw = f['mw'] / 2.0
    ml = m + np.array([-mw, 0])
    mr = m + np.array([mw, 0])
    pts = []

    def add(p, d, s):
        pts.append((float(p[0]), float(p[1]), float(d[0] * k), float(d[1] * k), float(s * k)))
    brow = lambda e, side: e + np.array([side * 5.0 * k, -10.0 * k])
    for e, side in ((el, -1), (er, 1)):
        inner = e + np.array([-side * 4.0 * k, -9.5 * k])
        outer = e + np.array([side * 7.0 * k, -9.0 * k])
        up = e + np.array([0, -3.5 * k])
        lo = e + np.array([0, 4.0 * k])
        if kind == 'joy':
            add(lo, (0, -2.4), 3.2)
            add(brow(e, side), (0, -1.6), 6)
        elif kind == 'anger':
            add(inner, (-side * 1.6, 3.6), 3.6)
            add(outer, (side * 0.4, -1.4), 3.6)
            add(up, (0, 1.8), 3.0)
        elif kind == 'fear':
            add(inner, (side * 0.6, -3.8), 3.8)
            add(outer, (0, -1.0), 4)
            add(up, (0, -1.8), 2.8)
            add(lo, (0, 1.2), 2.8)
        elif kind == 'pain':
            add(inner, (-side * 1.2, -2.6), 3.6)
            add(outer, (0, 1.6), 3.6)
            add(up, (0, 2.6), 3.0)
            add(lo, (0, -1.8), 3.0)
        elif kind == 'sad':
            add(inner, (side * 0.4, -3.2), 3.8)
            add(outer, (0, 1.4), 3.8)
            add(up, (0, 1.0), 3.0)
        elif kind == 'surprised':
            add(inner, (0, -4.0), 4.2)
            add(outer, (0, -3.0), 4.2)
            add(up, (0, -2.0), 2.8)
            add(lo, (0, 1.2), 2.8)
    if kind == 'joy':
        add(ml, (-1.4, -2.8), 4.2)
        add(mr, (1.4, -2.8), 4.2)
        add(m, (0, -0.6), 4.5)
    elif kind == 'anger':
        add(ml, (1.2, 2.2), 4.0)
        add(mr, (-1.2, 2.2), 4.0)
    elif kind == 'fear':
        add(ml, (1.4, 1.6), 4.0)
        add(mr, (-1.4, 1.6), 4.0)
        add(m, (0, 0.8), 4.0)
    elif kind == 'pain':
        add(ml, (-1.4, 2.4), 4.0)
        add(mr, (1.4, 2.4), 4.0)
    elif kind == 'sad':
        add(ml, (0.6, 2.4), 4.0)
        add(mr, (-0.6, 2.4), 4.0)
    elif kind == 'surprised':
        add(m, (0, 1.2), 5.0)
    return pts


def face_mask(size, f, grow=1.0):
    el, er, m, k = geo(f)
    mid = (el + er) / 2.0
    cx = float(mid[0])
    cy = float((mid[1] + m[1]) / 2.0)
    rx = 30.0 * k * grow
    ry = 40.0 * k * grow
    mk = Image.new('L', size, 0)
    d = ImageDraw.Draw(mk)
    d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=255)
    return mk.filter(ImageFilter.GaussianBlur(6 * k))


def tint(img, mask, col, amt, mode='mix'):
    a = np.asarray(img).astype(np.float32)
    mk = np.asarray(mask).astype(np.float32)[..., None] / 255.0 * amt
    c = np.array(col, np.float32)
    if mode == 'mul':
        out = a * (1 - mk) + (a * c / 255.0) * mk
    else:
        out = a * (1 - mk) + c * mk
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def close_mouth(img, f, kind):
    if 'open' not in f:
        return img
    x0, y0, x1, y1 = f['open']
    a = np.asarray(img).astype(np.float32).copy()
    pad = 4
    ring = np.concatenate([a[y0 - pad:y0 - 1, x0:x1].reshape(-1, 3), a[y1 + 1:y1 + pad, x0:x1].reshape(-1, 3)])
    skin = np.median(ring, axis=0)
    top = a[y0 - pad:y0 - 1, x0:x1].reshape(-1, 3).mean(axis=0)
    bot = a[y1 + 1:y1 + pad, x0:x1].reshape(-1, 3).mean(axis=0)
    cx = (x0 + x1) / 2.0
    cy = (y0 + y1) / 2.0
    rx = (x1 - x0) / 2.0 + 1.5
    ry = (y1 - y0) / 2.0 + 1.5
    for y in range(y0 - 2, y1 + 3):
        t = (y - (y0 - 2)) / max(1.0, (y1 + 2) - (y0 - 2))
        base = top * (1 - t) + bot * t
        for x in range(x0 - 2, x1 + 3):
            d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            if d <= 1.0:
                a[y, x] = base * 0.7 + skin * 0.3
            elif d <= 1.35:
                w = (1.35 - d) / 0.35
                a[y, x] = a[y, x] * (1 - w) + (base * 0.7 + skin * 0.3) * w
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    lip = tuple(int(v) for v in (skin * 0.45))
    lip2 = tuple(int(v) for v in (skin * 0.7))
    w2 = (x1 - x0) * 0.32
    if kind in ('anger', 'pain'):
        pts = [(cx - w2, cy + 1), (cx - w2 * 0.3, cy - 0.5), (cx + w2 * 0.3, cy - 0.5), (cx + w2, cy + 1)]
    elif kind in ('fear', 'sad'):
        pts = [(cx - w2, cy + 2), (cx - w2 * 0.4, cy - 0.5), (cx + w2 * 0.4, cy - 0.5), (cx + w2, cy + 2)]
    else:
        pts = [(cx - w2, cy - 1), (cx, cy + 1), (cx + w2, cy - 1)]
    d.line(pts, fill=lip, width=2)
    d.line([(p[0], p[1] + 2) for p in pts[1:-1]], fill=lip2, width=1)
    return im


def pixel_drop(d, x, y, s, col=(150, 210, 255)):
    hi = (240, 250, 255)
    ink = (30, 40, 80)
    pts = [(x, y - 3 * s), (x + 2 * s, y + s), (x, y + 2.4 * s), (x - 2 * s, y + s)]
    d.polygon(pts, fill=col, outline=ink)
    d.rectangle((x - s * 0.8, y, x - s * 0.2, y + s * 0.6), fill=hi)


def vein(d, x, y, s, col=(235, 45, 60)):
    import math
    for ox, oy in ((1, 1), (-1, 1), (-1, -1), (1, -1)):
        cx = x + ox * 3.6 * s
        cy = y + oy * 3.6 * s
        mid = math.atan2(-oy, -ox)
        pts = []
        for i in range(9):
            a = mid + (i / 8.0 - 0.5) * 1.5
            pts.append((cx + math.cos(a) * 3.3 * s, cy + math.sin(a) * 3.3 * s))
        d.line(pts, fill=(60, 0, 12), width=int(1.6 * s) + 3, joint='curve')
        d.line(pts, fill=col, width=int(1.6 * s), joint='curve')


def sparkle(d, x, y, s, col=(255, 240, 170)):
    d.polygon([(x, y - 4 * s), (x + s, y - s), (x + 4 * s, y), (x + s, y + s), (x, y + 4 * s), (x - s, y + s), (x - 4 * s, y), (x - s, y - s)], fill=col, outline=(120, 80, 20))


def gloom(img, f):
    el, er, m, k = geo(f)
    a = np.asarray(img).astype(np.float32).copy()
    x0 = int(el[0] - 12 * k)
    x1 = int(er[0] + 12 * k)
    y0 = int(el[1] - 32 * k)
    y1 = int(el[1] - 9 * k)
    for x in range(max(0, x0), min(255, x1), 4):
        for y in range(max(0, y0), max(0, y1)):
            t = 1.0 - (y - y0) / max(1, (y1 - y0))
            a[y, x:x + 2] = a[y, x:x + 2] * (1 - 0.45 * t) + np.array([60, 50, 140], np.float32) * 0.45 * t
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def build(cid, f, kind):
    src = Image.open(os.path.join(HD, cid, 'neutral.png')).convert('RGB')
    el, er, m, k = geo(f)
    im = close_mouth(src, f, kind) if kind in ('anger', 'fear', 'pain', 'sad') else src
    im = warp(im, points(f, kind))
    size = im.size
    fm = face_mask(size, f)
    s = max(2.0, k * 2.6)
    if kind == 'joy':
        im = tint(im, fm, (255, 236, 200), 0.06)
        ck = Image.new('L', size, 0)
        cd = ImageDraw.Draw(ck)
        for e, side in ((el, -1), (er, 1)):
            cx = e[0] + side * 3 * k
            cy = e[1] + 11 * k
            cd.ellipse((cx - 7 * k, cy - 3.2 * k, cx + 7 * k, cy + 3.2 * k), fill=255)
        ck = ck.filter(ImageFilter.GaussianBlur(2.2 * k))
        im = tint(im, ck, (255, 110, 130), 0.42)
        d = ImageDraw.Draw(im)
        sparkle(d, er[0] + 30 * k, el[1] - 26 * k, s)
        sparkle(d, el[0] - 26 * k, el[1] - 20 * k, s * 0.7)
    elif kind == 'anger':
        up = Image.new('L', size, 0)
        ud = ImageDraw.Draw(up)
        top = el[1] - 34 * k
        for y in range(int(top), int(el[1] + 2 * k)):
            t = (y - top) / max(1.0, (el[1] + 2 * k - top))
            ud.line((0, y, 255, y), fill=int(255 * (0.25 + 0.75 * t) if t < 0.85 else 255 * (1 - (t - 0.85) / 0.15)))
        up = Image.fromarray((np.asarray(up).astype(np.float32) * np.asarray(face_mask(size, f, 1.15)).astype(np.float32) / 255.0).astype(np.uint8))
        im = tint(im, up, (120, 20, 40), 0.42, 'mix')
        im = tint(im, fm, (255, 170, 160), 0.85, 'mul')
        d = ImageDraw.Draw(im)
        vein(d, min(size[0] - 22, er[0] + 46 * k), max(20, el[1] - 52 * k), s * 1.3)
    elif kind == 'fear':
        im = tint(im, face_mask(size, f, 1.1), (170, 190, 255), 0.85, 'mul')
        im = tint(im, fm, (200, 215, 255), 0.12)
        im = gloom(im, f)
        d = ImageDraw.Draw(im)
        pixel_drop(d, er[0] + 22 * k, el[1] - 14 * k, s)
        pixel_drop(d, el[0] - 20 * k, el[1] - 4 * k, s * 0.8)
    elif kind == 'pain':
        im = tint(im, fm, (255, 200, 190), 0.9, 'mul')
        ck = Image.new('L', size, 0)
        cd = ImageDraw.Draw(ck)
        cd.ellipse((el[0] - 8 * k, el[1] + 6 * k, el[0] + 6 * k, el[1] + 13 * k), fill=255)
        ck = ck.filter(ImageFilter.GaussianBlur(2.5 * k))
        im = tint(im, ck, (230, 90, 110), 0.25)
        d = ImageDraw.Draw(im)
        pixel_drop(d, er[0] + 20 * k, el[1] - 12 * k, s)
        pixel_drop(d, er[0] + 26 * k, el[1] + 4 * k, s * 0.75)
        for i in range(3):
            x = el[0] - 24 * k
            y = el[1] - 18 * k + i * 7 * k
            d.line((x, y, x - 7 * k, y - 2 * k), fill=(255, 255, 255), width=max(1, int(1.4 * k)))
    elif kind == 'sad':
        im = tint(im, fm, (190, 205, 245), 0.9, 'mul')
        d = ImageDraw.Draw(im)
        tx = er[0] - 1 * k
        ty = er[1] + 6 * k
        d.line((tx, ty, tx - 0.5 * k, ty + 10 * k), fill=(170, 220, 255), width=max(2, int(2 * k)))
        pixel_drop(d, tx - 0.5 * k, ty + 13 * k, s * 0.8, (170, 220, 255))
    elif kind == 'surprised':
        d = ImageDraw.Draw(im)
        x = er[0] + 28 * k
        y = el[1] - 30 * k
        d.rectangle((x - 2.2 * s, y - 9 * s, x + 2.2 * s, y + 3 * s), fill=(255, 230, 120), outline=(90, 40, 10))
        d.rectangle((x - 2.2 * s, y + 5 * s, x + 2.2 * s, y + 9 * s), fill=(255, 230, 120), outline=(90, 40, 10))
    return im


def main():
    only = sys.argv[1:]
    for cid, f in FACES.items():
        if f is None or (only and cid not in only):
            continue
        for kind in EXPRS:
            out = build(cid, f, kind)
            out.save(os.path.join(HD, cid, kind + '.png'))
        print(cid)


if __name__ == '__main__':
    main()
