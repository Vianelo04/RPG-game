import colorsys
import os

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets", "portraits_hd")
LINHO = [(38, 24, 30), (92, 66, 56), (150, 118, 92), (200, 172, 134), (228, 208, 168), (246, 232, 200)]


def tom(v):
    v = max(0.0, min(0.999, v)) * (len(LINHO) - 1)
    i = int(v)
    f = v - i
    return tuple(int(LINHO[i][k] * (1 - f) + LINHO[i + 1][k] * f) for k in range(3))


def maiores(m, corte):
    vistos, out = set(), set()
    for p in m:
        if p in vistos:
            continue
        g, fila = [], [p]
        vistos.add(p)
        while fila:
            x, y = fila.pop()
            g.append((x, y))
            for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if q in m and q not in vistos:
                    vistos.add(q)
                    fila.append(q)
        if len(g) >= corte:
            out |= set(g)
    return out


def vestir(im):
    im = im.convert("RGBA")
    px = im.load()
    w, h = im.size
    azul, verm = {}, {}
    for y in range(int(h * 0.56), h):
        for x in range(w):
            c = px[x, y]
            if c[3] == 0:
                continue
            a, s, v = colorsys.rgb_to_hsv(c[0] / 255, c[1] / 255, c[2] / 255)
            a *= 360
            if 190 < a < 230 and s > 0.26 and v > 0.25 and y > h * 0.68:
                azul[(x, y)] = v
            elif (a < 11 or a > 345) and s > 0.6 and v > 0.2 and not (y > h * 0.9 and abs(x - w * 0.435) < w * 0.045):
                verm[(x, y)] = v
    for p in maiores(azul, 60):
        px[p] = tom(0.16 + (azul[p] - 0.2) * 1.55) + (px[p][3],)
    for p in maiores(verm, 400):
        px[p] = tom(0.08 + (verm[p] - 0.18) * 1.15) + (px[p][3],)
    return im


def main():
    os.makedirs(ROOT + "/aren_vila", exist_ok=True)
    for f in os.listdir(ROOT + "/aren"):
        if f.endswith(".png"):
            vestir(Image.open("%s/aren/%s" % (ROOT, f))).save("%s/aren_vila/%s" % (ROOT, f))


if __name__ == "__main__":
    main()
