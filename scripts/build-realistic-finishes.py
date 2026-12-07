"""Build photorealistic multi-layer bouquet wraps with crisp architectural florist paper folds,
real photographic crinkles & lighting from wrap_green.jpg and wrap_roses.jpg, aligned to the
bouquet waist pivot (x=50%, y=74.4%) so the flower heads sit proudly in the collar and the
ribbon ties right at the waist pinch.
"""
import os
import numpy as np
import cv2 as cv
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageOps

OUT = 'public/studio/'
FIN = '/tmp/florea-finishes/'
os.makedirs(OUT, exist_ok=True)
R = Image.Resampling.LANCZOS

def save_webp(im, name, quality=92):
    tmp = os.path.join(OUT, name + '.part')
    dst = os.path.join(OUT, name + '.webp')
    im.save(tmp, 'WEBP', quality=quality, method=5)
    os.replace(tmp, dst)

wg = Image.open(FIN + 'wrap_green.jpg').convert('RGB')
wr = Image.open(FIN + 'wrap_roses.jpg').convert('RGB')
kt = Image.open('public/images/wrap-kraft.jpg').convert('RGB')

CW, CH = 680, 880
kt_arr = np.array(kt.resize((CW, CH), R), dtype=np.float32)
kt_lum = 0.299 * kt_arr[:, :, 0] + 0.587 * kt_arr[:, :, 1] + 0.114 * kt_arr[:, :, 2]
kt_detail = (kt_lum - cv.GaussianBlur(kt_lum, (0, 0), 16.0)) / 16.0

wg_arr = np.array(wg, dtype=np.float32)
H0, W0 = wg_arr.shape[:2]
patch_l = wg_arr[int(H0 * 0.48):int(H0 * 0.63), int(W0 * 0.25):int(W0 * 0.43)]
patch_r = wg_arr[int(H0 * 0.48):int(H0 * 0.63), int(W0 * 0.56):int(W0 * 0.75)]
pl_lum = 0.25 * patch_l[:, :, 0] + 0.60 * patch_l[:, :, 1] + 0.15 * patch_l[:, :, 2]
pr_lum = 0.25 * patch_r[:, :, 0] + 0.60 * patch_r[:, :, 1] + 0.15 * patch_r[:, :, 2]
pl_rel = (pl_lum - pl_lum.mean()) / (pl_lum.std() + 1e-5)
pr_rel = (pr_lum - pr_lum.mean()) / (pr_lum.std() + 1e-5)

crinkle_l = cv.resize(pl_rel, (CW, CH), interpolation=cv.INTER_CUBIC)
crinkle_r = cv.resize(pr_rel, (CW, CH), interpolation=cv.INTER_CUBIC)
crinkle_mix = 0.55 * crinkle_l + 0.45 * crinkle_r + 0.40 * kt_detail

def poly_mask(W, H, pts, blur=1.1):
    """Crisp architectural paper fold polygon (2x supersampled with slight edge softness)."""
    m = Image.new('L', (W * 2, H * 2), 0)
    d = ImageDraw.Draw(m)
    d.polygon([(x * 2.0, y * 2.0) for x, y in pts], fill=255)
    m = m.resize((W, H), R)
    if blur > 0:
        m = m.filter(ImageFilter.GaussianBlur(blur))
    return np.array(m, dtype=np.float32) / 255.0

yy, xx = np.indices((CH, CW), dtype=np.float32)
nx = (xx - 340.0) / 340.0
ny = yy / float(CH)

# ==============================================================================
# ARCHITECTURAL LAYERED FLORIST PAPER GEOMETRY (aligned to waist tie at 340, 655)
# ==============================================================================
# 1. Back Hood: 3 overlapping angled paper sheets + inner pleated tissue sheet behind the flowers
back_sheet_left = poly_mask(CW, CH, [
    (340, 665), (175, 515), (72, 295), (138, 135), (262, 178), (340, 420)
], blur=1.2)
back_sheet_right = poly_mask(CW, CH, [
    (340, 665), (340, 420), (418, 172), (545, 132), (608, 292), (505, 515)
], blur=1.2)
back_sheet_center = poly_mask(CW, CH, [
    (340, 665), (205, 480), (195, 152), (288, 92), (340, 118), (392, 90), (485, 148), (475, 480)
], blur=1.2)
back_outer_mask = np.clip(back_sheet_left + back_sheet_right + back_sheet_center, 0.0, 1.0)

# Inner white/ivory tissue paper sheets peeking inside the back crown
tissue_left = poly_mask(CW, CH, [
    (340, 650), (205, 490), (118, 275), (186, 168), (315, 220)
], blur=1.3)
tissue_right = poly_mask(CW, CH, [
    (340, 650), (365, 220), (494, 165), (562, 272), (475, 490)
], blur=1.3)
tissue_center = poly_mask(CW, CH, [
    (340, 650), (235, 460), (242, 162), (340, 132), (438, 160), (445, 460)
], blur=1.3)
back_tissue_mask = np.clip(tissue_left + tissue_center + tissue_right, 0.0, 1.0)

# 2. Front Left Closing Wing:
# Starts at the left shoulder (y=360, below the upper flower crowns so flowers are never covered!),
# sweeps diagonally down to the V-neckline (x=348, y=545), pinches at the waist (x=285..388, y=655),
# and flares out into a crisp pleated left skirt at the bottom (x=222..395, y=828).
left_wing_mask = poly_mask(CW, CH, [
    (92, 378), (168, 338), (252, 435), (352, 558), (392, 655),
    (405, 822), (305, 836), (222, 814), (278, 655), (178, 528),
], blur=1.1)

left_lapel_mask = poly_mask(CW, CH, [
    (168, 338), (212, 362), (318, 505), (378, 638), (352, 558), (252, 435),
], blur=1.1)

right_wing_mask = poly_mask(CW, CH, [
    (588, 372), (512, 332), (422, 435), (318, 565), (282, 655),
    (268, 818), (378, 838), (462, 812), (402, 655), (502, 524),
], blur=1.1)

right_lapel_mask = poly_mask(CW, CH, [
    (512, 332), (466, 358), (358, 508), (294, 642), (318, 565), (422, 435),
], blur=1.1)

WRAP_PALETTES = {
    'vellum': {'outer': (232, 229, 217), 'inner': (248, 246, 239), 'shadow': (142, 144, 130), 'band': (206, 198, 174), 'crease_amt': 11.5, 'alpha': 0.96},
    'kraft': {'outer': (188, 150, 108), 'inner': (239, 231, 215), 'shadow': (96, 68, 42), 'band': (146, 112, 74), 'crease_amt': 15.0, 'alpha': 0.98},
    'emerald': {'outer': (38, 62, 48), 'inner': (228, 233, 219), 'shadow': (13, 23, 17), 'band': (176, 188, 156), 'crease_amt': 10.0, 'alpha': 0.98},
    'blush': {'outer': (222, 194, 186), 'inner': (247, 241, 237), 'shadow': (134, 104, 96), 'band': (194, 164, 152), 'crease_amt': 11.5, 'alpha': 0.96},
}

for style_name, pal in WRAP_PALETTES.items():
    outer = np.array(pal['outer'], dtype=np.float32)
    inner = np.array(pal['inner'], dtype=np.float32)
    shadow = np.array(pal['shadow'], dtype=np.float32)
    band_col = np.array(pal['band'], dtype=np.float32)
    c_amt = pal['crease_amt']

    ang = np.arctan2(xx - 340.0, np.maximum(15.0, 655.0 - yy))
    sheet_step = 0.14 * back_sheet_center - 0.10 * (1.0 - back_sheet_center)
    pleats = 0.5 + 0.5 * np.sin(ang * 9.0 + 0.3)
    bowl = np.exp(-((nx * 1.8) ** 2 + ((ny - 0.46) * 2.7) ** 2))
    b_light = np.clip(0.72 + 0.22 * pleats + sheet_step - 0.34 * bowl, 0.35, 1.08)

    b_outer_rgb = shadow[None, None, :] + (outer - shadow)[None, None, :] * b_light[:, :, None] + crinkle_mix[:, :, None] * c_amt
    t_pleats = np.clip(0.86 + 0.14 * np.sin(ang * 15.0) - 0.26 * bowl, 0.60, 1.05)
    b_tissue_rgb = inner[None, None, :] * t_pleats[:, :, None] + crinkle_l[:, :, None] * (c_amt * 0.4)
    tb = (back_tissue_mask * 0.85)[:, :, None]
    b_rgb = np.clip(b_outer_rgb * (1.0 - tb) + b_tissue_rgb * tb, 0, 255)
    back_rgba = np.dstack([b_rgb.astype(np.uint8), (back_outer_mask * 255.0 * pal['alpha']).astype(np.uint8)])
    save_webp(Image.fromarray(back_rgba, 'RGBA'), f'{style_name}-back')

    pinch = np.exp(-((yy - 655.0) / 85.0) ** 2)
    skirt_pleat_l = np.sin((xx - 285.0) * 0.055 - (yy - 655.0) * 0.025) * np.clip((yy - 560.0) / 220.0, 0, 1)
    l_folds = np.sin((xx - 255.0) * 0.042 + (yy - 655.0) * 0.016) * pinch + 0.65 * skirt_pleat_l
    l_cyl = np.clip(0.76 + 0.24 * np.cos((xx - 240.0) / 135.0) + 0.14 * l_folds, 0.42, 1.08)
    overlap_x = 422.0 - (yy - 435.0) * 0.48
    cast_sh = np.clip(1.0 - 0.32 * np.exp(-((xx - overlap_x) / 28.0) ** 2) * (yy > 440.0), 0.64, 1.0)
    l_cyl *= cast_sh
    l_rgb = shadow[None, None, :] + (outer - shadow)[None, None, :] * l_cyl[:, :, None] + crinkle_l[:, :, None] * c_amt
    l_lap_rgb = inner[None, None, :] * np.clip(l_cyl[:, :, None] * 1.05, 0.72, 1.06) + crinkle_l[:, :, None] * (c_amt * 0.45)
    lb = (left_lapel_mask * 0.90)[:, :, None]
    l_rgb = np.clip(l_rgb * (1.0 - lb) + l_lap_rgb * lb, 0, 255)
    left_rgba = np.dstack([l_rgb.astype(np.uint8), (left_wing_mask * 255.0 * pal['alpha']).astype(np.uint8)])
    save_webp(Image.fromarray(left_rgba, 'RGBA'), f'{style_name}-left')

    skirt_pleat_r = np.sin((395.0 - xx) * 0.055 - (yy - 655.0) * 0.025) * np.clip((yy - 560.0) / 220.0, 0, 1)
    r_folds = np.sin((425.0 - xx) * 0.042 + (yy - 655.0) * 0.016) * pinch + 0.65 * skirt_pleat_r
    r_cyl = np.clip(0.79 + 0.24 * np.cos((xx - 420.0) / 135.0) + 0.14 * r_folds, 0.46, 1.12)
    r_rgb = shadow[None, None, :] + (outer - shadow)[None, None, :] * r_cyl[:, :, None] + crinkle_r[:, :, None] * c_amt
    r_lap_rgb = inner[None, None, :] * np.clip(r_cyl[:, :, None] * 1.05, 0.74, 1.06) + crinkle_r[:, :, None] * (c_amt * 0.45)
    rb = (right_lapel_mask * 0.90)[:, :, None]
    r_rgb = np.clip(r_rgb * (1.0 - rb) + r_lap_rgb * rb, 0, 255)
    tie_mask = poly_mask(CW, CH, [(277, 646), (403, 646), (401, 664), (279, 664)], blur=0.8) * right_wing_mask
    tie_shade = (0.80 + 0.28 * np.cos((xx - 340.0) / 55.0))[:, :, None]
    tb_w = (tie_mask * 0.94)[:, :, None]
    r_rgb = np.clip(r_rgb * (1.0 - tb_w) + (band_col[None, None, :] * tie_shade) * tb_w, 0, 255)
    right_rgba = np.dstack([r_rgb.astype(np.uint8), (right_wing_mask * 255.0 * pal['alpha']).astype(np.uint8)])
    save_webp(Image.fromarray(right_rgba, 'RGBA'), f'{style_name}-right')

    comp = Image.alpha_composite(Image.fromarray(back_rgba, 'RGBA'), Image.fromarray(left_rgba, 'RGBA'))
    comp = Image.alpha_composite(comp, Image.fromarray(right_rgba, 'RGBA'))
    cb = comp.getbbox()
    if cb:
        comp = comp.crop(cb)
    thumb = Image.new('RGBA', (360, 380), (0, 0, 0, 0))
    comp.thumbnail((325, 345), R)
    thumb.alpha_composite(comp, ((360 - comp.width) // 2, (360 - comp.height) // 2))
    save_webp(thumb, style_name)

print('Architectural pleated wraps generated.')
