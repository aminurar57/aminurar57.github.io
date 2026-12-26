# © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE.
# clouds.py: packs C0.bin and C1.bin from tools/clouds.c into bougainvillea-clouds.webp. pip install numpy pillow
import numpy as np
from PIL import Image
def sky(f, W=2048, H=1024): k = np.fromfile(f, 'f').reshape(H, W, 3); return np.stack([k[..., 0], np.sqrt((k[..., 1] / 4).clip(0, 1)), np.sqrt((k[..., 2] / .8).clip(0, 1))], 2)
Image.fromarray((np.concatenate([sky('C0.bin'), sky('C1.bin')], 0).clip(0, 1) * 255 + .5).astype('uint8')).save('bougainvillea-clouds.webp', quality=84, method=6)
