# Un olivo (Olea europaea), de 4 a 6 m: tronco corto, grueso y retorcido, a veces de varios pies que salen de una misma
# cepa; la copa, redondeada, gris verde, con huecos por donde se ve el cielo. De hoja perenne. Lo corre
# scripts/modelos.mjs (comun.py).
import math, os, sys
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

SEMILLA, ALTO, SALIDA, R = argumentos(5.0)
k = ALTO / 5.0
joven = ALTO < 3.8

# ---------- la cepa, los pies retorcidos y los brazos ----------
E = Esqueleto(0.4 * k, (0, 0, -0.2 * k))
cepa = E.nodo(Vector((0, 0, 0.25 * k)), 0, 0.36 * k)
pies = 1 if joven else R.choice([1, 2, 2, 3])
def dentro(q):                                       # la copa: una bola algo chata, desde el metro y medio
    return (q.x ** 2 + q.y ** 2) / (2.5 * k) ** 2 + ((q.z - 3.1 * k) / (1.85 * k)) ** 2 < 1
C = {'tramos': [3, 2, 2], 'hijas': [(2, 3), (3, 3)], 'abre': [0.6, 0.65], 'largo': [0.6, 0.55],
     'sube': [0.2, 0.25, 0.25], 'tuerce': [0.6, 0.7, 0.8], 'fino': 0.55, 'dentro': dentro}
puntas, cruces = [], []
lado = R.random() * 6.283
for f in range(pies):
    az = lado + f / pies * 6.283
    p, j = Vector((0, 0, 0.25 * k)), cepa
    r = (0.3 if pies == 1 else 0.22) * k
    abre = 0 if pies == 1 else 0.28
    for s in range(4):                               # el pie: sube retorciéndose, en espiral
        a = az + s * 1.4
        p = p + Vector((math.cos(az) * abre * 0.5 * k + math.cos(a) * 0.16 * k, math.sin(az) * abre * 0.5 * k + math.sin(a) * 0.16 * k, 0.42 * k))
        j = E.nodo(p, j, r * (1 - 0.1 * s))
    cruces.append(p.copy())
    n = R.choice([2, 3]) if pies > 1 else R.choice([3, 4])
    for b in range(n):
        az2 = az + b / n * 6.283 + (R.random() - 0.5) * 0.8
        d = dir_de(az2, math.radians(30 + R.random() * 25))
        ramificar(E, j, p, d, (1.6 + R.random() * 0.5) * k, r * 0.6, 0, C, R, puntas)
cruz = sum(cruces, Vector()) / len(cruces)
tronco = E.objeto(1700 if not joven else 900)

# ---------- la copa: lóbulos redondos en las puntas, con huecos ----------
copa = Copa(0.22 * k, 0.45)
for q, d in puntas:
    if q.z > 1.6 * k:
        copa.bola(q + Vector((0, 0, 0.15 * k)), (0.48 + R.random() * 0.22) * k, (1, 1, 0.85))
for _ in range(10 if not joven else 6):              # algo de relleno arriba, para que la copa se lea redonda
    az, el = R.random() * 6.283, R.random() * 1.2
    copa.bola((math.cos(az) * math.cos(el) * 1.6 * k, math.sin(az) * math.cos(el) * 1.6 * k, 3.2 * k + math.sin(el) * 1.1 * k), (0.5 + R.random() * 0.2) * k)
copa = copa.objeto(1400 if not joven else 800, 0.9 * k, 0.4 * k)
escribir('olivo', SALIDA, ALTO, SEMILLA, cruz, tronco, copa, manchas(R, 1.1 * k))
