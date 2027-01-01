import math
from PIL import Image

W, H, N = 56, 24, 4
img = Image.new("RGBA", (W * N, H))
for f in range(N):
    turn = f / N * (2 * math.pi / 10)
    for y in range(H):
        for x in range(W):
            dx, dy = x + 0.5 - W / 2, (y + 0.5 - H / 2) * 2.6
            r, a = math.hypot(dx, dy), math.atan2(dy, dx)
            edge = 22 + 4 * (((a - turn) / (2 * math.pi) * 10) % 1)
            if r > edge:
                continue
            k = r / edge
            sheen = math.cos(a * 2 - f * math.pi / 2)
            if k > 0.86:
                c = (244, 232, 255, 255)
            elif k > 0.68:
                c = (176, 130, 255, 255)
            elif k > 0.3:
                c = (92, 52, 170, 255) if sheen < 0.5 else (136, 92, 220, 255)
            else:
                c = (30, 14, 58, 255)
            img.putpixel((f * W + x, y), c)
img.save("assets/fx/disc_dark.png")
