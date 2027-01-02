import colorsys
import os
import shutil
from collections import deque

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets")
LINHO = ["5b3a34", "8a6450", "a98567", "c6a684", "ddc9a5", "ebdcbc", "f5e6c4"]
CALCA = ["33262a", "4b3a3a", "65524c", "7c6a5e", "8f7d6c"]
SAPATO = ["3b2626", "553d38", "6e544a", "866a5a", "9a7e6a"]


def cor(h):
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def rampa(r, v, a, b):
    k = max(0.0, min(0.999, (v - a) / (b - a)))
    return cor(r[int(k * len(r))])


def grupos(m):
    vistos, out = set(), []
    for p in m:
        if p in vistos:
            continue
        g, fila = [], deque([p])
        vistos.add(p)
        while fila:
            x, y = fila.popleft()
            g.append((x, y))
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    q = (x + dx, y + dy)
                    if q in m and q not in vistos:
                        vistos.add(q)
                        fila.append(q)
        out.append(g)
    return sorted(out, key=len, reverse=True)


def viz(p, m, r=1):
    return sum((p[0] + dx, p[1] + dy) in m for dx in range(-r, r + 1) for dy in range(-r, r + 1) if dx or dy)


def vestir(im):
    im = im.convert("RGBA")
    px = im.load()
    w, h = im.size
    hsv = {}
    for y in range(h):
        for x in range(w):
            c = px[x, y]
            if c[3] > 0:
                a, b, v = colorsys.rgb_to_hsv(c[0] / 255, c[1] / 255, c[2] / 255)
                hsv[(x, y)] = (a * 360, b, v)
    azul = {p for p, (a, s, v) in hsv.items() if 185 < a < 245 and s > 0.22 and v > 0.19}
    gs = grupos(azul)
    topo = min(p[1] for p in gs[0])
    azul = {p for g in gs if len(g) > 10 or min(q[1] for q in g) > topo + 2 for p in g}
    verm = {p for p, (a, s, v) in hsv.items() if (a >= 338 or a <= 11) and s > 0.6 and v > 0.36}
    gv = grupos(verm)
    lenco = set(gv[0]) if gv else set()
    for g in gv[1:]:
        if len(g) > 3 and any(viz(p, lenco, 3) for p in g):
            lenco |= set(g)
    for _ in range(2):
        lenco |= {p for p, (a, s, v) in hsv.items() if p not in lenco and p not in azul and v < 0.45 and (a > 320 or a < 15) and viz(p, lenco) >= 5}
    solto = set()
    for x in {p[0] for p in lenco}:
        ys = sorted(p[1] for p in lenco if p[0] == x)
        trechos = [[ys[0]]]
        for y in ys[1:]:
            if y == trechos[-1][-1] + 1:
                trechos[-1].append(y)
            else:
                trechos.append([y])
        for t in trechos:
            baixo = [(x, t[-1] + k) for k in range(1, 5)]
            if sum(q in hsv for q in baixo) <= 2:
                solto |= {(x, y) for y in t}
    solto = {p for g in grupos(solto) if len(g) > 8 for p in g}
    lenco -= solto
    base = azul | lenco
    marrom = {p for p, (a, s, v) in hsv.items() if 5 < a < 40 and s > 0.38 and 0.16 < v < 0.62 and p not in base}
    pele = {p for p, (a, s, v) in hsv.items() if 12 < a < 40 and v > 0.78}
    x0, x1 = min(p[0] for p in azul), max(p[0] for p in azul)
    y0, y1 = min(p[1] for p in azul), max(p[1] for p in azul)
    conta = {y: sum((x, y) in marrom and any((x, y - k) in azul for k in (2, 3, 4)) and any((x, y + k) in azul for k in (2, 3, 4)) for x in range(x0, x1 + 1)) for y in range(y0 + (y1 - y0) // 2, y1)}
    cinto = max(conta, key=lambda y: conta[y]) if conta else y1
    alca = set()
    for _ in range(3):
        junto = base | alca
        for (x, y), (a, s, v) in hsv.items():
            if (x, y) in junto or not (y0 <= y < cinto - 1) or not (a < 42 or a > 335) or s < 0.3 or not 0.14 < v < 0.64:
                continue
            if viz((x, y), pele, 2) > 1:
                continue
            if any((x - k, y) in junto for k in range(1, 6)) and any((x + k, y) in junto for k in range(1, 6)):
                alca.add((x, y))
    gola = {}
    for x in {p[0] for p in lenco}:
        y = min(p[1] for p in lenco if p[0] == x)
        acima = [(x, y - k) for k in range(1, 4)]
        if any(q in pele for q in acima):
            for k in range(4):
                if (x, y + k) in lenco:
                    gola[(x, y + k)] = k
    for p in azul:
        px[p] = rampa(LINHO, hsv[p][2], 0.17, 0.61) + (px[p][3],)
    for p in lenco:
        px[p] = rampa(LINHO[1:], hsv[p][2], 0.22, 0.78) + (px[p][3],)
    for p, k in gola.items():
        px[p] = cor(["b9745a", "dc9161", "e99e6f", "e99e6f"][k]) + (px[p][3],)
    for p in alca:
        px[p] = cor(LINHO[3] if hsv[p][2] > 0.3 else LINHO[2]) + (px[p][3],)
    roupa = base | alca
    for p, (a, s, v) in hsv.items():
        if p not in roupa and v < 0.36 and viz(p, roupa) >= 6:
            px[p] = cor(LINHO[1]) + (px[p][3],)
    fundo = max(p[1] for p in hsv)
    perna = {p for p, (a, s, v) in hsv.items() if p not in roupa and p[1] > cinto + 2 and (a < 30 or a > 340) and 0.28 < s < 0.49 and 0.22 < v < 0.45}
    bota = {p for p, (a, s, v) in hsv.items() if p not in roupa and p not in perna and p[1] > fundo - 22 and 8 < a < 32 and s > 0.5 and 0.3 < v < 0.72}
    for p in perna:
        px[p] = rampa(CALCA, hsv[p][2], 0.22, 0.42) + (px[p][3],)
    for p in bota:
        px[p] = rampa(SAPATO, hsv[p][2], 0.28, 0.68) + (px[p][3],)
    sobra = set(solto)
    for _ in range(2):
        sobra |= {p for p, (a, s, v) in hsv.items() if p not in sobra and p not in roupa and v < 0.45 and (a > 300 or a < 12) and viz(p, sobra) >= 2 and viz(p, roupa) == 0 and sum((p[0] + dx, p[1] + dy) in hsv for dx in (-1, 0, 1) for dy in (-1, 0, 1)) < 9}
    for p in sobra:
        px[p] = (0, 0, 0, 0)
    resto = {p for p in hsv if px[p][3] > 0}
    for g in grupos(resto)[1:]:
        if len(g) < 30 and any(viz(p, solto, 4) for p in g):
            for p in g:
                px[p] = (0, 0, 0, 0)
    return im


def azulado(c):
    a, s, v = colorsys.rgb_to_hsv(c[0] / 255, c[1] / 255, c[2] / 255)
    return rampa(LINHO, v, 0.17, 0.61) + (c[3],) if c[3] > 0 and 200 < a * 360 < 230 and s > 0.42 and v > 0.25 else c


def folha(origem, destino):
    im = Image.open(origem).convert("RGBA")
    out = Image.new("RGBA", im.size)
    for y in range(0, im.height, 128):
        for x in range(0, im.width, 128):
            out.paste(vestir(im.crop((x, y, x + 128, y + 128))), (x, y))
    out.save(destino)


def main():
    for d in ("walk128", "passo128"):
        folha("%s/%s/aren.png" % (ROOT, d), "%s/%s/aren_vila.png" % (ROOT, d))
        if os.path.exists("%s/%s/aren.json" % (ROOT, d)):
            shutil.copy("%s/%s/aren.json" % (ROOT, d), "%s/%s/aren_vila.json" % (ROOT, d))
    de, para = ROOT + "/battle128/aren", ROOT + "/battle128/aren_vila"
    os.makedirs(para + "/nosword", exist_ok=True)
    shutil.copy(de + "/poses.json", para + "/poses.json")
    for f in sorted(os.listdir(de)):
        if not f.endswith(".png"):
            continue
        cheia = Image.open("%s/%s" % (de, f)).convert("RGBA")
        if not os.path.exists("%s/nosword/%s" % (de, f)):
            vestir(cheia).save("%s/%s" % (para, f))
            continue
        nua = Image.open("%s/nosword/%s" % (de, f)).convert("RGBA")
        nova = vestir(nua)
        nova.save("%s/nosword/%s" % (para, f))
        com = nova.copy()
        a, b, c = cheia.load(), nua.load(), com.load()
        for y in range(128):
            for x in range(128):
                if a[x, y] != b[x, y]:
                    c[x, y] = azulado(a[x, y])
        com.save("%s/%s" % (para, f))


if __name__ == "__main__":
    main()
