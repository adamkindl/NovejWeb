"""Prodlouží oblohu nad večerním Zermattem, aby se na ni ve videu vešel text bez podkladu.
python3 scripts/zivotopis-zermatt.py <obrázek 1920×1080>  -> scripts/zivotopis-zermatt.jpg (počítač) a -m.jpg (telefon)"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d

a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)
H, W, _ = a.shape
NEBE = 1450  # napravo od tohohle sloupce zasahuje hora do horního okraje


def radek(y):
    r = a[y:y + 6].mean(0)
    r[NEBE:] = r[NEBE - 60:NEBE].mean(0)
    return gaussian_filter1d(r, 60, axis=0, mode='nearest')


def nahoru(ext):
    r0, spad = radek(0), (radek(60) - radek(0)) / 60
    d = np.arange(ext, 0, -1)[:, None, None]
    obloha = r0[None] - spad[None] * 140 * (1 - np.exp(-d / 140))
    rozdil = a[:1] - r0[None]
    rozdil[:, NEBE:] = 0
    r = np.random.default_rng(1)
    obloha = obloha + rozdil * np.exp(-d / 30) + r.normal(0, .8, (ext, W, 1))
    # Hřeben vpravo pokračuje stejným sklonem, povrch je zrcadlený z hory pod ním.
    hora = np.where(a[0].mean(1) < r0.mean(1) - 25)[0]
    x0 = hora[hora > NEBE].min()
    hrana = x0 + 1.9 * d[:, 0, 0] + gaussian_filter1d(r.normal(0, 1, ext), 3) * 9
    maska = np.clip((np.arange(W)[None] - hrana[:, None]) / 2, 0, 1)[..., None]
    return obloha * (1 - maska) + a[1:ext + 1][::-1][:ext] * maska


for jmeno, ext in (('', 100), ('-m', 640)):
    o = np.concatenate([nahoru(ext), a])
    if jmeno:
        o = o[:, 170:170 + round(len(o) * .8)]
    else:
        o = o[:H]
    Image.fromarray(o.clip(0, 255).astype(np.uint8)).save(f'scripts/zivotopis-zermatt{jmeno}.jpg', quality=93, subsampling=0)
