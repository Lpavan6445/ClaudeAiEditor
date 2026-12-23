"""Pre-grades the source photos: resize to 2880 px wide, gentle filmic curve (lifted blacks, soft highlights),
slightly lower saturation, warm highlights and cool shadows. Writes photos/<name>.jpg."""
import glob, os
import numpy as np
from PIL import Image, ImageOps
EXPOSE = {'texas_night': 1.5, 'hatch': 2.6, 'plume': 1.05, 'glint': 1.0}
for f in sorted(glob.glob('photos/raw/*.jpg')):
    k = os.path.basename(f)[:-4]
    im = ImageOps.exif_transpose(Image.open(f)).convert('RGB')
    w = 2880; im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    if k in ('padre', 'padre2', 'glint', 'plume', 'texas_night'): im = ImageOps.autocontrast(im, cutoff=0.4)
    x = np.asarray(im).astype(np.float32) / 255 * EXPOSE.get(k, 1.0)
    x = np.clip(x, 0, 1)
    lum = x @ np.array([0.299, 0.587, 0.114], np.float32)
    x = lum[..., None] + (x - lum[..., None]) * 0.86                      # saturation
    x = 0.035 + 0.93 * (x + 0.12 * x * (1 - x) * (2 * x - 1) * -1.0)      # soft S, lifted blacks
    sh = (1 - lum)[..., None] ** 2; hi = lum[..., None] ** 2
    x = x + sh * np.array([-0.012, 0.004, 0.018]) + hi * np.array([0.025, 0.008, -0.02])
    Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8)).save(f'photos/{k}.jpg', quality=90)
    print(k, im.size)
