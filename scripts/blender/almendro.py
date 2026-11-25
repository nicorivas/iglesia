# Un almendro (Prunus dulcis), de 4 a 6 m: tronco corto y torcido, que se abre bajo en tres o cuatro brazos en zigzag; la
# copa, abierta e irregular, en matas separadas con huecos entre ellas. De hoja caduca y florece antes de echar la hoja:
# en invierno se ve el esqueleto, con muchas ramillas que suben. Lo corre scripts/modelos.mjs (comun.py).
import math, os, sys
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

SEMILLA, ALTO, SALIDA, R = argumentos(5.5)
k = ALTO / 5.5
joven = ALTO < 4

# ---------- el tronco, torcido, y los brazos en zigzag ----------
E = Esqueleto(0.16 * k)
lado = R.random() * 6.283
p, j = Vector((0, 0, 0)), 0
for s in range(3):                                   # el tronco, que se tuerce y se ladea
    p = p + Vector((math.cos(lado + s * 1.3) * 0.13 * k + math.cos(lado) * 0.1 * k, math.sin(lado + s * 1.3) * 0.13 * k + math.sin(lado) * 0.1 * k, 0.38 * k))
    j = E.nodo(p, j, (0.15 - 0.012 * s) * k)
cruz = p.copy()
def dentro(q):                                       # la copa: una media esfera ancha y algo chata
    return q.z < ALTO * 0.92 and (q.x ** 2 + q.y ** 2) / (3.3 * k) ** 2 + ((q.z - 2.5 * k) / (2.8 * k)) ** 2 < 1
C = {'tramos': [3, 2, 2, 2], 'hijas': [(2, 3), (2, 3), (2, 3)], 'abre': [0.5, 0.55, 0.55], 'largo': [0.65, 0.6, 0.55],
     'sube': [0.04, 0.12, 0.22, 0.3], 'tuerce': [0.7, 0.8, 0.8, 0.7], 'fino': 0.55, 'dentro': dentro}
puntas, ramas = [], []
n = R.choice([3, 4, 4]) if not joven else 3
for b in range(n):
    az = lado + b / n * 6.283 + (R.random() - 0.5) * 0.9
    d = dir_de(az, math.radians(45 + R.random() * 20))
    ramificar(E, j, cruz, d, (1.7 + R.random() * 0.6) * k, 0.1 * k, 0, C, R, puntas, ramas)
tronco = E.objeto(1700 if not joven else 900)

# ---------- la copa: matas en las puntas, sueltas, con huecos ----------
copa = Copa(0.2 * k, 0.5)                          # umbral alto: las matas no se funden en una sola masa
for q, d in puntas:
    if q.z > cruz.z + 0.8 * k and R.random() < 0.85:
        copa.bola(q + Vector((0, 0, 0.1 * k)), (0.42 + R.random() * 0.25) * k, (1, 1, 0.8))
for nivel, pts in ramas:                             # y algunas a lo largo de las ramas de afuera
    if nivel >= 2 and R.random() < 0.5:
        q = pts[len(pts) // 2][1]; copa.bola(q, (0.4 + R.random() * 0.2) * k, (1, 1, 0.8))
copa = copa.objeto(1300 if not joven else 800, 0.9 * k, 0.4 * k)
escribir('almendro', SALIDA, ALTO, SEMILLA, cruz, tronco, copa, manchas(R, 1.2 * k))
