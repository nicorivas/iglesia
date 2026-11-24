# Un chopo (álamo negro, Populus nigra), de 18 a 24 m: un tronco recto que sigue de guía hasta arriba y ramas que salen
# de él a lo largo, subiendo; la copa, ovalada y angosta. De hoja caduca: en invierno se ve el esqueleto, con las
# ramillas apuntando arriba. Lo corre scripts/modelos.mjs (comun.py).
import math, os, sys
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

SEMILLA, ALTO, SALIDA, R = argumentos(21.0)
k = ALTO / 21.0
joven = ALTO < 14

# ---------- el tronco, que sigue de guía, y las ramas a lo largo ----------
E = Esqueleto(0.42 * k)
p, j = Vector((0, 0, 0)), 0
guia = []
N = 9
for s in range(N):                                   # el tronco, casi recto, hasta casi la punta
    p = p + Vector(((R.random() - 0.5) * 0.35 * k, (R.random() - 0.5) * 0.35 * k, ALTO * 0.94 / N))
    j = E.nodo(p, j, (0.38 * (1 - s / N) + 0.04) * k); guia.append((j, p.copy()))
cruz = guia[2][1].copy()                              # donde empieza la copa
# ---------- la forma de la copa: un óvalo angosto, más ancho algo abajo del medio y en punta arriba ----------
z0, z1 = ALTO * 0.27, ALTO * 0.97
def ancho(z):
    t = min(1, max(0, (z - z0) / (z1 - z0)))
    return 3.1 * k * math.sin(math.pi * (0.08 + 0.9 * t ** 0.85)) ** 0.7
def dentro(q, f=0.9):                               # si un punto está dentro del óvalo
    return q.z < z1 - 1.2 * k and math.hypot(q.x, q.y) < ancho(q.z) * f
C = {'tramos': [3, 2, 2], 'hijas': [(2, 3), 2], 'abre': [0.35, 0.4], 'largo': [0.5, 0.5],
     'sube': [0.1, 0.15, 0.2], 'tuerce': [0.25, 0.35, 0.4], 'fino': 0.5, 'dentro': dentro}
puntas = []
az = R.random() * 6.283
for s in range(2, N - 1):                             # dos o tres ramas por nudo, más largas en el medio
    jj, q = guia[s]
    h = s / N
    largo = (1.6 + 3.4 * math.sin(math.pi * min(1, (h - 0.12) / 0.92))) * k
    for _ in range(2 if (joven and s > N - 3) else 3):
        az += 2.4 + (R.random() - 0.5) * 0.6
        d = dir_de(az, math.radians(32 + R.random() * 14))
        ramificar(E, jj, q, d, largo * (0.85 + 0.3 * R.random()), (0.13 - 0.08 * h) * k, 0, C, R, puntas)
puntas.append((guia[-1][1], Vector((0, 0, 1))))
tronco = E.objeto(1900 if not joven else 1000)


# ---------- la copa: lóbulos en las puntas de las ramas y relleno, dentro del óvalo ----------
copa = Copa(0.5 * k, 0.32)
def adentro(q, f=0.8):                               # un punto, de vuelta dentro del óvalo
    q = Vector(q); q.z = min(q.z, z1 - 1.2 * k); r, a = math.hypot(q.x, q.y), ancho(q.z) * f
    if r > a: q.x, q.y = q.x * a / r, q.y * a / r
    return q
for q, d in puntas:
    if q.z > z0:
        q = adentro(q); copa.bola(q, max(0.75 * k, min((1.0 + R.random() * 0.4) * k, 0.5 * ancho(q.z) + 0.3 * k)), (1, 1, 1.25))
for _ in range(40 if not joven else 26):             # el relleno
    z = z0 + (z1 - z0) * R.random() ** 0.85
    az2, rad = R.random() * 6.283, 0.45 + 0.55 * math.sqrt(R.random())
    a = ancho(z) * 0.75
    copa.bola((math.cos(az2) * a * rad, math.sin(az2) * a * rad, z), max(0.75 * k, min((1.2 + R.random() * 0.5) * k, 0.5 * ancho(z) + 0.3 * k)), (1, 1, 1.3))
copa = copa.objeto(1500 if not joven else 900, 1.8 * k, 1.0 * k)
escribir('chopo', SALIDA, ALTO, SEMILLA, cruz, tronco, copa, manchas(R, 3.0 * k))
