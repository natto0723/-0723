"""ステッカー風(白フチ+紫グロー+黒背景)のポーズ画像から立ち絵を切り抜く。外部モデル不使用。
1) 縁から「白くない画素」をたどって背景(グロー含む)を取る 2) 白フチと紫の線を外側から剥がす 3) 体に囲まれた背景の穴も抜く
usage: python3 -I sticker.py src out.webp [peel]"""
import sys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]; HOLES = len(sys.argv) > 4 and sys.argv[4] == 'holes'; PEEL = int(sys.argv[3]) if len(sys.argv) > 3 else 16
a = np.asarray(Image.open(src).convert('RGB')).astype(np.float32); H, W = a.shape[:2]
r, g, b = a[..., 0], a[..., 1], a[..., 2]; mn = a.min(axis=2); mx = a.max(axis=2)
white = mn > 185
wall = np.asarray(Image.fromarray(((mn > 135) | ((r + g + b) / 3 > 175)).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(5))) > 0
def flood(cand, seeds):
    m = np.zeros((H, W), bool); q = deque()
    for y, x in seeds:
        if cand[y, x] and not m[y, x]: m[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and cand[ny, nx] and not m[ny, nx]: m[ny, nx] = True; q.append((ny, nx))
    return m
seeds = [(y, x) for x in range(W) for y in (0, H - 1)] + [(y, x) for y in range(H) for x in (0, W - 1)]
bg = flood(~wall, seeds)
fg = ~bg
# 白フチ・紫の線を外側から剥がす(体の色に当たったら止まる)
outline = white | ((b > 120) & (g < 0.35 * np.maximum(r, b)) & (mx > 110))
for i in range(PEEL):
    e = np.zeros_like(fg); e[1:] |= ~fg[:-1]; e[:-1] |= ~fg[1:]; e[:, 1:] |= ~fg[:, :-1]; e[:, :-1] |= ~fg[:, 1:]
    edge = fg & e & outline
    if not edge.any(): break
    fg &= ~edge
# 体に囲まれた背景(グロー色・暗い背景)の大きな塊を抜く
glow = (~white) & (np.abs(g / np.maximum(r, 1) - .58) < .12) & (b > r) & (mx < 170) & (mx > 25)
dark = mx < 14
hole = fg & (glow | dark)
seen = np.zeros((H, W), bool)
ys, xs = np.where(hole)
for sy, sx in zip(ys, xs):
    if seen[sy, sx]: continue
    comp = []; q = deque([(sy, sx)]); seen[sy, sx] = True
    while q:
        y, x = q.popleft(); comp.append((y, x))
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and hole[ny, nx] and not seen[ny, nx]: seen[ny, nx] = True; q.append((ny, nx))
    if HOLES and len(comp) > 1500 and not dark[comp[0]]:
        for y, x in comp: fg[y, x] = False
# 最大の連結成分のみ
lab = flood(fg, [tuple(np.argwhere(fg)[len(np.argwhere(fg)) // 2])])
fg = lab if lab.sum() > fg.sum() * .6 else fg
al = np.asarray(Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(np.float32)
ys, xs = np.where(fg); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
im = Image.fromarray(np.dstack([a, al]).astype(np.uint8), 'RGBA').crop((x0, y0, x1, y1))
im.save(out, quality=92)
pv = Image.new('RGBA', im.size, (40, 90, 60, 255)); pv.alpha_composite(im); pv.convert('RGB').save(out.rsplit('.', 1)[0] + '_pv.png')
print(out, im.size, 'removed outline px peel', PEEL)
