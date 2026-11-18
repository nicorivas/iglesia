import sys, glob, os
from PIL import Image, ImageChops
a, b = sys.argv[1], sys.argv[2]
for f in sorted(glob.glob(a + '/*.png')):
    g = os.path.join(b, os.path.basename(f))
    if not os.path.exists(g): print(os.path.basename(f), 'falta'); continue
    d = ImageChops.difference(Image.open(f).convert('RGB'), Image.open(g).convert('RGB')).convert('L')
    n = sum(1 for v in d.getdata() if v > 24)
    print(f'{os.path.basename(f):12s} píxeles distintos: {n:7d}  ({100*n/(d.size[0]*d.size[1]):.3f}%)')
