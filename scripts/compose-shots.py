"""Places raw demo captures on a dark, orange-lit 1600x1000 stage with a soft shadow (product-shot style)."""
import sys, os
from PIL import Image, ImageFilter, ImageDraw

src, out = sys.argv[1], sys.argv[2]
W, H = 1600, 1000

def stage():
    bg = Image.new('RGB', (W, H), (8, 9, 12))
    glow = Image.new('L', (W, H), 0)
    ImageDraw.Draw(glow).ellipse((W * 0.15, H * 0.45, W * 1.05, H * 1.5), fill=255)
    glow = glow.filter(ImageFilter.GaussianBlur(180))
    orange = Image.new('RGB', (W, H), (255, 96, 10))
    bg = Image.composite(orange, bg, glow.point(lambda v: int(v * 0.42)))
    return bg

for f in sorted(os.listdir(src)):
    if not f.endswith('.png'):
        continue
    shot = Image.open(os.path.join(src, f)).convert('RGBA')
    scale = min((W - 140) / shot.width, (H - 120) / shot.height)
    # Large captures are cropped from the top so the UI stays readable.
    if scale < 0.55:
        crop_h = int((H - 120) / ((W - 140) / shot.width))
        shot = shot.crop((0, 0, shot.width, min(shot.height, crop_h)))
        scale = min((W - 140) / shot.width, (H - 120) / shot.height)
    shot = shot.resize((int(shot.width * scale), int(shot.height * scale)), Image.LANCZOS)
    bg = stage()
    x, y = (W - shot.width) // 2, max(60, (H - shot.height) // 2)
    shadow = Image.new('L', (W, H), 0)
    ImageDraw.Draw(shadow).rounded_rectangle((x + 10, y + 30, x + shot.width - 10, y + shot.height + 30), 30, fill=200)
    bg.paste((0, 0, 0), (0, 0), shadow.filter(ImageFilter.GaussianBlur(40)))
    mask = Image.new('L', shot.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, shot.width - 1, shot.height - 1), 22, fill=255)
    bg.paste(shot.convert('RGB'), (x, y), mask)
    name = f.replace('.png', '.jpg')
    bg.save(os.path.join(out, name), quality=86, optimize=True, progressive=True)
    print('✓', name)
