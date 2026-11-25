# Una encina (Quercus ilex), de 8 a 10 m: tronco corto y grueso, que se abre bajo en cuatro o cinco brazos que van más
# hacia afuera que hacia arriba; la copa, una cúpula ancha y densa, más ancha que alta, que baja casi hasta la cruz.
# De hoja perenne: el esqueleto casi no se ve, así que va con pocas ramillas. Lo corre scripts/modelos.mjs (comun.py).
import math, os, sys
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

SEMILLA, ALTO, SALIDA, R = argumentos(9.0)
k = ALTO / 9.0
joven = ALTO < 6.5

# ---------- el tronco y los brazos ----------
E = Esqueleto(0.42 * k)
lado = R.random() * 6.283
p, j = Vector((0, 0, 0)), 0
for s in range(2):                                   # el tronco, corto, algo ladeado
    p = p + Vector((math.cos(lado) * 0.18 * k, math.sin(lado) * 0.18 * k, 1.05 * k))
    j = E.nodo(p, j, (0.38 - 0.05 * s) * k)
cruz = p.copy()
C = {'tramos': [3, 2, 2], 'hijas': [(2, 3), (2, 2)], 'abre': [0.55, 0.6], 'largo': [0.55, 0.55],
     'sube': [0.12, 0.2, 0.25], 'tuerce': [0.35, 0.5, 0.6], 'fino': 0.55}
puntas = []
n = R.choice([4, 5, 5]) if not joven else 3
for b in range(n):
    az = lado + b / n * 6.283 + (R.random() - 0.5) * 0.6
    d = dir_de(az, math.radians(48 + R.random() * 18))
    ramificar(E, j, cruz, d, (3.6 + R.random() * 0.9) * k, 0.22 * k, 0, C, R, puntas)
tronco = E.objeto(1500 if not joven else 800)

# ---------- la copa: una cúpula de lóbulos chicos y apretados ----------
copa = Copa(0.36 * k, 0.3)
RX, RZ = 5.2 * k, 3.6 * k
cz = 5.4 * k
for q, d in puntas:
    copa.bola(q + Vector((0, 0, 0.5 * k)), (1.1 + R.random() * 0.5) * k)
for _ in range(46 if not joven else 30):           # la cúpula: más en el borde y arriba; abajo, casi plana
    az, u = R.random() * 6.283, R.random()
    el = math.asin(max(-0.35, 2 * u ** 0.6 - 1)); rad = 0.62 + 0.38 * math.sqrt(R.random())
    co = Vector((math.cos(el) * math.cos(az) * RX * rad, math.cos(el) * math.sin(az) * RX * rad, cz + math.sin(el) * RZ * rad))
    copa.bola(co, (1.3 + R.random() * 0.7) * k)
copa = copa.objeto(1500 if not joven else 900, 1.3 * k, 0.75 * k, aplasta=cruz.z + 0.9 * k)
escribir('encina', SALIDA, ALTO, SEMILLA, cruz, tronco, copa, manchas(R, 2.2 * k))
