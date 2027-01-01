import sys, os, math, json, argparse
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
POSE = {'guarda': ((60, 82), (36, 55.4)), 'corte1': ((68, 49.6), (99, 34)), 'corte2': ((48.5, 69.6), (23, 42.4)), 'golpe': ((35, 71), (1.6, 58.4)), 'corte3': ((51, 100), (14, 117)), 'magia1': ((58.6, 74.6), (56.4, 38)), 'magia2': ((68, 49.6), (99, 34)), 'magia3': ((98.8, 83.2), (123, 55)), 'giro': ((57.6, 62), (85, 37)), 'salto': ((65, 49), (95.5, 33)), 'dano': ((51, 81.6), (29.6, 55)), 'derrota': ((45, 90.4), (45, 122)), 'vitoria': ((51, 61.4), (51, 32.4))}
CLIP = {'golpe': -4, 'dano': -9, 'magia3': -9}
PPU = 4
OURO = [[255, 206, 84], [255, 238, 170], [255, 255, 255]]
ACO = [[170, 186, 214], [214, 226, 242], [255, 255, 255]]
SWORDS = {
    'vigilia_1': (31, [[150, 128, 112], [190, 170, 150], [226, 212, 196]]),
    'vigilia_2': (35, [[200, 176, 120], [232, 214, 170], [255, 246, 222]]),
    'vigilia_3': (39, [[120, 196, 220], [186, 232, 242], [255, 255, 255]]),
    'vigilia_4': (38, OURO), 'vigilia_5': (41, OURO), 'vigilia_6': (44, OURO),
    'espada_treino': (28, [[190, 146, 96], [222, 186, 140], [246, 224, 190]]),
    'espada_ferro': (32, ACO), 'espada_aco': (38, ACO),
    'espada_cristal': (42, [[110, 180, 240], [170, 226, 255], [255, 255, 255]]),
    'espada_alvorada': (51, OURO),
}
WINGS = ['asas_abertas', 'asas_meio']


def ero(m, k):
    for _ in range(k):
        P = np.pad(m, 1)
        m = P[1:-1, 1:-1] & P[:-2, 1:-1] & P[2:, 1:-1] & P[1:-1, :-2] & P[1:-1, 2:]
    return m


def strip(b, g, t):
    b = b.copy()
    dx, dy = t[0] - g[0], t[1] - g[1]
    l = math.hypot(dx, dy)
    dx /= l
    dy /= l
    Y, X = np.mgrid[:128, :128]
    s = (X - g[0]) * dx + (Y - g[1]) * dy
    d = -(X - g[0]) * dy + (Y - g[1]) * dx
    R, G, B = [b[..., i].astype(int) for i in range(3)]
    lum = R + G + B
    A = b[..., 3] > 0
    steel = (B >= R - 12) & (G >= R - 22) & (lum > 250) & (s > -1) & (s < l + 4) & (abs(d) < 5.5) & A
    P = np.pad(steel, 1)
    near = np.zeros_like(steel)
    for i in range(3):
        for j in range(3):
            near |= P[i:i + 128, j:j + 128]
    blade = steel | (near & A & (s > 0) & (abs(d) < 6) & ((lum < 230) | (B >= R - 5)))
    skin = (R > 195) & (G > 125) & (B > 95)
    bar = A & (abs(s) < 2.6) & (abs(d) < 9) & ~skin
    tail = A & (s > 1) & (s < l + 4) & (abs(d) < 5) & (lum < 150) & near
    b[blade | bar | tail] = 0
    A = b[..., 3] > 0
    seen = np.zeros_like(A)
    for y, x in zip(*np.where(A)):
        if seen[y, x]:
            continue
        st = [(y, x)]
        seen[y, x] = 1
        c = []
        while st:
            v, u = st.pop()
            c.append((v, u))
            for i in (-1, 0, 1):
                for j in (-1, 0, 1):
                    if 0 <= v + i < 128 and 0 <= u + j < 128 and A[v + i, u + j] and not seen[v + i, u + j]:
                        seen[v + i, u + j] = 1
                        st.append((v + i, u + j))
        if len(c) < 25:
            for v, u in c:
                b[v, u] = 0
    return b


def shrink(src, name, out):
    a = np.asarray(Image.open(src).convert('RGBA')).astype(np.float64)
    big = name.startswith('asas') or name == 'espada_alvorada'
    e, cx, gy = (18, 384.5, 1231) if big else (12, 230.5, 605)
    m = ero(a[..., 3] > 0, 11 if big else 8)
    f = e / PPU
    H, W = m.shape
    w, h = int(math.ceil(W / f)), int(math.ceil(H / f))
    ss = 3
    ys = ((np.arange(h * ss) + 0.5) / ss * f).astype(int).clip(0, H - 1)
    xs = ((np.arange(w * ss) + 0.5) / ss * f).astype(int).clip(0, W - 1)
    M = m[ys][:, xs].astype(np.float64)
    C = a[..., :3][ys][:, xs] * M[..., None]
    M = M.reshape(h, ss, w, ss).sum((1, 3))
    C = C.reshape(h, ss, w, ss, 3).sum((1, 3))
    cov = M / (ss * ss)
    rgb = np.where(M[..., None] > 0, C / np.maximum(M, 1)[..., None], 0)
    known = M > 0
    for _ in range(4):
        P = np.pad(rgb, ((1, 1), (1, 1), (0, 0)))
        K = np.pad(known, 1)
        acc = np.zeros_like(rgb)
        n = np.zeros(known.shape)
        for i, j in ((0, 1), (2, 1), (1, 0), (1, 2)):
            kk = K[i:i + h, j:j + w]
            acc += P[i:i + h, j:j + w] * kk[..., None]
            n += kk
        fill = ~known & (n > 0)
        rgb[fill] = acc[fill] / n[fill][:, None]
        known = known | fill
    o = np.dstack([rgb, cov * 255]).round().clip(0, 255).astype(np.uint8)
    Image.fromarray(o).save(out)
    return [round((cx + 0.5) / f, 3), round((gy + 0.5) / f, 3)], [w, h], big


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    ap.add_argument('--hero', default='aren')
    a = ap.parse_args()
    hero_dir = os.path.join(ROOT, 'assets', 'battle128', a.hero)
    bare = os.path.join(hero_dir, 'nosword')
    os.makedirs(bare, exist_ok=True)
    for p, (g, t) in POSE.items():
        body = np.asarray(Image.open(os.path.join(hero_dir, p + '.png')).convert('RGBA'))
        Image.fromarray(strip(body, g, t)).save(os.path.join(bare, p + '.png'))
    pj = os.path.join(hero_dir, 'poses.json')
    meta = json.load(open(pj))
    wp = {}
    for p, (g, t) in POSE.items():
        e = {'hilt': list(g), 'tip': list(t)}
        if p in CLIP:
            e['clip'] = CLIP[p]
        if p == 'giro':
            e['front'] = [-2.5, 4]
        wp[p] = e
    meta['weapon'] = {'bare': 'nosword', 'front': [-2.5, 999], 'breath_waist': 90, 'poses': wp,
                      'swings': [['corte1', 'corte2'], ['corte2', 'golpe'], ['golpe', 'corte3']]}
    json.dump(meta, open(pj, 'w'), ensure_ascii=False)
    wdir = os.path.join(ROOT, 'assets', 'weapons')
    os.makedirs(wdir, exist_ok=True)
    tex = {}
    for n in list(SWORDS) + WINGS:
        guard, size, big = shrink(os.path.join(a.src, n + '.png'), n, os.path.join(wdir, n + '.png'))
        ink = [120, 62, 22] if n.startswith('asas') else ([104, 48, 22] if big else [38, 18, 40])
        tex[n] = {'file': 'res://assets/weapons/%s.png' % n, 'guard': guard, 'ppu': PPU, 'ink': ink}
    items = {}
    for n, (ln, col) in SWORDS.items():
        e = {'tex': n, 'length': ln, 'trail': col, 'heroes': [a.hero]}
        if n == 'espada_alvorada':
            e.update({'wings': 'asas_abertas', 'glow': True, 'strong': True})
        items[n] = e
    out = {'textures': tex, 'items': items}
    json.dump(out, open(os.path.join(ROOT, 'data', 'weapon_art.json'), 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
