# Un olmo hecho en Blender, para la serie (src/serie/modelos.ts lo lee). Lo corre scripts/modelos.mjs:
#   blender -b --factory-startup -P scripts/blender/olmo.py -- <semilla> <alto> <salida.json>
#
# El tronco y las ramas salen de un esqueleto de aristas con el modificador Skin (grosor por vértice), suavizado y
# rebajado a pocas caras. La copa es una nube de metabolas (se funden en una masa, no en esferas sueltas) puesta en las
# puntas de las ramas y en el borde de la copa, convertida en malla, movida con ruido y rebajada a caras planas. Cada
# cara de la copa guarda dos números, el tono (azar) y la luz (la altura), para que el motor la pinte según la estación.
# Ejes: Blender es Z arriba; se escribe Y arriba (x, z, -y), en metros, con el pie del árbol en el origen.
import bpy, bmesh, json, math, random, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
SEMILLA = int(argv[0]) if argv else 1
ALTO = float(argv[1]) if len(argv) > 1 else 15.0
SALIDA = argv[2] if len(argv) > 2 else '/tmp/olmo.json'
R = random.Random(SEMILLA)
k = ALTO / 15.0                                   # todo está pensado para un olmo de 15 m y se escala

bpy.ops.wm.read_factory_settings(use_empty=True)
col = bpy.context.scene.collection

# ---------- el esqueleto: tronco, brazos en vaso, ramas y ramillas ----------
V, E, RAD = [Vector((0, 0, 0))], [], [0.5 * k]
def nodo(p, padre, r):
    V.append(p); E.append((padre, len(V) - 1)); RAD.append(r); return len(V) - 1
def dir_de(az, inc):
    return Vector((math.sin(inc) * math.cos(az), math.sin(inc) * math.sin(az), math.cos(inc)))
puntas = []
# el tronco, algo torcido, hasta la cruz
p, i = Vector((0, 0, 0)), 0
for s in range(3):
    p = p + Vector(((R.random() - 0.5) * 0.25 * k, (R.random() - 0.5) * 0.25 * k, 1.6 * k))
    i = nodo(p, i, (0.46 - 0.05 * s) * k)
cruz = i
n = R.choice([3, 4, 4])
for b in range(n):
    az = b / n * 2 * math.pi + (R.random() - 0.5) * 0.7
    inc = math.radians(22 + R.random() * 16)
    d = dir_de(az, inc)
    q, j = V[cruz].copy(), cruz
    for s in range(3):                             # el brazo, que se abre un poco al subir
        d = (d + Vector((math.cos(az), math.sin(az), 0)) * 0.12).normalized()
        q = q + d * (2.1 + R.random() * 0.5) * k
        j = nodo(q, j, (0.27 - 0.06 * s) * k)
        if s >= 1:                                 # de los dos últimos tramos salen ramas
            for _ in range(2):
                az2 = az + (R.random() - 0.5) * 1.8
                d2 = dir_de(az2, math.radians(30 + R.random() * 35))
                q2 = q + d2 * (2.0 + R.random() * 1.4) * k
                j2 = nodo(q2, j, 0.09 * k)
                for _ in range(2):                 # y de cada rama, dos ramillas
                    d3 = (d2 + Vector(((R.random() - 0.5), (R.random() - 0.5), R.random() * 0.6))).normalized()
                    q3 = q2 + d3 * (1.0 + R.random() * 0.9) * k
                    nodo(q3, j2, 0.035 * k); puntas.append(q3)
    puntas.append(q)

me = bpy.data.meshes.new('esqueleto'); me.from_pydata([tuple(v) for v in V], E, [])
tronco = bpy.data.objects.new('tronco', me); col.objects.link(tronco)
sk = tronco.modifiers.new('piel', 'SKIN')
for idx, r in enumerate(RAD):
    me.skin_vertices[0].data[idx].radius = (r, r)
me.skin_vertices[0].data[0].use_root = True
tronco.modifiers.new('suave', 'SUBSURF').levels = 1
dec = tronco.modifiers.new('poco', 'DECIMATE'); dec.ratio = 0.16

# ---------- la copa: metabolas en las puntas y en el borde, fundidas en una masa ----------
mb = bpy.data.metaballs.new('copa'); mb.resolution = 0.45 * k; mb.render_resolution = 0.45 * k; mb.threshold = 0.32   # bajo: las bolas se funden en una masa con lóbulos
C = Vector((0, 0, 10.4 * k)); RX, RZ = 6.0 * k, 4.2 * k
for q in puntas:
    e = mb.elements.new(); e.co = q + Vector((0, 0, 0.5 * k)); e.radius = (1.4 + R.random() * 0.8) * k
for _ in range(24):                                 # relleno, más en el borde y arriba que abajo
    az, u = R.random() * 2 * math.pi, R.random()
    el = math.asin(2 * u ** 0.7 - 1); rad = 0.55 + 0.45 * math.sqrt(R.random())
    e = mb.elements.new()
    e.co = C + Vector((math.cos(el) * math.cos(az) * RX * rad, math.cos(el) * math.sin(az) * RX * rad, math.sin(el) * RZ * rad))
    e.radius = (1.8 + R.random() * 0.9) * k
copa_mb = bpy.data.objects.new('copa_mb', mb); col.objects.link(copa_mb)
dg = bpy.context.evaluated_depsgraph_get()
copa_me = bpy.data.meshes.new_from_object(copa_mb.evaluated_get(dg))
copa = bpy.data.objects.new('copa', copa_me); col.objects.link(copa)
bpy.data.objects.remove(copa_mb)
tex = bpy.data.textures.new('ruido', type='CLOUDS'); tex.noise_scale = 1.6 * k
dsp = copa.modifiers.new('mueve', 'DISPLACE'); dsp.texture = tex; dsp.strength = 1.0 * k; dsp.mid_level = 0.5
caras = len(copa_me.polygons)
dc = copa.modifiers.new('poco', 'DECIMATE'); dc.ratio = min(1.0, 1100 / max(1, caras))

# ---------- escribir: triángulos, en Y arriba; la copa con tono y luz por cara ----------
def volcar(obj, por_cara):
    dg = bpy.context.evaluated_depsgraph_get()
    m = bpy.data.meshes.new_from_object(obj.evaluated_get(dg))
    bm = bmesh.new(); bm.from_mesh(m); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.verts.ensure_lookup_table()
    v = []
    for x in bm.verts: v += [round(x.co.x, 2), round(x.co.z, 2), round(-x.co.y, 2)]
    f, extra = [], []
    zs = [x.co.z for x in bm.verts]; z0, z1 = min(zs), max(zs)
    for c in bm.faces:
        f += [x.index for x in c.verts]
        if por_cara:
            zc = sum(x.co.z for x in c.verts) / 3
            extra += [round(R.random(), 2), round((zc - z0) / max(1e-6, z1 - z0), 2)]
    bm.free()
    return {'v': v, 'f': f, 'tl': extra} if por_cara else {'v': v, 'f': f}
datos = {'alto': ALTO, 'semilla': SEMILLA, 'cruz': [round(V[cruz].x, 3), round(V[cruz].z, 3), round(-V[cruz].y, 3)],
         'tronco': volcar(tronco, False), 'copa': volcar(copa, True)}
with open(SALIDA, 'w') as fh: json.dump(datos, fh, separators=(',', ':'))
print('olmo', SEMILLA, 'tronco', len(datos['tronco']['f']) // 3, 'triángulos · copa', len(datos['copa']['f']) // 3, 'triángulos ->', SALIDA)
