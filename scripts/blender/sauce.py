# Un sauce llorón (Salix babylonica), de 8 a 10 m: tronco corto y grueso, brazos que suben y se arquean hacia afuera, y
# de ellos cuelgan las ramillas largas, como una cortina, casi hasta el suelo. De hoja caduca: en invierno se ve el
# esqueleto con sus ramillas colgando. Lo corre scripts/modelos.mjs (comun.py).
import math, os, sys
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

SEMILLA, ALTO, SALIDA, R = argumentos(9.0)
k = ALTO / 9.0
joven = ALTO < 6.5

# ---------- el tronco, los brazos que se arquean y las ramillas que cuelgan ----------
E = Esqueleto(0.36 * k)
lado = R.random() * 6.283
p, j = Vector((0, 0, 0)), 0
for s in range(2):
    p = p + Vector((math.cos(lado) * 0.15 * k, math.sin(lado) * 0.15 * k, 1.0 * k))
    j = E.nodo(p, j, (0.32 - 0.04 * s) * k)
cruz = p.copy()
C = {'tramos': [3, 3, 2], 'hijas': [(2, 3), (3, 3)], 'abre': [0.45, 0.55], 'largo': [0.6, 0.5],
     'sube': [0.1, -0.02, -0.12], 'tuerce': [0.25, 0.3, 0.35], 'fino': 0.55}
puntas = []
n = R.choice([4, 5]) if not joven else 3
for b in range(n):
    az = lado + b / n * 6.283 + (R.random() - 0.5) * 0.6
    d = dir_de(az, math.radians(22 + R.random() * 18))
    ramificar(E, j, cruz, d, (4.4 + R.random() * 0.8) * k, 0.18 * k, 0, C, R, puntas)
SUELO = (1.4 + R.random() * 0.6) * k                  # hasta dónde bajan las ramillas
colgadas = []
for q, d in puntas:                                  # de cada punta, una ramilla que se arquea y cae
    if q.z < cruz.z + 1.5 * k: continue
    jj = len(E.V) - 1
    # el nodo de la punta (el más cercano)
    jj = min(range(len(E.V)), key=lambda i: (E.V[i] - q).length_squared)
    h = Vector((d.x, d.y, 0)).normalized() if d.xy.length > 0.05 else Vector((1, 0, 0))
    largo = (q.z - SUELO) * (0.7 + 0.3 * R.random())
    pts, x = [], q.copy()
    for s in range(4):
        x = x + h * (0.45 - 0.1 * s) * k - Vector((0, 0, largo / 4))
        jj = E.nodo(x, jj, 0.022 * k); pts.append(x.copy())
    colgadas.append(pts)
tronco = E.objeto(2000 if not joven else 1000)

# ---------- la copa: una cúpula arriba y la cortina que cuelga ----------
copa = Copa(0.3 * k, 0.3)
for pts in colgadas:
    for x in pts:
        copa.bola(x + Vector((0, 0, 0.55 * k)), (0.6 + R.random() * 0.2) * k, (1, 1, 2.2))
for q, d in puntas:
    if q.z > cruz.z + 1.5 * k:
        copa.bola(q, (0.9 + R.random() * 0.4) * k, (1, 1, 0.8))
for _ in range(8 if not joven else 5):               # la cúpula de arriba, para que se lea redonda
    az, rad = R.random() * 6.283, math.sqrt(R.random()) * 2.6 * k
    copa.bola((math.cos(az) * rad, math.sin(az) * rad, ALTO * 0.84 - rad * 0.35), (1.1 + R.random() * 0.3) * k, (1, 1, 0.7))
copa = copa.objeto(1700 if not joven else 1000, 1.0 * k, 0.4 * k)
escribir('sauce', SALIDA, ALTO, SEMILLA, cruz, tronco, copa, manchas(R, 1.8 * k))
