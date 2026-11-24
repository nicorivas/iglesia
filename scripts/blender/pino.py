# Un pino piñonero (Pinus pinea), de 12 a 16 m: un fuste largo y desnudo, algo inclinado y curvo, que arriba se abre en
# brazos que suben y se reparten; la copa, un parasol ancho y chato, hecho de capas de ramaje que se montan. De hoja
# perenne. Lo corre scripts/modelos.mjs (comun.py).
import math, os, sys
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

SEMILLA, ALTO, SALIDA, R = argumentos(14.0)
k = ALTO / 14.0
joven = ALTO < 9

# ---------- el fuste, inclinado, y los brazos ----------
E = Esqueleto(0.32 * k)
lado = R.random() * 6.283
incl = math.radians(4 + R.random() * 5) * (0.5 if joven else 1)
FUSTE = (0.6 if not joven else 0.45) * ALTO
p, j = Vector((0, 0, 0)), 0
N = 5
for s in range(N):                                   # el fuste: se inclina y se endereza un poco arriba
    a = incl * (1 - 0.5 * s / N)
    p = p + Vector((math.cos(lado) * math.sin(a), math.sin(lado) * math.sin(a), math.cos(a))) * FUSTE / N
    p = p + Vector(((R.random() - 0.5) * 0.12 * k, (R.random() - 0.5) * 0.12 * k, 0))
    j = E.nodo(p, j, (0.3 - 0.025 * s) * k)
cruz = p.copy()
ANCHO = (5.4 if not joven else 3.4) * k
c0 = Vector((cruz.x * 1.3, cruz.y * 1.3, 0))         # el parasol se corre un poco hacia donde se inclina el fuste
def dentro(q):                                       # el parasol: ancho, y sin pasar del alto
    return q.z < ALTO - 2.0 * k and math.hypot(q.x - c0.x, q.y - c0.y) < ANCHO
C = {'tramos': [3, 2, 2], 'hijas': [(2, 3), (2, 3)], 'abre': [0.7, 0.6], 'largo': [0.6, 0.6],
     'sube': [0.0, -0.18, -0.2], 'tuerce': [0.25, 0.35, 0.4], 'fino': 0.55, 'dentro': dentro}
puntas = []
n = R.choice([3, 4, 4]) if not joven else 3
for b in range(n):
    az = lado + b / n * 6.283 + (R.random() - 0.5) * 0.6
    d = dir_de(az, math.radians(35 + R.random() * 15))
    ramificar(E, j, cruz, d, (ALTO - cruz.z) * (0.75 + R.random() * 0.2), 0.17 * k, 0, C, R, puntas)
tronco = E.objeto(1500 if not joven else 800)

# ---------- la copa: almohadas chatas en las puntas, en capas; arriba casi plana ----------
copa = Copa(0.4 * k, 0.32)
tope_ = ALTO - 1.4 * k
for q, d in puntas:
    if q.z > cruz.z + 0.8 * k:
        z = max(q.z + (0.25 + R.random() * 0.2) * k, q.z + (tope_ - q.z) * 0.45)   # la punta, adentro; las de abajo, suben
        copa.bola((q.x, q.y, z), (1.5 + R.random() * 0.6) * k * (1.35 if joven else 1), (1, 1, 0.42))
for _ in range(14 if not joven else 8):              # relleno, para que el parasol no quede ralo
    az, rad = R.random() * 6.283, math.sqrt(R.random()) * ANCHO * 0.8
    z = tope_ - 0.5 * k - (rad / ANCHO) * 1.2 * k - R.random() * 0.8 * k
    copa.bola((c0.x + math.cos(az) * rad, c0.y + math.sin(az) * rad, z), (1.6 + R.random() * 0.6) * k * (1.35 if joven else 1), (1, 1, 0.42))
copa = copa.objeto(1500 if not joven else 900, 1.4 * k, 0.45 * k)
escribir('pino', SALIDA, ALTO, SEMILLA, cruz, tronco, copa, manchas(R, 2.0 * k))
