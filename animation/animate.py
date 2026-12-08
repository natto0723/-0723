"""Live2D-style 5s animation from a single still (v2: layered).

The character is cut out (char_mask.png, made with rembg's isnet-anime model)
and animated as its own layer over an in-painted background, so the
background never bends with the character. Motion is driven by smooth
curves, and hair/earrings follow the head through damped springs.

    python3 animate.py source.png char_mask.png out_dir [frame ...]
"""
import sys, os, math
import numpy as np
import cv2

SRC, MASK, OUT = sys.argv[1:4]
FPS, DUR = 60, 5.0
N = int(FPS * DUR)

img = cv2.imread(SRC, cv2.IMREAD_COLOR).astype(np.float32)
H, W = img.shape[:2]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
f32 = lambda a: np.ascontiguousarray(a, dtype=np.float32)


def blur(m, k):
    return cv2.GaussianBlur(m, (0, 0), k)


def poly(pts, feather=0):
    m = np.zeros((H, W), np.float32)
    cv2.fillPoly(m, [np.array(pts, np.int32)], 1.0, cv2.LINE_AA)
    return blur(m, feather) if feather else m


def ellipse(cx, cy, rx, ry, feather):
    d = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
    return blur(np.clip(1 - d, 0, 1) ** 0.5, feather).astype(np.float32)


def ease(t):  # sine in-out
    t = min(max(t, 0.0), 1.0)
    return 0.5 - 0.5 * math.cos(math.pi * t)


# ---------------- layers ----------------
alpha = cv2.imread(MASK, cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
cards = poly([(441, 149), (624, 117), (629, 358), (560, 373), (468, 332)])
alpha = np.clip(np.maximum(alpha, cv2.dilate(cards, np.ones((3, 3)))), 0, 1)
alpha = blur(alpha, 0.7)

# background: fill behind the character (half-res inpaint, then upsample)
hole = (cv2.dilate((alpha > 0.05).astype(np.uint8), np.ones((31, 31))) > 0).astype(np.uint8)
small = cv2.resize(img.astype(np.uint8), (W // 2, H // 2), interpolation=cv2.INTER_AREA)
hs = cv2.resize(hole, (W // 2, H // 2), interpolation=cv2.INTER_NEAREST)
fill = cv2.inpaint(small, hs, 12, cv2.INPAINT_TELEA)
fill = cv2.GaussianBlur(fill, (0, 0), 3)
fill = cv2.resize(fill, (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32)
hb = blur(hole.astype(np.float32), 4)[..., None]
bg = img * (1 - hb) + fill * hb

char_rgb = img.copy()

# ---------------- rig masks (character space) ----------------
face = ellipse(965, 185, 175, 160, 10)
head = ellipse(950, 170, 360, 260, 30)
neck_pivot = (985, 345)
hair = head * (1 - face) * np.clip((np.hypot(xx - 960, yy - 170) - 120) / 160, 0, 1)
ear_ring = poly([(1132, 205), (1190, 205), (1192, 338), (1130, 338)], 4)
ear_pivot = (1158, 208)
hand_card = poly([(436, 140), (630, 110), (640, 380), (545, 470), (470, 525),
                  (380, 565), (300, 565), (325, 450), (380, 360), (436, 290)], 18)
hand_card *= np.clip((570 - yy) / 210, 0, 1)
reach = ellipse(1330, 640, 460, 420, 50) * (1 - face)
torso = ellipse(950, 720, 620, 330, 50)
card_glow = blur(cards, 5)

# background rig
bg_cards = ellipse(190, 180, 300, 260, 40)

# eyes (blink), source coordinates
EYES = [dict(cx=990, cy=121, rx=42, ry=19, ang=-0.30),
        dict(cx=862, cy=192, rx=30, ry=17, ang=-0.15,
             skin=np.median(img[192:202, 892:904].reshape(-1, 3), axis=0) * 0.86)]

# neon in background
hsv = cv2.cvtColor(bg.astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
neon = blur(((hsv[..., 1] > 110) & (hsv[..., 2] > 160)).astype(np.float32), 2)

# ---------------- motion curves ----------------
T = np.arange(N) / FPS


def head_tilt(t):
    return (0.042 * ease(t / 1.1) - 0.018 * ease((t - 3.4) / 1.3)
            + 0.006 * math.sin(2 * math.pi * t / 2.9))


def spring(target, k=60.0, c=7.0):
    x, v, out = target[0], 0.0, []
    dt = 1 / FPS
    for g in target:
        v += (k * (g - x) - c * v) * dt
        x += v * dt
        out.append(x)
    return np.array(out)


tilt = np.array([head_tilt(t) for t in T])
lean = np.array([ease((t - 3.3) / 1.5) for t in T])
# hair/earrings lag behind the head (difference between spring and target)
hair_lag = spring(tilt, 45, 6.0) - tilt
ear_lag = spring(tilt + 0.004 * np.sin(T * 7), 30, 3.2) - tilt
lean_lag = spring(lean, 40, 6) - lean


def rotate_disp(mask, pivot, ang):
    c, s = math.cos(-ang), math.sin(-ang)
    dx, dy = xx - pivot[0], yy - pivot[1]
    return ((pivot[0] + c * dx - s * dy) - xx) * mask, ((pivot[1] + s * dx + c * dy) - yy) * mask


def scale_disp(mask, anchor, s):
    k = 1 / s - 1
    return (xx - anchor[0]) * k * mask, (yy - anchor[1]) * k * mask


def blink_amount(t):
    b = 0.0
    if 1.05 <= t <= 1.25:
        b = math.sin((t - 1.05) / 0.20 * math.pi) ** 0.8
    narrow = 0.16 * ease((t - 1.3) / 0.25) * (1 - ease((t - 2.3) / 0.4))
    return max(b, narrow)


def apply_lids(frame, t, mx, my):
    amt = blink_amount(t)
    if amt < 0.02:
        return frame
    for e in EYES:
        # where the eye centre landed: invert the warp locally
        cx, cy = float(e["cx"]), float(e["cy"])
        for _ in range(3):
            ix, iy = int(round(cx)), int(round(cy))
            cx += e["cx"] - mx[iy, ix]
            cy += e["cy"] - my[iy, ix]
        rx, ry = e["rx"], e["ry"]
        x0, x1 = int(cx - rx - 8), int(cx + rx + 8)
        y0, y1 = int(cy - rx * 0.5 - 8), int(cy + rx * 0.5 + 8)
        sub = frame[y0:y1, x0:x1]
        gy, gx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        ca, sa = math.cos(e["ang"]), math.sin(e["ang"])
        u = ((gx - cx) * ca + (gy - cy) * sa) / rx
        v = -(gx - cx) * sa + (gy - cy) * ca
        half = ry * np.sqrt(np.clip(1 - u ** 2, 0, 1))
        inside = np.clip((1 - np.abs(u)) * 8, 0, 1) * np.clip((half + 2 - np.abs(v)) / 2, 0, 1)
        if "skin" not in e:
            band = (v > half + 3) & (v < half + 9) & (np.abs(u) < 0.6)
            e["skin"] = np.median(img[y0:y1, x0:x1][band], axis=0)
        lid = -half + amt * 2 * half * 0.9
        cov = (np.clip((lid - v) / 1.2, 0, 1) * inside)[..., None]
        shade = (1 - 0.12 * np.exp(-((v - lid) / 5) ** 2))[..., None]
        sub = sub * (1 - cov) + e["skin"].astype(np.float32) * shade * cov
        lash = (np.exp(-((v - lid) / (1.0 + 1.6 * amt)) ** 2)
                * np.clip((1 - np.abs(u)) * 4, 0, 1) * min(1, amt * 3))[..., None] * 0.92
        sub = sub * (1 - lash) + np.array([45, 12, 38], np.float32) * lash
        frame[y0:y1, x0:x1] = sub
    return frame


# particles
rng = np.random.default_rng(7)
P = 60
px, py = rng.uniform(0, W, P), rng.uniform(0, H, P)
pvx, pvy = rng.uniform(-5, 5, P), rng.uniform(-28, -8, P)
psz, pph = rng.uniform(0.8, 2.6, P), rng.uniform(0, 6.28, P)
front = rng.uniform(0, 1, P) < 0.25


def particles(t, sel):
    layer = np.zeros((H, W), np.float32)
    for k in np.nonzero(sel)[0]:
        x = (px[k] + pvx[k] * t + 7 * math.sin(t * 1.3 + pph[k])) % W
        y = (py[k] + pvy[k] * t) % H
        a = 0.45 + 0.45 * math.sin(t * 3.3 + pph[k])
        cv2.circle(layer, (int(x * 4), int(y * 4)), int(psz[k] * 4), float(a), -1, cv2.LINE_AA, 2)
    return (blur(layer, 1.0) + blur(layer, 5) * 1.4)[..., None] * np.array([255, 150, 235], np.float32) * 0.5


def render(i):
    t = T[i]
    dx = np.zeros((H, W), np.float32); dy = np.zeros((H, W), np.float32)

    # head: rotation about the neck only (no scaling -> no proportion change)
    a, b = rotate_disp(head, neck_pivot, tilt[i]); dx += a; dy += b
    # hair follow-through + idle breeze, never on the face
    a, b = rotate_disp(hair, neck_pivot, hair_lag[i] * 2.2); dx += a; dy += b
    dx += hair * 1.6 * math.sin(2 * math.pi * t / 2.3 + 0.8)
    # earrings swing as a pendulum
    a, b = rotate_disp(ear_ring, ear_pivot, ear_lag[i] * 6 + 0.02 * math.sin(t * 3.4))
    dx += a; dy += b

    # breathing
    br = math.sin(2 * math.pi * t / 3.0)
    a, b = scale_disp(torso, (950, 941), 1 + 0.005 * br); dx += a; dy += b
    dy += head * (-1.6 * br)

    # card raise 2.0-3.5s, settles a little afterwards; tiny hand jitter
    lift = ease((t - 1.9) / 1.2) * (1 - 0.3 * ease((t - 3.6) / 1.2))
    dy += hand_card * (16 * lift + 0.8 * math.sin(t * 4.1))
    a, b = rotate_disp(hand_card, (440, 560), -0.035 * lift); dx += a; dy += b

    # reach: hand comes toward camera (scaled from the off-screen wrist)
    r = lean[i] + 0.4 * lean_lag[i]
    a, b = scale_disp(reach, (1640, 941), 1 + 0.07 * r); dx += a; dy += b

    # lean in: whole body scales about the hips, head dips a touch
    a, b = scale_disp(np.ones_like(xx), (900, 941), 1 + 0.03 * r); dx += a; dy += b
    dy += head * (-3 * r)

    mx, my = f32(xx + dx), f32(yy + dy)
    c_rgb = cv2.remap(char_rgb, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    c_a = cv2.remap(alpha, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    c_rgb = apply_lids(c_rgb, t, mx, my)

    # card glow (moves with the card)
    g = cv2.remap(card_glow, mx, my, cv2.INTER_LINEAR)
    cg = (0.3 + 0.8 * ease((t - 1.9) / 0.9)) * (0.85 + 0.15 * math.sin(t * 7))
    purple = np.array([255, 70, 200], np.float32)
    c_rgb = c_rgb + g[..., None] * purple * 0.12 * cg
    halo = blur(g, 22)[..., None] * purple * 0.5 * cg

    # background: floating cards drift, neon breathes
    bdx = bg_cards * 3 * math.sin(t * 1.1)
    bdy = bg_cards * 6 * math.sin(t * 1.5)
    b_rgb = cv2.remap(bg, f32(xx + bdx), f32(yy + bdy), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    pulse = 0.5 + 0.5 * math.sin(2 * math.pi * t / 2.5)
    b_rgb = b_rgb + blur(b_rgb * neon[..., None], 10) * (0.25 + 0.3 * pulse)
    b_rgb = b_rgb + particles(t, ~front)

    # camera push-in with depth parallax (background moves less)
    cam = 1 + 0.04 * ease(t / DUR)
    cam_bg = 1 + 0.02 * ease(t / DUR)
    anchor = (W * 0.56, H * 0.42)

    def cam_warp(layer, s, interp=cv2.INTER_CUBIC):
        ax, ay = scale_disp(np.ones_like(xx), anchor, s)
        return cv2.remap(layer, f32(xx + ax), f32(yy + ay), interp, borderMode=cv2.BORDER_REFLECT)

    b_rgb = cam_warp(b_rgb, cam_bg)
    c_rgb = cam_warp(c_rgb, cam)
    c_a = cam_warp(c_a, cam, cv2.INTER_LINEAR)[..., None]
    halo = cam_warp(halo, cam)

    frame = b_rgb * (1 - c_a) + c_rgb * c_a + halo
    frame = frame + particles(t, front)

    v = 1 - 0.2 * np.clip(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2 - 0.3, 0, 1)
    return np.clip(frame * v[..., None], 0, 255).astype(np.uint8)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    cv2.imwrite(os.path.join(OUT, "_bg.png"), bg.astype(np.uint8))
    only = [int(a) for a in sys.argv[4:]]
    for i in (only or range(N)):
        cv2.imwrite(os.path.join(OUT, f"f{i:04d}.png"), render(i))
