#!/usr/bin/env python3
"""El trazado de la villa: las calles de Torrelaguna dentro de su cerca, a escala real.

Nico, 1-dic-2026: «busca la vista de 1629 y rehaz el plano». La vista de hacia 1629 (serie/investigacion/plano/) muestra
la villa amurallada entera, pero de lejos: no deja leer las calles. Las calles salen de OpenStreetMap
(torrelaguna-osm.json: las de hoy dentro del recinto, que siguen el trazado medieval), y la cerca, del plano «Trazado de
sus murallas y señales de sus puertas» de Herrera Casado (2024), calzado sobre esas calles y sobre los restos que OSM
tiene de la muralla (la calle de la Muralla al norte, la puerta de Santa Fe y la del Cristo de Burgos).

Lo que sale: src/serie/trazado.ts (generado: no se edita a mano), con la cerca, sus puertas, las calles, las manzanas
(cada una con qué lados dan a la calle), el arrabal del otro lado del arroyo, el arroyo Matachivos y los caminos que
salen de las puertas. En coordenadas de la escena: x al este, z al sur, en metros, con el centro de la iglesia de Santa
María Magdalena sobre la iglesia de la serie. Lo que tapa la maqueta (la plaza, la iglesia y sus calles: NUCLEO) queda
fuera, con una calle alrededor.

Correr: .venv/bin/python scripts/plano/trazado.py [--dibujo salida.png]  (la .venv, con shapely y matplotlib)
"""
import json, math, sys
from pathlib import Path
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union

RAIZ = Path(__file__).resolve().parents[2]
OSM = RAIZ / 'serie/investigacion/plano/torrelaguna-osm.json'
SALIDA = RAIZ / 'src/serie/trazado.ts'

# el centro de la iglesia de Santa María Magdalena (el promedio de los vértices de su planta en OSM)
LAT0, LON0 = 40.827982515625, -3.537909709375
KX, KY = 111320 * math.cos(math.radians(LAT0)), 110540
def esc(lat, lon):            # a la escena: x al este, z al sur
    return ((lon - LON0) * KX, -(lat - LAT0) * KY)
def en(e, n):                 # de (este, norte) a la escena
    return (e, -n)

# ---------- la cerca ----------
# Calcada del plano de Herrera Casado (el trazo grueso con los cubos), en metros al este y al norte de la iglesia, y
# corregida donde OSM sabe más: al norte pasa por los restos de la calle de la Muralla; al este va por la orilla del
# arroyo. Las puertas quedan en medio de un lado largo (la torre y las escaleras al adarve necesitan sitio).
CERCA_EN = [
    (-186, 100),   # 0  la puerta de Buitrago, en el lado de 0 a 1, donde llega la calle de la Estrella
    (-178, 155), (-148, 180), (-105, 193), (-55, 186), (0, 172), (30, 160),
    (42, 110),     # 7  la del Berrueco, entre 6 y 7: al arrabal, por el puente
    (78, 64),      # 8
    (128, 28), (172, -2),   # 9, 10: la Montera, entre 8 y 9
    (181, -52),    # 11 la de Uceda (hoy del Cristo de Burgos), entre 10 y 11, donde llega la calle de Burgos
    (166, -92), (130, -115), (85, -128), (40, -137),
    (-40, -140),   # 16 la de Malacuera, entre 15 y 16, donde llega la del Cardenal Cisneros
    (-62, -106), (-90, -68), (-122, -26),
    (-170, 52),    # 20 la de Santa Fe, entre 19 y 20; el postigo, entre 16 y 17
]
# las puertas: (nombre, de dónde sale el camino, entre qué vértices, a qué fracción del lado)
PUERTAS = [
    ('Malacuera', 'la puerta de Malacuera, al sur', 15, 0.77),
    ('Uceda', 'la puerta de Uceda, al este', 10, 0.27),
    ('Buitrago', 'la puerta de Buitrago, al noroeste', 0, 0.51),
    ('SantaFe', 'la puerta de Santa Fe, al oeste', 19, 0.59),
    ('Montera', 'la puerta Montera', 8, 0.5),
    ('Berrueco', 'la puerta del Berrueco, al arrabal', 6, 0.55),
]
POSTIGOS = [(16, 0.55)]        # el postigo de Herrera Casado, al suroeste

# la maqueta (barrios.ts, NUCLEO): lo que ya está hecho, con una calle de 6 m alrededor
NUCLEO = (-50, -36, 40, 36)
RONDA = 6
GRUESO = 1.8                   # el de la cerca (pueblo/muralla.ts)

# ---------- las calles ----------
# Las que llevan a las puertas son las reales (por ahí van los carros y están las tiendas); las travesías y rinconadas,
# callejas; las plazas, anchas. Anchos de trabajo (las calles de hoy, en un pueblo así, van de 3 a 8 m).
REALES = {'Calle de la Estrella', 'Calle de Santa Fe', 'Calle del Cardenal Cisneros', 'Calle Burgos', 'Calle Montera',
          'Calle del Almendro', 'Calle del Pino Centenario'}
FUERA = {'Paseo de la Varguilla', 'Calle de la Cava', 'Calle Muralla', 'Camino Varguilla', 'Travesía de la Varguilla'}
def ancho(t):
    n, h = t.get('name', ''), t.get('highway')
    if n in REALES: return 7.0
    if n.startswith(('Plaza', 'Plazuela')): return 9.0
    if n.startswith(('Travesía', 'Rinconada', 'Rcda')) or h in ('footway', 'path', 'steps', 'service'): return 3.4
    return 5.0
CALLE_HW = {'residential', 'living_street', 'pedestrian', 'secondary', 'tertiary', 'unclassified', 'service', 'footway', 'steps'}

# ---------- el arrabal ----------
# Al norte, del otro lado del arroyo Matachivos, saliendo por la puerta del Berrueco y un puente: la calle de la
# Ontanilla, con la Fuente Gorda en una plazoleta (la-aldea.md, «El abrevadero»). Las manzanas de OSM en esta zona.
ARRABAL_EN = [(60, 150), (95, 128), (150, 150), (150, 250), (62, 262), (56, 215), (60, 175)]
FUENTE_GORDA_EN = (82, 198)

# ---------- los caminos de afuera ----------
# Desde cada puerta, el camino que sigue (a ojo sobre OSM y sobre la vista: el de Buitrago al noroeste, el de Madrid al
# sur, el de Uceda al este, cruzando el arroyo), hasta el borde de la tierra (330 m)
CAMINOS_EN = {
    'Malacuera': [(-52, -175), (-60, -230), (-62, -300), (-75, -400)],
    'Uceda': [(215, -40), (260, -60), (330, -85), (420, -110)],
    'Buitrago': [(-230, 170), (-290, 235), (-360, 320)],
    'SantaFe': [(-210, 25), (-280, 15), (-400, 0)],
    'Montera': [(110, 85), (150, 120), (210, 170), (330, 230)],
    'Berrueco': [(58, 142), (64, 152), (72, 175), (78, 215), (76, 262), (85, 330), (100, 420)],
}

def cargar():
    d = json.loads(OSM.read_text())
    return d['ways']

def principal():
    ways = cargar()
    cerca = Polygon([en(*p) for p in CERCA_EN])
    if not cerca.is_valid: raise SystemExit('la cerca se cruza')
    pts = [en(*p) for p in CERCA_EN]
    area = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts))) / 2
    if area < 0: raise SystemExit('la cerca va al revés')          # antihoraria en (x, z), como pide pueblo/muralla.ts
    adentro = cerca.buffer(-(GRUESO + 0.3), join_style=2)

    def punto_en(i, f):
        a, b = pts[i], pts[(i + 1) % len(pts)]
        return (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)
    puertas = [{'id': k, 'nombre': nom, 'lado': i, 'x': punto_en(i, f)[0], 'z': punto_en(i, f)[1]} for k, nom, i, f in PUERTAS]
    postigos = [{'lado': i, 's': f * math.dist(pts[i], pts[(i + 1) % len(pts)])} for i, f in POSTIGOS]

    # las calles de adentro, con su ancho
    calles = []
    for w in ways:
        t = w['tags']
        if t.get('highway') not in CALLE_HW or t.get('name', '') in FUERA: continue
        ln = LineString([esc(*p) for p in w['geom']])
        dentro = ln.intersection(cerca).difference(box(NUCLEO[0] - RONDA / 2, NUCLEO[1] - RONDA / 2, NUCLEO[2] + RONDA / 2, NUCLEO[3] + RONDA / 2))
        if dentro.is_empty: continue
        for g in getattr(dentro, 'geoms', [dentro]):
            if g.geom_type != 'LineString' or g.length < 3: continue
            calles.append({'nombre': t.get('name', ''), 'ancho': ancho(t), 'real': t.get('name', '') in REALES, 'linea': g})
    # la ronda de la maqueta
    x0, z0, x1, z1 = NUCLEO
    h = RONDA / 2
    ronda = LineString([(x0 - h, z0 - h), (x1 + h, z0 - h), (x1 + h, z1 + h), (x0 - h, z1 + h), (x0 - h, z0 - h)])
    calles.append({'nombre': 'la ronda de la plaza', 'ancho': RONDA, 'real': True, 'linea': ronda.intersection(cerca)})
    # una plazuela adentro de cada puerta (las escaleras al adarve, los carros que esperan)
    plazuelas = [Point(p['x'], p['z']).buffer(15, 8) for p in puertas]
    nucleo = box(x0 - RONDA, z0 - RONDA, x1 + RONDA, z1 + RONDA)
    vacio = unary_union([c['linea'].buffer(c['ancho'] / 2, cap_style=2, join_style=2, mitre_limit=2.5) for c in calles] + plazuelas + [nucleo])
    abierto = unary_union([c['linea'].buffer(c['ancho'] / 2 + 0.05, cap_style=2, join_style=2, mitre_limit=2.5) for c in calles] + plazuelas)
    # las reales y las plazuelas de las puertas: ahí, las tiendas (el lado de la manzana vale 2)
    real = unary_union([c['linea'].buffer(c['ancho'] / 2 + 0.05, cap_style=2, join_style=2, mitre_limit=2.5) for c in calles if c['real']] + plazuelas)

    def manzanas_de(region, tipo):
        nonlocal vacio, abierto, real
        out = []
        resto = region.difference(vacio)
        for g in getattr(resto, 'geoms', [resto]):
            if g.geom_type != 'Polygon': continue
            g = g.simplify(0.7, preserve_topology=True)
            if g.area < 40: continue
            g = Polygon(g.exterior)                                   # sin agujeros
            c = list(g.exterior.coords)[:-1]
            if g.exterior.is_ccw: pass
            # antihoraria en (x, z), como la cerca: adentro a la izquierda de cada lado
            ar = sum(c[i][0] * c[(i + 1) % len(c)][1] - c[(i + 1) % len(c)][0] * c[i][1] for i in range(len(c)))
            if ar < 0: c = c[::-1]
            lados = []
            for i in range(len(c)):
                a, b = c[i], c[(i + 1) % len(c)]
                L = math.dist(a, b)
                if L < 0.05: lados.append(0); continue
                ex, ez = (b[0] - a[0]) / L, (b[1] - a[1]) / L
                # afuera: a la derecha de a→b (con adentro a la izquierda en (x, z) antihorario)
                nx, nz = ez, -ex
                m = ((a[0] + b[0]) / 2 + nx * 1.2, (a[1] + b[1]) / 2 + nz * 1.2)
                lados.append(2 if real.contains(Point(m)) else 1 if abierto.contains(Point(m)) else 0)
            out.append({'tipo': tipo, 'p': [[round(x, 2), round(z, 2)] for x, z in c], 'calle': lados})
        return out

    manzanas = manzanas_de(adentro, 'villa')

    # el arrabal: sus calles de OSM, sin cerca
    arroyo = [w for w in ways if w['tags'].get('name') == 'Arroyo Matachivos']
    tramos = [LineString([esc(*p) for p in w['geom']]) for w in arroyo]
    cauce = unary_union([t.buffer(9) for t in tramos])
    arrabal = Polygon([en(*p) for p in ARRABAL_EN]).difference(cerca.buffer(6)).difference(cauce)
    calles_arr = []
    for w in ways:
        t = w['tags']
        if t.get('highway') not in CALLE_HW: continue
        ln = LineString([esc(*p) for p in w['geom']]).intersection(arrabal.buffer(4))
        for g in getattr(ln, 'geoms', [ln]):
            if g.is_empty or g.geom_type != 'LineString' or g.length < 3: continue
            calles_arr.append({'nombre': t.get('name', ''), 'ancho': min(ancho(t), 5.0), 'real': False, 'linea': g})
    vacio_arr = unary_union([c['linea'].buffer(c['ancho'] / 2, cap_style=2, join_style=2, mitre_limit=2.5) for c in calles_arr] + [Point(*en(*FUENTE_GORDA_EN)).buffer(9, 8)])
    abierto_arr = unary_union([c['linea'].buffer(c['ancho'] / 2 + 0.05, cap_style=2, join_style=2, mitre_limit=2.5) for c in calles_arr] + [Point(*en(*FUENTE_GORDA_EN)).buffer(9.05, 8)])
    vacio_v, abierto_v, real_v = vacio, abierto, real
    vacio, abierto, real = vacio_arr, abierto_arr, Point(0, 0).buffer(0.01)
    manzanas += manzanas_de(arrabal, 'arrabal')
    vacio, abierto, real = vacio_v, abierto_v, real_v

    # los caminos de afuera, sin lo que pasa por adentro de la cerca y del arrabal (ahí van sus calles), y los puentes
    # donde cruzan el arroyo
    caminos, puentes = {}, []
    tapa = unary_union([cerca, Polygon([en(*p) for p in ARRABAL_EN]).buffer(-1)])
    for k, v in CAMINOS_EN.items():
        p0 = [(p['x'], p['z']) for p in puertas if p['id'] == k][0]
        ln = LineString([p0] + [en(*q) for q in v])
        for t in tramos:
            x = ln.intersection(t)
            for q in getattr(x, 'geoms', [x]):
                if q.is_empty or q.geom_type != 'Point': continue
                d = ln.project(q); a, b = ln.interpolate(max(0, d - 1)), ln.interpolate(d + 1)
                puentes.append([round(q.x, 2), round(q.y, 2), round(math.atan2(b.y - a.y, b.x - a.x), 4)])
        resto = ln.difference(tapa)
        caminos[k] = [[[round(x, 2), round(z, 2)] for x, z in g.coords] for g in getattr(resto, 'geoms', [resto]) if g.length > 2]

    def linea(g, tol=0.4):
        g = g.simplify(tol)
        return [[round(x, 2), round(z, 2)] for x, z in g.coords]

    datos = {
        'cerca': [[round(x, 2), round(z, 2)] for x, z in pts],
        'puertas': [{**p, 'x': round(p['x'], 2), 'z': round(p['z'], 2)} for p in puertas],
        'postigos': [[p['lado'], round(p['s'], 2)] for p in postigos],
        'calles': [{'nombre': c['nombre'], 'ancho': c['ancho'], 'real': c['real'], 'p': linea(g)}
                   for c in calles for g in getattr(c['linea'], 'geoms', [c['linea']]) if g.geom_type == 'LineString' and g.length > 3],
        'callesArrabal': [{'nombre': c['nombre'], 'ancho': c['ancho'], 'p': linea(c['linea'])} for c in calles_arr],
        'manzanas': manzanas,
        'fuenteGorda': [round(v, 2) for v in en(*FUENTE_GORDA_EN)],
        'arrabal': [[round(x, 2), round(z, 2)] for x, z in (arrabal if arrabal.geom_type == 'Polygon' else max(arrabal.geoms, key=lambda g: g.area)).exterior.coords[:-1]],
        'arroyo': [linea(t, 1.0) for t in tramos],
        'caminos': caminos,
        'puentes': puentes,
    }
    cuerpo = json.dumps(datos, ensure_ascii=False, separators=(',', ':'))
    SALIDA.write_text(
        '// GENERADO por scripts/plano/trazado.py: no se edita a mano. El trazado de Torrelaguna (las calles, de OpenStreetMap,\n'
        '// © OpenStreetMap contributors, ODbL; la cerca, del plano de Herrera Casado), en metros de la escena: x al este, z al sur.\n'
        '// Qué es cada cosa, en el guion.\n'
        'export interface Manzana { tipo: \'villa\' | \'arrabal\'; p: [number, number][]; calle: number[] }\n'
        'export interface Calle { nombre: string; ancho: number; real?: boolean; p: [number, number][] }\n'
        'export interface PuertaT { id: string; nombre: string; lado: number; x: number; z: number }\n'
        'export const TRAZADO: { cerca: [number, number][]; puertas: PuertaT[]; postigos: [number, number][]; calles: Calle[]; callesArrabal: Calle[];\n'
        '  manzanas: Manzana[]; fuenteGorda: [number, number]; arrabal: [number, number][]; arroyo: [number, number][][]; caminos: Record<string, [number, number][][]>;\n  puentes: [number, number, number][] } =\n'
        + cuerpo + ';\n')
    n_lados = sum(len(m['calle']) for m in manzanas); n_calle = sum(sum(m['calle']) for m in manzanas)
    frente = sum(math.dist(m['p'][i], m['p'][(i + 1) % len(m['p'])]) for m in manzanas for i in range(len(m['p'])) if m['calle'][i])
    print(f'cerca: {cerca.area / 1e4:.2f} ha, {cerca.length:.0f} m; manzanas: {len(manzanas)} ({sum(m["tipo"] == "arrabal" for m in manzanas)} del arrabal); '
          f'lados a la calle: {n_calle}/{n_lados}, {frente:.0f} m de frente; calles: {len(datos["calles"])}; arroyo: {len(tramos)} tramos')

    if '--dibujo' in sys.argv:
        import matplotlib; matplotlib.use('Agg')
        import matplotlib.pyplot as plt
        fig, ax = plt.subplots(figsize=(15, 15))
        X = [p[0] for p in pts] + [pts[0][0]]; Z = [p[1] for p in pts] + [pts[0][1]]
        ax.plot(X, Z, 'k-', lw=3)
        for m in manzanas:
            p = m['p']
            ax.fill([q[0] for q in p], [q[1] for q in p], color='#e8d9b5' if m['tipo'] == 'villa' else '#cfe0b0', ec='none')
            for i in range(len(p)):
                a, b = p[i], p[(i + 1) % len(p)]
                ax.plot([a[0], b[0]], [a[1], b[1]], '-', color=['#888', '#b5452a', '#2a45b5'][m['calle'][i]], lw=1.6 if m['calle'][i] else 0.6)
        for c in datos['calles'] + datos['callesArrabal']:
            ax.plot([q[0] for q in c['p']], [q[1] for q in c['p']], ':', color='#36c' if c.get('real') else '#999', lw=0.8)
        for t in datos['arroyo']: ax.plot([q[0] for q in t], [q[1] for q in t], '-', color='c', lw=2)
        for k, vs in datos['caminos'].items():
            for v in vs: ax.plot([q[0] for q in v], [q[1] for q in v], '-', color='#a85', lw=2)
        for x, z, a in puentes: ax.plot(x, z, 'k^', ms=8)
        for p in puertas: ax.plot(p['x'], p['z'], 'rs', ms=9); ax.text(p['x'] + 4, p['z'], p['id'], color='r')
        ax.add_patch(plt.Rectangle((x0, z0), x1 - x0, z1 - z0, fc='#9ec46a', ec='g'))
        ax.set_aspect('equal'); ax.invert_yaxis(); ax.grid(alpha=0.3)
        lim = [float(v) for v in sys.argv[sys.argv.index('--dibujo') + 2].split(',')] if len(sys.argv) > sys.argv.index('--dibujo') + 2 else [-340, 340, -340, 340]
        ax.set_xlim(lim[0], lim[1]); ax.set_ylim(lim[3], lim[2])
        out = sys.argv[sys.argv.index('--dibujo') + 1]
        plt.savefig(out, dpi=60, bbox_inches='tight')

if __name__ == '__main__':
    principal()
