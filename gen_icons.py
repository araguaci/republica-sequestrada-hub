from PIL import Image, ImageDraw, ImageFont
import os

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "icons")
os.makedirs(OUT, exist_ok=True)

BG = (10, 13, 16, 255)          # #0a0d10
RING_OUT = (124, 152, 133, 255) # muted institutional teal/sage #7c9885
RING_IN = (212, 175, 90, 255)   # gold #d4af5a
TEXT = (232, 230, 223, 255)     # #e8e6df

FONT_CANDIDATES = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
    r"C:\Windows\Fonts\timesbd.ttf",
    r"C:\Windows\Fonts\georgiab.ttf",
    r"C:\Windows\Fonts\georgia.ttf",
    r"C:\Windows\Fonts\times.ttf",
]

def resolve_font():
    for path in FONT_CANDIDATES:
        if os.path.isfile(path):
            return path
    raise FileNotFoundError("Nenhuma fonte serif encontrada para o monograma RS")

FONT_PATH = resolve_font()

def make_seal(size, maskable=False, pad_ratio=0.0):
    img = Image.new("RGBA", (size, size), (0,0,0,0) if not maskable else BG)
    d = ImageDraw.Draw(img)

    if maskable:
        # full-bleed background required for maskable icons (safe zone ~40%)
        d.rectangle([0,0,size,size], fill=BG)
        cx, cy = size/2, size/2
        r_outer = size * 0.36
    else:
        d.ellipse([0,0,size-1,size-1], fill=BG)
        cx, cy = size/2, size/2
        r_outer = size * 0.47

    # perforated/dashed outer ring (like an official stamp edge)
    n_dashes = 40
    dash_r = r_outer
    dash_len_deg = 360/n_dashes * 0.55
    for i in range(n_dashes):
        a0 = (360/n_dashes) * i
        a1 = a0 + dash_len_deg
        bbox = [cx - dash_r, cy - dash_r, cx + dash_r, cy + dash_r]
        d.arc(bbox, a0, a1, fill=RING_OUT, width=max(2, int(size*0.012)))

    # inner gold ring
    r_inner = r_outer * 0.82
    d.ellipse([cx-r_inner, cy-r_inner, cx+r_inner, cy+r_inner],
              outline=RING_IN, width=max(2, int(size*0.014)))

    # monogram
    font_size = int(size * 0.34)
    font = ImageFont.truetype(FONT_PATH, font_size)
    text = "RS"
    bbox = d.textbbox((0,0), text, font=font)
    tw, th = bbox[2]-bbox[0], bbox[3]-bbox[1]
    d.text((cx - tw/2 - bbox[0], cy - th/2 - bbox[1] - size*0.02), text, font=font, fill=TEXT)

    return img

sizes_regular = [192, 512]
for s in sizes_regular:
    im = make_seal(s, maskable=False)
    im.save(os.path.join(OUT, f"icon-{s}.png"))

# maskable (needs safe zone, full bleed bg, no transparency)
im_mask = make_seal(512, maskable=True)
im_mask.save(os.path.join(OUT, "icon-512-maskable.png"))

# apple touch icons (opaque bg, square corners ok - iOS masks them)
for s in [152, 167, 180]:
    im = Image.new("RGB", (s, s), BG[:3])
    seal = make_seal(s, maskable=False).convert("RGBA")
    im.paste(seal, (0,0), seal)
    im.save(os.path.join(OUT, f"apple-touch-icon-{s}.png"))

# favicon
im32 = make_seal(32, maskable=False)
im32.save(os.path.join(OUT, "favicon-32.png"))
im16 = make_seal(16, maskable=False)
im16.save(os.path.join(OUT, "favicon-16.png"))

print("done", os.listdir(OUT))
print("font", FONT_PATH)
