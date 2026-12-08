"""Live2D-style 5s animation from a single still.

Every motion is a smooth, mask-weighted warp of the original pixels, so the
character's face, outfit and palette stay exactly as drawn. Run:
    python3 animate.py source.png out_dir
"""
import sys, os, math
import numpy as np
import cv2

SRC, OUT = sys.argv[1], sys.argv[2]
FPS, DUR = 30, 5.0
N = int(FPS * DUR)

img = cv2.imread(SRC, cv2.IMREAD_COLOR).astype(np.float32)
H, W = img.shape[:2]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)


def soft_ellipse(cx, cy, rx, ry, feather):
    d = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
    return np.clip((1.0 - d) / feather + 0.5, 0, 1).astype(np.float32)


def blur(m, k):
    return cv2.GaussianBlur(m, (0, 0), k)


def ease(t):  # smoothstep
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def window(t, a, b, fade=0.3):
    """0 before a, 1 between, eases back after b (fade sec)."""
    return ease((t - a) / fade) * (1 - ease((t - b) / fade))


# ---------- region masks (coordinates of the 1672x941 source) ----------
head = blur(soft_ellipse(960, 150, 330, 230, 0.6), 25)
head_pivot = (965, 330)
hair_tips = blur(soft_ellipse(880, 150, 260, 170, 0.8), 30) * np.clip((yy - 40) / 200, 0, 1)
earring = blur(soft_ellipse(1150, 290, 40, 70, 0.7), 8)
card_hand = blur(soft_ellipse(525, 300, 140, 230, 0.7), 30)
reach = blur(soft_ellipse(1330, 600, 420, 360, 0.7), 40)
torso = blur(soft_ellipse(950, 700, 600, 330, 0.8), 50)
bg_cards = blur(soft_ellipse(180, 170, 260, 230, 0.8), 40)
card_glow_mask = blur(soft_ellipse(560, 240, 80, 130, 0.5), 6)

# eyes: (cx, cy, rx, ry, lash_y_top) – viewer-right eye is the near one
EYES = [
    dict(cx=990, cy=121, rx=42, ry=19, ang=-0.30),
    dict(cx=862, cy=192, rx=30, ry=17, ang=-0.15,
         skin=np.median(img[192:202, 892:904].reshape(-1, 3), axis=0)),
]
skin = np.array(cv2.mean(img[150:165, 970:1000])[:3], np.float32)

# magenta/purple highlights in the background for neon pulse
hsv = cv2.cvtColor(img.astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
neon = ((hsv[..., 1] > 120) & (hsv[..., 2] > 170)).astype(np.float32)
neon *= (1 - blur(soft_ellipse(950, 420, 520, 520, 0.6), 40))  # keep off character
neon = blur(neon, 3)

# particles
rng = np.random.default_rng(7)
P = 70
px = rng.uniform(0, W, P); py = rng.uniform(0, H, P)
pvy = rng.uniform(-30, -10, P); pvx = rng.uniform(-6, 6, P)
psz = rng.uniform(1.0, 3.2, P); pph = rng.uniform(0, 6.28, P)


def rotate_disp(mask, pivot, ang):
    """displacement that rotates pixels by ang (rad) around pivot, weighted."""
    c, s = math.cos(-ang), math.sin(-ang)
    dx, dy = xx - pivot[0], yy - pivot[1]
    sx = pivot[0] + c * dx - s * dy
    sy = pivot[1] + s * dx + c * dy
    return (sx - xx) * mask, (sy - yy) * mask


def scale_disp(mask, anchor, s):
    return (xx - anchor[0]) * (1 / s - 1) * mask, (yy - anchor[1]) * (1 / s - 1) * mask


def blink_amount(t):
    # natural blink at ~1.15s (0.18s), then half-lidded mischievous look
    b = 0.0
    if 1.05 <= t <= 1.27:
        u = (t - 1.05) / 0.22
        b = math.sin(u * math.pi)
    narrow = 0.28 * window(t, 1.35, 2.3, 0.35)
    return max(b, narrow)


def apply_lids(frame, t, disp_x, disp_y):
    amt = blink_amount(t)
    if amt < 0.02:
        return frame
    for e in EYES:
        # follow head motion at the eye centre
        cx = e["cx"] - disp_x[e["cy"], e["cx"]]
        cy = e["cy"] - disp_y[e["cy"], e["cx"]]
        rx, ry = e["rx"], e["ry"]
        x0, x1 = int(cx - rx - 8), int(cx + rx + 8)
        y0, y1 = int(cy - rx * 0.5 - 8), int(cy + rx * 0.5 + 8)
        sub = frame[y0:y1, x0:x1]
        gy, gx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        ca, sa = math.cos(e["ang"]), math.sin(e["ang"])
        u = ((gx - cx) * ca + (gy - cy) * sa) / rx      # along the eye
        v = (-(gx - cx) * sa + (gy - cy) * ca)          # across, pixels
        ell = np.clip(1 - u ** 2, 0, 1)
        half = ry * np.sqrt(ell)                        # eye half-height
        inside = np.clip((1 - np.abs(u)) * 8, 0, 1) * np.clip((half + 2 - np.abs(v)) / 2, 0, 1)
        lid = -half + amt * 2 * half * 0.9
        if "skin" not in e:  # sample skin just below the eye in the source
            band = (v > half + 3) & (v < half + 9) & (np.abs(u) < 0.6)
            ref = img[y0:y1, x0:x1][band]
            e["skin"] = np.median(ref, axis=0).astype(np.float32)
        covered = np.clip((lid - v) / 1.2, 0, 1) * inside
        shade = np.clip(1 - 0.12 * np.exp(-((v - lid) / 5) ** 2), 0, 1)[..., None]
        sub = sub * (1 - covered[..., None]) + e["skin"] * shade * covered[..., None]
        lash = np.exp(-((v - lid) / (1.0 + 1.6 * amt)) ** 2) * np.clip((1 - np.abs(u)) * 4, 0, 1) * min(1, amt * 3)
        sub = sub * (1 - 0.92 * lash[..., None]) + np.array([45, 12, 38], np.float32) * 0.92 * lash[..., None]
        frame[y0:y1, x0:x1] = sub
    return frame


def render(i):
    t = i / FPS
    dx = np.zeros((H, W), np.float32); dy = np.zeros((H, W), np.float32)

    # 0-1s head tilt (and stays gently swaying), lean back toward end
    tilt = 0.045 * ease(t / 1.0) - 0.02 * ease((t - 3.5) / 1.2)
    tilt += 0.008 * math.sin(t * 2.4)
    ax, ay = rotate_disp(head, head_pivot, tilt); dx += ax; dy += ay

    # hair sway / earrings pendulum (secondary motion lagging the tilt)
    sway = math.sin(t * 3.1 - 0.6) * 4.0 + 3.0 * math.sin(t * 1.7)
    dx += hair_tips * sway; dy += hair_tips * 1.2 * math.sin(t * 2.3)
    ear = math.sin(t * 4.2 - 1.0) * 5.0 * (0.6 + 0.4 * ease(t))
    dx += earring * ear * np.clip((yy - 240) / 90, 0, 1)

    # breathing: torso subtle vertical scale + shoulder rise
    br = math.sin(t * 2 * math.pi / 2.6)
    bx, by = scale_disp(torso, (950, 941), 1 + 0.006 * br); dx += bx; dy += by
    dy += head * (-1.5 * br)

    # 2-3.5s raise the card
    lift = ease((t - 2.0) / 1.0) * (1 - 0.35 * ease((t - 3.6) / 1.2))
    dy += card_hand * 14 * lift
    rx_, ry_ = rotate_disp(card_hand, (540, 470), -0.03 * lift + 0.006 * math.sin(t * 5))
    dx += rx_; dy += ry_

    # 3.5-5s reach forward: hand scales toward camera + lean
    r = ease((t - 3.4) / 1.4)
    sx_, sy_ = scale_disp(reach, (1050, 520), 1 + 0.09 * r); dx += sx_; dy += sy_
    lx_, ly_ = scale_disp(head, (965, 330), 1 + 0.035 * r); dx += lx_; dy += ly_ + head * (-4 * r)

    # background floating cards bob
    dy += bg_cards * 6 * math.sin(t * 1.6); dx += bg_cards * 3 * math.sin(t * 1.1)

    # camera push-in
    cam = 1 + 0.045 * ease(t / DUR)
    cx_, cy_ = scale_disp(np.ones_like(xx), (W * 0.55, H * 0.4), cam)

    # character warp first, then camera (compose by sampling)
    mx = (xx + dx).astype(np.float32); my = (yy + dy).astype(np.float32)
    frame = cv2.remap(img, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    frame = apply_lids(frame, t, dx, dy)

    # neon pulse in background + card glow
    pulse = 0.5 + 0.5 * math.sin(t * 3.0)
    glow_bg = blur(frame * neon[..., None], 12) * (0.35 + 0.35 * pulse)
    frame = frame + glow_bg
    cg_mask = cv2.remap(card_glow_mask, mx, my, cv2.INTER_LINEAR)
    cg = (0.25 + 0.9 * ease((t - 2.0) / 0.8)) * (0.8 + 0.2 * math.sin(t * 9))
    purple = np.array([255, 70, 200], np.float32)
    halo = blur(cg_mask, 22)
    frame = frame + (halo[..., None] * purple * 0.45 + cg_mask[..., None] * purple * 0.18) * cg

    # particles
    layer = np.zeros((H, W), np.float32)
    for k in range(P):
        x = (px[k] + pvx[k] * t + 8 * math.sin(t * 1.3 + pph[k])) % W
        y = (py[k] + pvy[k] * t) % H
        a = 0.5 + 0.5 * math.sin(t * 4 + pph[k])
        cv2.circle(layer, (int(x), int(y)), int(round(psz[k])), float(a), -1, cv2.LINE_AA)
    layer = blur(layer, 1.2) + blur(layer, 6) * 1.5
    frame = frame + layer[..., None] * np.array([255, 150, 235], np.float32) * 0.55

    frame = cv2.remap(frame.astype(np.float32), (xx + cx_).astype(np.float32), (yy + cy_).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

    # gentle cinematic vignette
    v = 1 - 0.22 * np.clip(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2 - 0.3, 0, 1)
    frame = frame * v[..., None]
    return np.clip(frame, 0, 255).astype(np.uint8)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    only = [int(a) for a in sys.argv[3:]]
    for i in (only or range(N)):
        cv2.imwrite(os.path.join(OUT, f"f{i:04d}.png"), render(i))
